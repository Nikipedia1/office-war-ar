# Office War - AR Shooter 🔫

**Trasforma la pausa pranzo dell'ufficio in una zona di guerra!**

Gioco web AR (Augmented Reality) ispirato ai video virali di Instagram in cui colleghi si sparano a vicenda con lo smartphone durante la pausa.

## Come funziona

1. Apri il sito **su smartphone** (preferibilmente in orizzontale)
2. Consenti l'accesso alla fotocamera
3. Inquadra le persone intorno a te
4. Metti il mirino su qualcuno e premi **FIRE**
5. Elimina **3 persone in 60 secondi** per vincere

Ogni persona richiede **2 colpi** per essere eliminata. Ricarica quando finisci i proiettili.

> ⚠️ **Gioco tra amici**: avvisa sempre chi hai intorno prima di iniziare!

## Tecnologie

- **TensorFlow.js** + **COCO-SSD** (rilevamento persone in tempo reale)
- Canvas 2D per HUD, mirino, effetti e arma
- Web Audio API per suoni
- Vibration API per feedback aptico
- Funziona interamente nel browser (nessuna installazione)

## Gioca ora

👉 **[Apri il gioco](https://nikipedia1.github.io/office-war-ar/)**

Oppure apri questo repository e vai su **Settings → Pages** per attivare GitHub Pages se non è già attivo.

## Controlli

| Azione     | Mobile          | Desktop     |
|------------|-----------------|-------------|
| Spara      | Bottone FIRE    | Barra spaziatrice |
| Ricarica   | Bottone RELOAD  | Tasto R     |

## Note

- Serve **HTTPS** (GitHub Pages lo fornisce)
- Serve connessione internet al primo caricamento (per scaricare il modello ML)
- Funziona meglio su dispositivi moderni con buona fotocamera
- Il modello rileva solo persone (non oggetti o animali)

---

Fatto con ❤️ per rendere le pause pranzo più divertenti (e competitive).

**Comment "Game" for the link** 😎
