/* Galleon Club – Worker
   Serve i file dell'app e, ogni 5 minuti, copia le prenotazioni di Pienissimo nel database di Galleon Club.
   Il verso è uno solo: Pienissimo → Galleon Club (il connettore MCP di Pienissimo è in sola lettura).

   Pagine di servizio:
     /sync/collega   collega Pienissimo (si accede una volta con le credenziali Pienissimo)
     /sync/ora       esegue subito una sincronizzazione
     /sync/stato     mostra l'ultima sincronizzazione
   Segreti Cloudflare richiesti: SYNC_EMAIL, SYNC_PASSWORD (utente staff "Sincronizzazione" con ruolo admin).
*/
const MCP = "https://mcp.pnsapi.io";
const FB_KEY = "AIzaSyBzpnM1H7Nk99bGqiKoFvJfZfUEhxYt1yI";
const FS = "https://firestore.googleapis.com/v1/projects/galleon-club/databases/(default)/documents";
const DOC_SYNC = "sistema/pienissimo";
const GIORNI_PRIMA = 1, GIORNI_DOPO = 45;

export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url);
    if (!u.pathname.startsWith("/sync/")) return env.ASSETS.fetch(req);
    try {
      if (u.pathname === "/sync/collega") return await collega(u);
      if (u.pathname === "/sync/callback") return await callback(req, u, env);
      if (u.pathname === "/sync/ora") return json(await sincronizza(env));
      if (u.pathname === "/sync/stato") return json(await stato(env));
    } catch (e) { return json({ errore: String(e.message || e) }, 500); }
    return new Response("Non trovato", { status: 404 });
  },
  async scheduled(ev, env, ctx) { ctx.waitUntil(sincronizza(env).catch(e => console.log("sync", e))); }
};

/* ---------- collegamento a Pienissimo (una volta sola) ---------- */
async function collega(u) {
  const redirect = u.origin + "/sync/callback";
  const regRes = await fetch(MCP + "/mcp/register", { method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ client_name: "Galleon Club Sync", redirect_uris: [redirect], grant_types: ["authorization_code", "refresh_token"],
      response_types: ["code"], token_endpoint_auth_method: "none", scope: "offline_access" }) });
  const reg = await regRes.json().catch(() => ({}));
  if (!reg.client_id) throw new Error("Pienissimo non permette ancora il collegamento automatico (registrazione " + regRes.status + "): serve l'autorizzazione di Pienissimo");
  const verifier = b64u(crypto.getRandomValues(new Uint8Array(32)));
  const challenge = b64u(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))));
  const q = new URLSearchParams({ response_type: "code", client_id: reg.client_id, redirect_uri: redirect, scope: "offline_access",
    code_challenge: challenge, code_challenge_method: "S256", state: reg.client_id });
  return new Response(null, { status: 302, headers: { location: MCP + "/mcp/authorize?" + q,
    "set-cookie": `pnsv=${verifier}; Path=/sync; HttpOnly; Secure; SameSite=Lax; Max-Age=900` } });
}

async function callback(req, u, env) {
  const code = u.searchParams.get("code"), clientId = u.searchParams.get("state");
  const verifier = (req.headers.get("cookie") || "").match(/pnsv=([^;]+)/)?.[1];
  if (!code || !clientId || !verifier) throw new Error("Collegamento scaduto: riapri /sync/collega");
  const t = await token({ grant_type: "authorization_code", code, redirect_uri: u.origin + "/sync/callback", client_id: clientId, code_verifier: verifier });
  const fb = await firebase(env);
  await scrivi(fb, [{ name: DOC_SYNC, dati: { clientId, refreshToken: t.refresh_token, collegatoIl: new Date().toISOString() } }]);
  const esito = await sincronizza(env);
  return new Response(`<meta name=viewport content="width=device-width"><body style="font:18px system-ui;padding:24px">
    <h2>✅ Pienissimo collegato</h2><p>Prima sincronizzazione: ${esito.nuove} nuove, ${esito.aggiornate} aggiornate.</p>
    <p>D'ora in poi si aggiorna da sola ogni 5 minuti.</p></body>`, { headers: { "content-type": "text/html; charset=utf-8" } });
}

async function token(params) {
  const r = await fetch(MCP + "/mcp/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(params) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) throw new Error("Accesso a Pienissimo non riuscito (" + r.status + ")");
  return j;
}

/* ---------- sincronizzazione ---------- */
async function sincronizza(env) {
  const fb = await firebase(env);
  const cfg = (await leggi(fb, [DOC_SYNC]))[DOC_SYNC];
  if (!cfg?.refreshToken) throw new Error("Pienissimo non ancora collegato: apri /sync/collega");
  const t = await token({ grant_type: "refresh_token", refresh_token: cfg.refreshToken, client_id: cfg.clientId });
  const mcp = await sessione(t.access_token);

  const oggi = dataRoma(0), da = dataRoma(-GIORNI_PRIMA), a = dataRoma(GIORNI_DOPO);
  const elenco = async tipo => (await mcp("prenotazioni__elenco", { data_da: da, data_a: a, tipo })).prenotazioni || [];
  const [conf, rich, canc] = [await elenco("confermate"), await elenco("richieste"), await elenco("cancellate")];
  const righe = [...conf.map(p => [p, null]), ...rich.map(p => [p, "richiesta"]), ...canc.map(p => [p, "annullata"])];

  const nomi = righe.map(([p]) => "prenotazioni/pns_" + p.id_prenotazione);
  const esistenti = await leggi(fb, nomi);
  const writes = [];
  let nuove = 0, aggiornate = 0;
  for (const [p, forzato] of righe) {
    const name = "prenotazioni/pns_" + p.id_prenotazione, old = esistenti[name];
    const nuovoStato = forzato || mappaStato(p.stato);
    if (!old && nuovoStato === "annullata") continue;
    const tel = (p.telefono || "").replace(/[^\d+]/g, "");
    const d = { pnsId: p.id_prenotazione, pnsStato: forzato || p.stato || "", pnsSala: p.sala || "", pnsTavolo: p.tavolo || "",
      pnsCausale: p.causale || "", pnsCanale: p.canale_provenienza || "",
      nome: [p.nome, p.cognome].filter(Boolean).join(" ").trim(), telefono: tel, email: p.email || "", note: p.note || "",
      persone: +p.persone || 0, data: p.data, ora: p.ora || "", turno: p.turno || "cena", fonte: "pienissimo" };
    if (!old) {
      Object.assign(d, { stato: nuovoStato, canale: "pienissimo", sala: "", tavolo: "", tavoli: [], durata: 90,
        clienteId: tel ? "t" + tel.replace(/\D/g, "") : null, creatoIl: new Date(), creatoDa: "Pienissimo" });
      nuove++;
    } else {
      // le modifiche fatte nelle nostre app (stato, tavoli) restano, salvo che lo stato cambi su Pienissimo
      if (old.pnsStato !== d.pnsStato) d.stato = nuovoStato;
      const cambiato = Object.keys(d).some(k => JSON.stringify(old[k] ?? "") !== JSON.stringify(d[k] ?? ""));
      if (!cambiato) continue;
      d.aggiornatoIl = new Date(); d.aggiornatoDa = "Pienissimo";
      aggiornate++;
    }
    writes.push({ name, dati: d });
  }
  await scrivi(fb, writes);
  const esito = { ultimaSync: new Date().toISOString(), periodo: da + " → " + a, pienissimo: righe.length, nuove, aggiornate };
  const agg = { ...esito };
  if (t.refresh_token && t.refresh_token !== cfg.refreshToken) agg.refreshToken = t.refresh_token;
  await scrivi(fb, [{ name: DOC_SYNC, dati: agg }]);
  return esito;
}

function mappaStato(s = "") {
  s = s.toLowerCase();
  if (s.startsWith("arriv") || s.startsWith("sedut") || s.startsWith("chius")) return "arrivato";
  if (s.startsWith("cancel") || s.startsWith("annull")) return "annullata";
  if (s.includes("show")) return "noshow";
  if (s.startsWith("rifiut")) return "rifiutata";
  return "confermata";
}

async function stato(env) {
  const fb = await firebase(env);
  const c = (await leggi(fb, [DOC_SYNC]))[DOC_SYNC] || {};
  return { collegato: !!c.refreshToken, collegatoIl: c.collegatoIl || null, ultimaSync: c.ultimaSync || null,
    periodo: c.periodo || null, pienissimo: c.pienissimo ?? null, nuove: c.nuove ?? null, aggiornate: c.aggiornate ?? null };
}

/* ---------- MCP Pienissimo (HTTP) ---------- */
async function sessione(accessToken) {
  let sid = null, n = 0;
  const call = async (method, params, notifica) => {
    const h = { "content-type": "application/json", accept: "application/json, text/event-stream", authorization: "Bearer " + accessToken };
    if (sid) h["mcp-session-id"] = sid;
    const body = { jsonrpc: "2.0", method, ...(params ? { params } : {}), ...(notifica ? {} : { id: ++n }) };
    const r = await fetch(MCP + "/mcp", { method: "POST", headers: h, body: JSON.stringify(body) });
    sid = r.headers.get("mcp-session-id") || sid;
    if (notifica) return null;
    const txt = await r.text();
    if (!r.ok) throw new Error("Pienissimo MCP " + r.status);
    const msg = txt.trim().startsWith("{") ? JSON.parse(txt)
      : txt.split("\n").filter(l => l.startsWith("data:")).map(l => JSON.parse(l.slice(5))).find(m => m.id === n);
    if (msg?.error) throw new Error("Pienissimo: " + msg.error.message);
    return msg?.result;
  };
  await call("initialize", { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "galleon-club-sync", version: "1" } });
  await call("notifications/initialized", null, true);
  return async (tool, args) => {
    const res = await call("tools/call", { name: tool, arguments: args });
    const t = (res?.content || []).find(c => c.type === "text")?.text || "{}";
    if (res?.isError) throw new Error("Pienissimo " + tool + ": " + t.slice(0, 200));
    return res?.structuredContent || JSON.parse(t);
  };
}

/* ---------- Firebase (REST) ---------- */
async function firebase(env) {
  if (!env.SYNC_EMAIL || !env.SYNC_PASSWORD) throw new Error("Mancano i segreti SYNC_EMAIL / SYNC_PASSWORD su Cloudflare");
  const r = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=" + FB_KEY, { method: "POST",
    headers: { "content-type": "application/json" }, body: JSON.stringify({ email: env.SYNC_EMAIL, password: env.SYNC_PASSWORD, returnSecureToken: true }) });
  const j = await r.json();
  if (!j.idToken) throw new Error("Accesso Firebase dell'utente di sincronizzazione non riuscito");
  return { h: { authorization: "Bearer " + j.idToken, "content-type": "application/json" } };
}
const fullName = n => FS.replace("https://firestore.googleapis.com/v1/", "") + "/" + n;

async function leggi(fb, nomi) {
  const out = {};
  for (let i = 0; i < nomi.length; i += 100) {
    const r = await fetch(FS + ":batchGet", { method: "POST", headers: fb.h, body: JSON.stringify({ documents: nomi.slice(i, i + 100).map(fullName) }) });
    if (!r.ok) throw new Error("Lettura Firebase " + r.status + " " + (await r.text()).slice(0, 150));
    for (const x of await r.json()) if (x.found) out[x.found.name.split("/documents/")[1]] = dec({ mapValue: { fields: x.found.fields || {} } });
  }
  return out;
}
async function scrivi(fb, docs) {
  for (let i = 0; i < docs.length; i += 400) {
    const writes = docs.slice(i, i + 400).map(({ name, dati }) => ({ update: { name: fullName(name), fields: enc(dati).mapValue.fields },
      updateMask: { fieldPaths: Object.keys(dati).map(k => "`" + k + "`") } }));
    const r = await fetch(FS + ":commit", { method: "POST", headers: fb.h, body: JSON.stringify({ writes }) });
    if (!r.ok) throw new Error("Scrittura Firebase " + r.status + " " + (await r.text()).slice(0, 150));
  }
}
function enc(v) {
  if (v === null || v === undefined) return { nullValue: null };
  if (v instanceof Date) return { timestampValue: v.toISOString() };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(enc) } };
  if (typeof v === "boolean") return { booleanValue: v };
  if (typeof v === "number") return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (typeof v === "object") return { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)])) } };
  return { stringValue: String(v) };
}
function dec(v) {
  if ("nullValue" in v) return null;
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return +v.integerValue;
  if ("doubleValue" in v) return v.doubleValue;
  if ("booleanValue" in v) return v.booleanValue;
  if ("timestampValue" in v) return v.timestampValue;
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(dec);
  if ("mapValue" in v) return Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)]));
  return null;
}

/* ---------- utilità ---------- */
function dataRoma(giorni) {
  const d = new Date(Date.now() + giorni * 864e5);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome" }).format(d);
}
function b64u(bytes) { return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
function json(o, s = 200) { return new Response(JSON.stringify(o, null, 1), { status: s, headers: { "content-type": "application/json; charset=utf-8" } }); }
