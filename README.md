# Galleon Club
Back office CRM, promozioni e privacy GDPR del The Galleon Pub & Pizzeria.
Usa lo stesso database Firebase di Penelope ("galleon-club"): clienti, prenotazioni, promo e coupon sono condivisi. Penelope resta attiva e invariata.

- `promo.html?p=ID` – pagina promo per il cliente (immagine, modulo, consensi, QR, invio su WhatsApp/email), tutta configurabile dal back office
- `tessera.html?c=CODICE` – tessera fidelity del cliente con QR e saldo punti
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
