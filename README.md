# Dr. Giorgio Comola · Sito iDenTiCo

La pagina di ingresso offre tre percorsi. La home italiana in Three.js su `/ortodonzia` si trova in [app/(premium)](app/%28premium%29). Il menu completo apre le sezioni per pazienti e colleghi e permette di passare a inglese e spagnolo. Le pagine dei singoli casi, i percorsi per pubblico e le traduzioni restano in `app/[locale]`. I collegamenti a `/it` portano alla home.

## Sviluppo e verifica

Usare Node 22.12 o successivo e installare dal lockfile con `npm ci`. Per lo sviluppo locale eseguire `npm run dev`.

- `npm test` controlla il gestore Netlify in isolamento, con dati fittizi e invii email simulati.
- `npm run typecheck` e `npm run build` controllano i tipi e generano il sito.
- Avviare la build con `npm start -- -H 127.0.0.1 -p 3045`. Poi eseguire `npm run test:browser` in un altro terminale. Le variabili `TEST_PORT` e `BROWSER_CHANNEL` permettono di variare porta e browser. Per impostazione predefinita si usa Edge. L’unico servizio esterno ammesso durante il test è la cartografia OpenStreetMap attivata esplicitamente.
- Il test browser copre menu, telefono ed email, lingue, quiz e PDF, caricamento della mappa, focus, layout mobile e regole automatiche axe. Affiancare prove manuali con tecnologie assistive e dispositivi reali.

## Contenuti

- Le sezioni sono in `content/sections`. Il percorso di ciascuna pagina è definito in `lib/routes.ts`. Per video nuovi includere le tracce WebVTT e aggiornare `components/VideoText.tsx`.
- Il logo originale è in `public/images/brand`. La scena 3D è generata da `components/Story.tsx`, `scene.ts`, `tray.ts` e `anatomy.ts`. I fotogrammi statici `public/images/step-*.webp` permettono la navigazione anche senza WebGL.
- Il catalogo in `content/cases.ts` alimenta la galleria tramite `lib/gallery.ts`. La verifica dei materiali clinici avviene prima di inserire file pubblici. Non includere nominativi, liberatorie o registri interni nel repository.
- L’elenco degli studi, i loghi e gli indirizzi per le prenotazioni sono in `content/clinics.ts`. Le coordinate della mappa sono indicative. Controllare recapiti e instradamento ogni volta che cambiano le collaborazioni.

## Pubblicazione su Netlify

Il dominio canonico predefinito è `https://identicomed.com`. È configurabile con `NEXT_PUBLIC_SITE_URL`. La build è definita da `netlify.toml`.

Il [modulo](components/booking/AppointmentForm.tsx) invia il nome del referente, un recapito, la presa visione e, per la prenotazione, il codice dello studio a [appointment-request](netlify/functions/appointment-request.ts). L’indirizzo è risolto sul server. Per sedi senza email e richieste dei colleghi la funzione usa la casella centrale. Il gestore non accetta un destinatario fornito dal client o campi clinici. La conferma significa che la richiesta è stata accettata dal servizio di invio.

Configurare `RESEND_API_KEY` nelle variabili riservate alle funzioni. L’eventuale `APPOINTMENT_FROM_EMAIL` deve essere un mittente verificato. Non sono previste copie nascoste. Senza configurazione valida l’invio restituisce errore e restano disponibili i contatti diretti. Una semplice istanza di Next non esegue le funzioni Netlify.

## Privacy e accessibilità

Informative in `content/legal.ts`. Il menu italiano include anche `/it/legal/professionista` e `/it/legal/accessibilita`. Il quiz genera il certificato nel browser senza archiviare nuovi risultati. Il comando di cancellazione compare se sono presenti dati delle versioni precedenti.

Prima di attivare nuovi servizi esterni verificare flusso dei dati, basi giuridiche, conservazione e informative. La scelta della mappa vale per la visualizzazione in corso. Le procedure su caselle di posta, registri, contratti, diritti e dispositivi condivisi sono gestite separatamente dal sito.
