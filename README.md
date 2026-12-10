# Galleon Club
Back office CRM, promozioni e privacy GDPR del The Galleon Pub & Pizzeria.
Usa lo stesso database Firebase di Penelope ("galleon-club"): clienti, prenotazioni, promo e coupon sono condivisi. Penelope resta attiva e invariata.

- `promo.html?p=ID` – pagina promo per il cliente (immagine, modulo, consensi, QR, invio su WhatsApp/email), tutta configurabile dal back office
- `tessera.html?c=CODICE` – tessera fidelity del cliente con QR e saldo punti
- `ordini.html` – app ORDINI di prova (tavoli, asporto con carico pizze per fascia, vista cucina/bar) in tempo reale tra i telefoni; per ora non stampa e non va in Isidoro
- `telefono.html` – app camerieri (telefono): prenotazioni, richieste web, arrivati/non arrivati, clienti, fidelity, scanner QR
- `sala.html` – app tablet sala: piantina, trascina i nomi sui tavoli, stato tavoli (seduti/ordinato/conto/da sparecchiare) con timer, scheda cliente con fidelity
- `scanner.html` – scanner sala: tessere fidelity (carica punti dal conto, riscatta premi) e coupon promo
- `index.html` – back office: Panoramica, Fidelity, Clienti (scheda con consensi e storico), Segmenti, Promozioni, Privacy GDPR (richieste interessati, conservazione, registro attività, registro trattamenti), Staff e ruoli
- Pagine pubbliche coupon/scanner/informativa: per ora quelle di Penelope (coupon.html, scansiona.html, privacy.html), indirizzo impostabile in Privacy → Impostazioni
- `firestore-regole.txt` – regole da aggiungere in Firebase

Ruoli: `admin` = titolari (tutto), `sala` = staff (niente esportazioni, niente privacy, niente ruoli).

## Copie TEST e PRODUZIONE
- **Produzione** = ramo `main` → https://galleon-club.pietrocrescenzi-pc.workers.dev (e GitHub Pages)
- **Test** = ramo `test` → anteprima Cloudflare del ramo test (fascia rossa "COPIA TEST" in basso)
- Le modifiche si fanno prima su `test`; quando sono provate si portano su `main`.
- Entrambe usano lo stesso database Firebase (dati veri).

## Sincronizzazione da Pienissimo (10/12/2026)
- `worker.js`: ogni 5 minuti copia le prenotazioni di Pienissimo (da ieri a +45 giorni) in `prenotazioni/pns_<id>`. Verso unico: Pienissimo → Galleon Club.
- Stato, tavoli e arrivi impostati nelle nostre app non vengono sovrascritti, salvo che lo stato cambi su Pienissimo (es. cancellata).
- `/sync/collega` (accesso Pienissimo una volta), `/sync/ora` (sincronizza subito), `/sync/stato`.
- Segreti Cloudflare: `SYNC_EMAIL`, `SYNC_PASSWORD` (utente staff "Sincronizzazione", ruolo admin).
