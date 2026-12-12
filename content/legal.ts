import type { Locale } from "@/lib/i18n";

/** Practitioner identification — health-advertising transparency (IT) + privacy controller. */
export const PRACTITIONER = {
  name: "Dr. Giorgio Comola",
  address: "Via Roberto Ardigò 15",
  zip: "20133",
  city: "Milano",
  country: "Italia",
  vat: "02432560999", // P.IVA
  email: "drcomola@gmail.com",
} as const;

export type LegalSection = { heading: string; body: string[] };
export type LegalDoc = {
  title: string;
  updated: string; // ISO date
  intro: string;
  sections: LegalSection[];
};

export const legalDocKeys = ["privacy", "cookie"] as const;
export type LegalDocKey = (typeof legalDocKeys)[number];

const updated = "2026-12-12";
const p = PRACTITIONER;
const controller = [
  p.name,
  p.address,
  p.zip + " " + p.city,
  p.country,
  "P. IVA " + p.vat,
  p.email,
].join(" · ");
const section = (heading: string, ...body: string[]): LegalSection => ({
  heading,
  body,
});
const doc = (
  title: string,
  intro: string,
  ...sections: LegalSection[]
): LegalDoc => ({ title, updated, intro, sections });

const legal: Record<Locale, Record<LegalDocKey, LegalDoc>> = {
  it: {
    privacy: doc(
      "Informativa sulla privacy",
      "Informazioni sul trattamento dei dati personali ai sensi dell’art. 13 del Regolamento (UE) 2016/679. La presente informativa riguarda il sito e il primo contatto. Lo studio che ti prende in cura ti fornirà le informazioni sul trattamento clinico.",
      section("Titolare e contatti", controller),
      section(
        "Richieste di ricontatto",
        "Per richiedere un contatto inserisci il nome del referente, un solo recapito a scelta tra telefono ed email e, per la visita, la sede. Sono necessari per rispondere alla tua richiesta e organizzare il contatto prima di un’eventuale prestazione (art. 6, par. 1, lett. b GDPR). Il modulo è facoltativo. Se preferisci puoi telefonare allo studio. Per un minore indica soltanto i recapiti dell’adulto di riferimento.",
        "Prima di inviare vedi il destinatario. La richiesta è trasmessa alla segreteria dello studio scelto oppure al Dr. Giorgio Comola, che gestisce il ricontatto per le sedi prive di un indirizzo dedicato e per i colleghi. Il sito non invia copie nascoste. La spunta conferma la lettura dell’informativa. Non autorizza pubblicità.",
        "Non indicare diagnosi, dati dei pazienti, referti o fotografie nei campi, nelle email ordinarie o nei messaggi social. Per documentazione clinica concorda un canale riservato. Se il ricontatto rivela dati sulla salute, il loro utilizzo è limitato a quanto strettamente necessario all’organizzazione dell’assistenza sanitaria, da parte di soggetti tenuti alla riservatezza professionale (art. 9, par. 2, lett. h e par. 3 GDPR).",
      ),
      section(
        "Navigazione e sicurezza",
        "Netlify ospita il sito e gestisce le funzioni che ricevono le richieste. Indirizzo IP, orario, pagine richieste, codice della sede e dati del browser possono comparire nei log tecnici. Il trattamento è necessario per fornire e proteggere il sito, sulla base del legittimo interesse del titolare (art. 6, par. 1, lett. f). Senza i dati di connessione non è possibile caricare le pagine. La sede selezionata può restare nella cronologia del browser.",
        "La mappa facoltativa viene caricata con la tua autorizzazione (art. 6, par. 1, lett. a). Puoi interrompere le richieste chiudendola. Trovi i dettagli nella pagina Cookie e servizi esterni.",
      ),
      section(
        "Quiz e strumenti interattivi",
        "La guida, i filtri e il quiz funzionano nel browser. Per personalizzare il quiz e il certificato si usano nome, cognome, risposte e risultato. L’ID Align è facoltativo per partecipare e serve per la validità del premio. Il sito non invia questi dati al server e non crea un archivio dei nuovi risultati. Il certificato è creato sul dispositivo. Download e condivisione sono a tua scelta e le copie rimangono sul dispositivo o nei servizi che scegli. Se usi un dispositivo condiviso chiudi la pagina e controlla i download. Il quiz non formula diagnosi. Non sono previste profilazione commerciale o decisioni automatizzate con effetti giuridici o analoghi.",
      ),
      section(
        "Destinatari, fornitori e trasferimenti",
        "Possono accedere ai dati il titolare, il personale autorizzato, lo studio indicato, i fornitori di hosting, Resend per la consegna delle email e i gestori delle caselle dei destinatari, nei limiti del servizio. Alcuni fornitori possono trattare dati al di fuori dello Spazio economico europeo, compresi gli Stati Uniti. Per questi trasferimenti sono richieste decisioni di adeguatezza applicabili oppure garanzie appropriate come le clausole contrattuali standard della Commissione europea ed eventuali misure supplementari. Puoi chiedere al titolare dettagli e copia delle garanzie.",
      ),
      section(
        "Conservazione",
        "Il modulo non crea un archivio nel sito. Le richieste restano nella posta per il tempo necessario al ricontatto e alla chiusura della relativa corrispondenza. Se si avvia una cura si applicano le regole della documentazione sanitaria. Eventuali obblighi di legge o esigenze di tutela di diritti possono richiedere una conservazione ulteriore limitata. I log tecnici sono conservati secondo i cicli di rotazione dei fornitori per la verifica di consegna, sicurezza e gestione degli incidenti.",
      ),
      section(
        "Diritti e reclami",
        "Scrivi a " +
          p.email +
          " per chiedere accesso, rettifica, cancellazione, limitazione, opposizione al trattamento per legittimo interesse e portabilità nei casi previsti. Puoi revocare il consenso in qualsiasi momento senza pregiudicare la liceità dei trattamenti precedenti. Puoi presentare reclamo al Garante per la protezione dei dati personali. Per segnalare un’immagine indica la pagina senza allegare dati clinici.",
      ),
    ),
    cookie: doc(
      "Cookie e servizi esterni",
      "Il sito non integra strumenti pubblicitari, pixel social o analisi di profilazione. Non occorre caricare la mappa per usare l’elenco, telefonare o inviare una richiesta.",
      section(
        "Memoria del dispositivo",
        "Il gioco salva la preferenza audio smileRunnerMuted quando la modifichi. Resta nel browser fino alla modifica o alla cancellazione dei dati del sito. La versione precedente del quiz poteva conservare risultati su questo dispositivo. Se presenti, puoi eliminarli dal quiz o dalle impostazioni del browser. Questo non elimina PDF o copie già condivise.",
      ),
      section(
        "Mappa facoltativa",
        "Solo se scegli di caricarla, il browser richiede le immagini a tile.openstreetmap.org. OpenStreetMap Foundation riceve indirizzo IP, dati del browser, origine del sito e zona visualizzata, senza richiedere il GPS. La scelta vale per la visualizzazione corrente. Chiudi la mappa per interrompere ulteriori richieste. I dati già trasmessi restano soggetti alle regole del fornitore.",
      ),
      section(
        "Altri servizi",
        "Font, animazioni 3D e video del sito sono serviti dal sito stesso. Aprendo link esterni, ad esempio verso Instagram, Google Maps o le piattaforme formative, contatti servizi con proprie informative.",
      ),
    ),
  },
  en: {
    privacy: doc(
      "Privacy notice",
      "How this site handles your data under Article 13 GDPR. Your practice provides separate information on clinical care.",
      section("Controller", controller),
      section(
        "Contact requests",
        "The form requires a contact name, one phone number or email address and, for appointments, a practice. You can call instead. Use adult contact details for children. The recipient shown before submission is the selected practice or Dr Giorgio Comola for professional enquiries and practices without a dedicated address. The purpose is to respond and arrange your requested service (Art. 6(1)(b)). The checkbox acknowledges this notice. No marketing.",
        "Do not submit patient details or medical information. Where the request itself reveals health information, use is limited to necessary healthcare arrangements under professional secrecy (Art. 9(2)(h) and 9(3)).",
      ),
      section(
        "Hosting and transfers",
        "Authorised staff, Netlify for hosting, Resend for delivery and mailbox providers process the data needed for their tasks. IP, time, browser data, path and practice code are needed for access and security (legitimate interests, Art. 6(1)(f)). The code may stay in browser history. Transfers outside the EEA including to the US require an applicable adequacy decision or safeguards such as EU standard contractual clauses and supplementary measures where needed. Ask the controller for a copy.",
      ),
      section(
        "Retention and optional features",
        "The site creates no contact database. Messages are kept to complete follow-up and related correspondence, subject to statutory duties and legal claims. Technical logs rotate according to provider cycles for delivery, security and incident handling. The optional map loads with your consent (Art. 6(1)(a)). Close it to stop new requests.",
        "Search and quizzes run in your browser. The certificate uses your name, score and optional Align ID, required for the prize. New results are not archived by the site. Downloaded or shared copies remain with you and your chosen services. No profiling or automated decisions with significant effects.",
      ),
      section(
        "Your rights",
        "Email " +
          p.email +
          " to request access, correction, erasure, restriction, portability or objection where applicable, or a copy of safeguards. You can withdraw consent without affecting prior lawful processing and complain to the Italian Data Protection Authority, www.garanteprivacy.it.",
      ),
    ),
    cookie: doc(
      "Cookies and external services",
      "No advertising or profiling trackers are integrated.",
      section(
        "Local storage",
        "The game stores smileRunnerMuted until changed or cleared. Earlier quiz records can be removed from the quiz or browser settings. This does not delete downloaded files.",
      ),
      section(
        "Optional maps and links",
        "Only after you choose to load the map does OpenStreetMap Foundation receive your IP, browser information, site origin and viewed area. Close the map to stop new requests. Your choice is not saved. You can use the list without the map. See osmfoundation.org/wiki/Privacy_Policy. External links such as Instagram and Google Maps lead to services with their own policies.",
      ),
    ),
  },
  es: {
    privacy: doc(
      "Información de privacidad",
      "Tratamiento de datos del sitio según el art. 13 del RGPD. La clínica informa por separado sobre la atención sanitaria.",
      section("Responsable", controller),
      section(
        "Solicitudes de contacto",
        "Se pide el nombre de contacto, teléfono o correo electrónico y, para citas, la clínica. También puedes llamar. Para menores indica los datos del adulto responsable. Recibe la solicitud la clínica indicada o el Dr. Giorgio Comola para consultas profesionales y clínicas sin buzón dedicado. Se usa para responder y organizar la prestación solicitada (art. 6.1.b). La casilla acredita la lectura. No se usa para publicidad.",
        "No envíes datos de pacientes ni información médica. Si la propia solicitud revela datos de salud, solo se utilizarán en lo necesario para organizar la asistencia bajo secreto profesional (arts. 9.2.h y 9.3).",
      ),
      section(
        "Proveedores y transferencias",
        "El personal autorizado, Netlify para alojamiento, Resend para entrega y los proveedores de correo tratan los datos necesarios. IP, hora, navegador, ruta y código de clínica permiten el acceso y la seguridad (interés legítimo, art. 6.1.f). El código puede quedar en el historial. Las transferencias fuera del EEE, incluso a EE. UU., requieren una decisión de adecuación aplicable o garantías como cláusulas contractuales tipo de la UE y medidas complementarias cuando proceda. Puedes pedir una copia.",
      ),
      section(
        "Conservación y opciones",
        "El sitio no crea una base de datos de solicitudes. Los mensajes se conservan hasta cerrar la comunicación, salvo obligaciones legales y reclamaciones. Los registros técnicos siguen los ciclos de los proveedores para entrega, seguridad e incidentes. El mapa se carga con tu consentimiento (art. 6.1.a). Ciérralo para detener las conexiones.",
        "El buscador y el cuestionario funcionan en el navegador. El certificado utiliza nombre, puntuación e ID Align opcional, necesario para el premio. No se archivan nuevos resultados. Las copias descargadas o compartidas quedan en tu dispositivo o los servicios elegidos. No hay elaboración de perfiles ni decisiones automatizadas con efectos significativos.",
      ),
      section(
        "Derechos",
        "Escribe a " +
          p.email +
          " para solicitar acceso, rectificación, supresión, limitación, oposición o portabilidad cuando proceda. Puedes retirar tu consentimiento sin afectar a la licitud del tratamiento anterior y reclamar ante la autoridad italiana, www.garanteprivacy.it.",
      ),
    ),
    cookie: doc(
      "Cookies y servicios externos",
      "No se integran rastreadores publicitarios ni de perfiles.",
      section(
        "Almacenamiento local",
        "El juego guarda smileRunnerMuted hasta cambiar o borrar la preferencia. Puedes eliminar resultados anteriores desde el cuestionario o el navegador. Los archivos descargados se conservan.",
      ),
      section(
        "Mapas y enlaces",
        "Solo al activar el mapa OpenStreetMap Foundation recibe la IP, datos del navegador, origen y zona consultada. Ciérralo para detener nuevas conexiones. No se guarda la elección. La lista funciona sin mapa. Consulta osmfoundation.org/wiki/Privacy_Policy. Instagram y Google Maps tienen sus propias políticas.",
      ),
    ),
  },
};
export function getLegalDoc(locale: Locale, key: LegalDocKey) {
  return legal[locale][key];
}
