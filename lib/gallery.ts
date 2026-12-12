import { casesForAudience, caseImagePairs } from "@/content/cases";

const original = [
  "affollamento-grave-adulto",
  "affollamento-grave-followup",
  "affollamento-adulto-01",
];
function priority(slug: string) {
  const i = original.indexOf(slug);
  return i < 0 ? original.length : i;
}
const descriptions: Record<string, string> = {
  "affollamento-grave-followup":
    "La sovrapposizione di più denti rende irregolare la forma dell’arcata. Le immagini mostrano la situazione prima e dopo il trattamento.",
  "affollamento-adulto-01":
    "Confronta la posizione degli incisivi all’inizio e alla fine del trattamento per affollamento.",
  crowding:
    "Quando lo spazio è ridotto, alcuni denti si sovrappongono o ruotano rispetto alla linea dell’arcata.",
  "class-ii":
    "I denti dell’arcata superiore sono in posizione più avanzata rispetto a quelli dell’arcata inferiore.",
  "class-iii":
    "L’arcata inferiore si trova in posizione avanzata rispetto a quella superiore.",
  "deep-bite":
    "Quando la bocca si chiude, gli incisivi superiori coprono gran parte di quelli inferiori.",
  "open-bite":
    "Quando i denti posteriori sono a contatto, rimane uno spazio fra i denti anteriori.",
  spacing: "Tra alcuni denti rimangono spazi visibili, chiamati diastemi.",
  crossbite:
    "In chiusura, alcuni denti superiori si trovano all’interno di quelli inferiori.",
  "canino-incluso":
    "Il canino è rimasto all’interno dell’osso senza raggiungere la sua posizione in arcata.",
  "shift-linee-medie":
    "Il centro dell’arcata superiore e quello dell’arcata inferiore non coincidono.",
  microdonzia:
    "Le dimensioni ridotte di alcuni denti modificano le proporzioni del sorriso.",
  parodontale:
    "La pianificazione in un paziente parodontale richiede particolare attenzione ai tessuti che sostengono i denti.",
  "protesico-adulto":
    "Il trattamento ortodontico prima della riabilitazione protesica può preparare gli spazi necessari in arcata.",
  agenesie:
    "L’assenza congenita di uno o più denti richiede di pianificare come gestire gli spazi in arcata.",
};
export const slides = casesForAudience("patients")
  .filter((c) => c.consent === true)
  .flatMap((c) => {
    const pairs = caseImagePairs(c);
    const pair = pairs.find((p) => p.view === "front") ?? pairs[0];
    if (!pair) return [];
    const tags: string[] = [...(c.categories ?? [])];
    if (
      c.patientType === "teen" ||
      c.patientType === "child" ||
      tags.includes("interceptive")
    )
      tags.push("growth");
    if (c.slug === "affollamento-seconda-classe") tags.push("crowding");
    const description =
      descriptions[c.slug] ??
      descriptions[c.slug.split("-")[0]] ??
      descriptions[tags[0]] ??
      "Un caso che richiede di coordinare la posizione dei denti con le altre esigenze di cura.";
    return [
      {
        slug: c.slug,
        title: c.title.it,
        description,
        tags,
        before: pair.before.src,
        after: pair.after.src,
      },
    ];
  })
  .sort((a, b) => priority(a.slug) - priority(b.slug));
export type Slide = (typeof slides)[number];
