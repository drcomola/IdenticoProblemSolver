import type { Audience, Locale } from "@/lib/i18n";
import type { SectionKey } from "@/lib/routes";

export type SmileMarkerPosition = {
  x: number;
  y: number;
};

export type SmileJourneyItemDefinition = {
  id: string;
  section: SectionKey;
  shortPreview: string;
  markerPosition: SmileMarkerPosition;
  code: string;
};

export type DigitalSmileUi = {
  eyebrow: string;
  sceneLabel: string;
  instruction: string;
  progressLabel: string;
  stageLabels: [string, string, string];
  previewLabel: string;
  openSection: string;
  mobileHeading: string;
  mobileIntro: string;
  closingEyebrow: string;
  /** Labels for the real before/after case showcase band below the hero. */
  showcase: {
    badge: string;
    before: string;
    after: string;
    viewCase: string;
    proof: string;
    bandTitle: string;
  };
};

/**
 * Real before/after cases featured in the hero showcase (max 3) — the most
 * aesthetically striking severe-crowding transformations. Slugs must exist in
 * content/cases.ts; images are the frontal intraoral views.
 */
export type HeroShowcaseCaseDef = {
  slug: string;
  before: string;
  after: string;
};

export const heroShowcaseCases: HeroShowcaseCaseDef[] = [
  {
    slug: "affollamento-grave-adulto",
    before: "/images/cases/affollamento/affollamento-grave-adulto/before-front.webp",
    after: "/images/cases/affollamento/affollamento-grave-adulto/after-front.webp",
  },
  {
    slug: "affollamento-grave-followup",
    before: "/images/cases/affollamento/affollamento-grave-followup/before-front.webp",
    after: "/images/cases/affollamento/affollamento-grave-followup/after-front.webp",
  },
  {
    slug: "affollamento-adulto-01",
    before: "/images/cases/affollamento/affollamento-adulto-01/before-front.JPG",
    after: "/images/cases/affollamento/affollamento-adulto-01/after-front.JPG",
  },
];

// Distribuiti su un "halo aperto in basso" (cx 50, cy 52, rx 41, ry 40): i
// bottoni riempiono la parte ALTA e i lati del pannello, lasciando il
// centro-basso al sorriso (arcata + barra mascherine). Arco di ~280° che salta
// l'arco inferiore centrale, partendo dal basso-sinistra fino al basso-destra.
function markerPositions(count: number): SmileMarkerPosition[] {
  const span = 280;
  const start = 130;
  return Array.from({ length: count }, (_, index) => {
    const degrees = start + (index * span) / Math.max(count - 1, 1);
    const radians = (degrees * Math.PI) / 180;
    return {
      x: 50 + 41 * Math.cos(radians),
      y: 52 + 40 * Math.sin(radians),
    };
  });
}

const patientSections: SectionKey[] = [
  "about",
  "what-i-offer",
  "first-consultation",
  "aligner-support",
  "clinical-cases",
  "clinics",
  "faq",
  "book",
];

const colleagueSections: SectionKey[] = [
  "about",
  "education",
  "private-courses",
  "sas-courses",
  "align-p2p",
  "clinical-cases",
  "consulting",
];

const previews: Record<Locale, Record<Audience, string[]>> = {
  it: {
    patients: [
      "Un approccio clinico fondato su diagnosi digitale, pianificazione e controllo.",
      "Allineatori trasparenti, ortodonzia digitale e trattamenti per adulti, adolescenti e bambini.",
      "Una valutazione chiara: diagnosi, opzioni, tempi, limiti e priorità.",
      "Risposte rapide e predefinite ai dubbi più comuni durante il trattamento.",
      "Esempi reali organizzati per problema, obiettivo e risultato.",
      "Scegli la sede più comoda per prenotare una valutazione.",
      "Risposte dirette alle domande più comuni prima di iniziare.",
      "Invia una richiesta di visita e verrai ricontattato dalla sede selezionata.",
    ],
    colleagues: [
      "Clinica, workflow digitale e formazione professionale internazionale.",
      "Mentorship, formazione e supporto alla pianificazione dei casi.",
      "Percorsi su misura basati su casi reali e necessità cliniche.",
      "Formazione strutturata su allineatori, biomeccanica e casi complessi.",
      "Confronto clinico tra colleghi su casi, strategie e setup.",
      "Decisioni biomeccaniche, limiti e filosofia di trattamento.",
      "Supporto ClinCheck e mentorship per migliorare controllo e prevedibilità.",
    ],
  },
  en: {
    patients: [
      "A clinical approach grounded in digital diagnosis, planning and control.",
      "Clear aligners, digital orthodontics and treatment for adults, teenagers and children.",
      "A clear assessment of diagnosis, options, timing, limits and priorities.",
      "Fast, predefined guidance for common questions during treatment.",
      "Real examples organised by problem, objective and result.",
      "Choose the most convenient clinic for your assessment.",
      "Direct answers to the most common questions before you begin.",
      "Send a consultation request and your selected clinic will contact you.",
    ],
    colleagues: [
      "Clinical practice, digital workflow and international professional education.",
      "Mentorship, education and support for treatment planning.",
      "Tailored pathways built around real cases and clinical needs.",
      "Structured education in aligners, biomechanics and complex cases.",
      "Peer-to-peer clinical exchange on cases, strategies and setups.",
      "Biomechanical decisions, limits and treatment philosophy.",
      "ClinCheck support and mentorship for greater control and predictability.",
    ],
  },
  es: {
    patients: [
      "Un enfoque clínico basado en diagnóstico digital, planificación y control.",
      "Alineadores transparentes, ortodoncia digital y tratamientos para adultos, adolescentes y niños.",
      "Una valoración clara: diagnóstico, opciones, tiempos, límites y prioridades.",
      "Respuestas rápidas y predefinidas para las dudas más comunes del tratamiento.",
      "Ejemplos reales organizados por problema, objetivo y resultado.",
      "Elige la clínica más cómoda para reservar una valoración.",
      "Respuestas directas a las preguntas más frecuentes antes de empezar.",
      "Envía una solicitud y la clínica seleccionada se pondrá en contacto contigo.",
    ],
    colleagues: [
      "Clínica, flujo digital y formación profesional internacional.",
      "Mentoría, formación y apoyo en la planificación de casos.",
      "Recorridos a medida basados en casos reales y necesidades clínicas.",
      "Formación estructurada sobre alineadores, biomecánica y casos complejos.",
      "Intercambio clínico entre colegas sobre casos, estrategias y setups.",
      "Decisiones biomecánicas, límites y filosofía de tratamiento.",
      "Apoyo ClinCheck y mentoría para mejorar el control y la predictibilidad.",
    ],
  },
};

export const digitalSmileUi: Record<Locale, DigitalSmileUi> = {
  it: {
    eyebrow: "The Digital Smile Navigation",
    sceneLabel: "Mappa interattiva del percorso",
    instruction: "Esplora i punti luminosi per aprire le sezioni del percorso.",
    progressLabel: "Evoluzione digitale",
    stageLabels: ["Stato iniziale", "Stato intermedio", "Stato finale"],
    previewLabel: "Anteprima percorso",
    openSection: "Apri la sezione",
    mobileHeading: "Esplora il percorso",
    mobileIntro: "Tutte le sezioni restano accessibili con un tocco, in un formato più leggero.",
    closingEyebrow: "Il prossimo passo",
    showcase: {
      badge: "Casi reali",
      before: "Prima",
      after: "Dopo",
      viewCase: "Guarda il caso",
      proof: "Risultati reali documentati. Nessuna simulazione.",
      bandTitle: "Da affollamento grave a sorriso allineato.",
    },
  },
  en: {
    eyebrow: "The Digital Smile Navigation",
    sceneLabel: "Interactive journey map",
    instruction: "Explore the glowing points to open each section of the journey.",
    progressLabel: "Digital evolution",
    stageLabels: ["Initial state", "Intermediate state", "Final state"],
    previewLabel: "Journey preview",
    openSection: "Open section",
    mobileHeading: "Explore the journey",
    mobileIntro: "Every section remains one tap away in a lighter, mobile-first format.",
    closingEyebrow: "The next step",
    showcase: {
      badge: "Real cases",
      before: "Before",
      after: "After",
      viewCase: "View the case",
      proof: "Real, documented results. No simulations.",
      bandTitle: "From severe crowding to an aligned smile.",
    },
  },
  es: {
    eyebrow: "The Digital Smile Navigation",
    sceneLabel: "Mapa interactivo del recorrido",
    instruction: "Explora los puntos luminosos para abrir las secciones del recorrido.",
    progressLabel: "Evolución digital",
    stageLabels: ["Estado inicial", "Estado intermedio", "Estado final"],
    previewLabel: "Vista previa",
    openSection: "Abrir sección",
    mobileHeading: "Explora el recorrido",
    mobileIntro: "Todas las secciones siguen accesibles con un toque, en un formato más ligero.",
    closingEyebrow: "El siguiente paso",
    showcase: {
      badge: "Casos reales",
      before: "Antes",
      after: "Después",
      viewCase: "Ver el caso",
      proof: "Resultados reales documentados. Sin simulaciones.",
      bandTitle: "De apiñamiento severo a sonrisa alineada.",
    },
  },
};

export function getSmileJourneyDefinitions(
  locale: Locale,
  audience: Audience,
): SmileJourneyItemDefinition[] {
  const sections = audience === "patients" ? patientSections : colleagueSections;
  const positions = markerPositions(sections.length);

  return sections.map((section, index) => ({
    id: `${audience}-${section}`,
    section,
    shortPreview: previews[locale][audience][index],
    markerPosition: positions[index],
    code: String(index + 1).padStart(2, "0"),
  }));
}
