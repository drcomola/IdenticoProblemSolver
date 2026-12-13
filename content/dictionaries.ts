import type { Dictionary } from "./types";
import type { Locale } from "@/lib/i18n";

/** UI chrome strings (header, footer, selectors) per locale. */
export const dictionaries: Record<Locale, Dictionary> = {
  it: {
    brandName: "Giorgio Comola",
    brandTagline: "Digital Orthodontics & Clinical Education",
    nav: { patients: "Pazienti", colleagues: "Colleghi", home: "Home" },
    languageSelector: { label: "Lingua", ariaLabel: "Cambia lingua" },
    audienceSelector: { patients: "Pazienti", colleagues: "Colleghi" },
    gateway: {
      welcome: "Benvenuto",
      intro:
        "Ortodonzia digitale e allineatori trasparenti. Informazioni per i pazienti e formazione clinica per i medici.",
      chooseLanguage: "Seleziona la lingua",
      choosePath: "Scegli il tuo percorso",
      patient: {
        label: "Sono un paziente",
        description:
          "Capire il trattamento, vedere i casi e prenotare una visita.",
      },
      colleague: {
        label: "Sono un medico",
        description: "Formazione, mentorship, ClinCheck e corsi sugli allineatori.",
      },
      alignerSupport: {
        label: "Ho un problema con gli allineatori",
        description: "Risposte rapide su mascherine, dolore, attachment, elastici e contenzione.",
      },
      enter: "Entra",
    },
    clinics: {
      call: "Chiama",
      whatsapp: "WhatsApp",
      email: "Email",
      directions: "Indicazioni",
      showMap: "Mostra mappa",
      selectLabel: "Sede preferita",
      selectPlaceholder: "Scegli lo studio più comodo",
      contactTitle: "Contatta direttamente la sede",
      mapOverviewTitle: "Le sedi sulla mappa",
      emailCopy: "Copia email",
      emailCopied: "Email copiata",
      emailUnavailable: "Email non disponibile",
      emailUseForm: "Per questa sede usa il form di prenotazione.",
      bookHere: "Prenota in questa sede",
    },
    footer: {
      sectionsTitle: "Percorsi",
      languagesTitle: "Lingue",
      legalTitle: "Legale",
      privacy: "Privacy Policy",
      cookie: "Cookie Policy",
      disclaimer:
        "I casi clinici sono mostrati come esempi e non costituiscono promessa di risultato. Ogni caso richiede una diagnosi individuale.",
      medicalNote:
        "Le informazioni presenti nel sito hanno finalità divulgativa e non sostituiscono una visita clinica.",
      rights: "Tutti i diritti riservati.",
    },
    skipToContent: "Vai al contenuto",
  },
  en: {
    brandName: "Giorgio Comola",
    brandTagline: "Digital Orthodontics & Clinical Education",
    nav: { patients: "Patients", colleagues: "Colleagues", home: "Home" },
    languageSelector: { label: "Language", ariaLabel: "Change language" },
    audienceSelector: { patients: "Patients", colleagues: "Colleagues" },
    gateway: {
      welcome: "Welcome",
      intro:
        "Advanced digital orthodontics for patients. Clinical education for professionals.",
      chooseLanguage: "Select your language",
      choosePath: "Choose your path",
      patient: {
        label: "I am a patient",
        description:
          "Understand your treatment, view cases and book a consultation.",
      },
      colleague: {
        label: "I am a colleague",
        description: "Education, mentorship, ClinCheck and aligner courses.",
      },
      alignerSupport: {
        label: "I have an aligner problem",
        description: "Quick guidance on aligners, discomfort, attachments, elastics and retention.",
      },
      enter: "Enter",
    },
    clinics: {
      call: "Call",
      whatsapp: "WhatsApp",
      email: "Email",
      directions: "Directions",
      showMap: "Show map",
      selectLabel: "Preferred location",
      selectPlaceholder: "Choose the most convenient clinic",
      contactTitle: "Contact the clinic directly",
      mapOverviewTitle: "Locations on the map",
      emailCopy: "Copy email",
      emailCopied: "Email copied",
      emailUnavailable: "Email not available",
      emailUseForm: "For this clinic, please use the booking form.",
      bookHere: "Book at this clinic",
    },
    footer: {
      sectionsTitle: "Journeys",
      languagesTitle: "Languages",
      legalTitle: "Legal",
      privacy: "Privacy Policy",
      cookie: "Cookie Policy",
      disclaimer:
        "Clinical cases are shown as examples and do not constitute a promise of outcome. Every case requires an individual diagnosis.",
      medicalNote:
        "The information on this site is for general purposes and does not replace a clinical consultation.",
      rights: "All rights reserved.",
    },
    skipToContent: "Skip to content",
  },
  es: {
    brandName: "Giorgio Comola",
    brandTagline: "Digital Orthodontics & Clinical Education",
    nav: { patients: "Pacientes", colleagues: "Colegas", home: "Inicio" },
    languageSelector: { label: "Idioma", ariaLabel: "Cambiar idioma" },
    audienceSelector: { patients: "Pacientes", colleagues: "Colegas" },
    gateway: {
      welcome: "Bienvenido",
      intro:
        "Ortodoncia digital avanzada para pacientes. Formación clínica para profesionales.",
      chooseLanguage: "Selecciona el idioma",
      choosePath: "Elige tu recorrido",
      patient: {
        label: "Soy paciente",
        description:
          "Entender tu tratamiento, ver casos y reservar una visita.",
      },
      colleague: {
        label: "Soy colega",
        description: "Formación, mentoría, ClinCheck y cursos de alineadores.",
      },
      alignerSupport: {
        label: "Tengo un problema con mis alineadores",
        description: "Respuestas rápidas sobre alineadores, molestias, attachments, elásticos y retención.",
      },
      enter: "Entrar",
    },
    clinics: {
      call: "Llamar",
      whatsapp: "WhatsApp",
      email: "Email",
      directions: "Cómo llegar",
      showMap: "Ver mapa",
      selectLabel: "Sede preferida",
      selectPlaceholder: "Elige la clínica más cómoda",
      contactTitle: "Contacta directamente con la sede",
      mapOverviewTitle: "Las sedes en el mapa",
      emailCopy: "Copiar email",
      emailCopied: "Email copiado",
      emailUnavailable: "Email no disponible",
      emailUseForm: "Para esta sede usa el formulario de reserva.",
      bookHere: "Reserva en esta sede",
    },
    footer: {
      sectionsTitle: "Recorridos",
      languagesTitle: "Idiomas",
      legalTitle: "Legal",
      privacy: "Política de Privacidad",
      cookie: "Política de Cookies",
      disclaimer:
        "Los casos clínicos se muestran como ejemplos y no constituyen una promesa de resultado. Cada caso requiere un diagnóstico individual.",
      medicalNote:
        "La información de este sitio tiene fines divulgativos y no sustituye una visita clínica.",
      rights: "Todos los derechos reservados.",
    },
    skipToContent: "Ir al contenido",
  },
};
