import { JsonLd } from "@/components/ui/JsonLd";
import { SITE_URL } from "@/lib/seo";
import { VideoText } from "@/components/VideoText";
import { buildPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { AppointmentForm } from "@/components/booking/AppointmentForm";
import { LegalLinks } from "@/components/LegalLinks";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, ArrowRight, Plus } from "lucide-react";
import { Header } from "@/components/Hero";
import { Brand } from "@/components/Brand";
import { Journey } from "@/components/Editorial";
import Cases from "@/components/Cases";
import { ClinicFinder } from "@/components/ClinicFinder";
import { PatientExpertProgram } from "@/components/patient-expert/PatientExpertProgram";
import { AlignerSupport } from "@/components/aligner-support/AlignerSupport";
import { locations } from "@/lib/locations";
import { slides } from "@/lib/gallery";
import {
  audienceSlugs,
  sectionKeys,
  sectionAlternates,
  sectionPath,
  sectionSlugs,
  sectionFromSlug,
  audienceFromSlug,
  type SectionKey,
} from "@/lib/routes";
import {
  patientsSectionsIt,
  colleaguesSectionsIt,
} from "@/content/sections/it";
import { sectionLabel } from "@/content/navigation";
import type { Block, Cta } from "@/content/types";
import "leaflet/dist/leaflet.css";
import "../../inner.css";

type Route = { params: Promise<{ area: string; section: string }> };
export function generateStaticParams() {
  return (["patients", "colleagues"] as const).flatMap((a) =>
    sectionKeys[a].map((k) => ({
      area: audienceSlugs[a].it,
      section: sectionSlugs[a][k]!.it,
    })),
  );
}
export const dynamicParams = false;
async function resolvePage(params: Route["params"]) {
  const { area, section } = await params;
  const audience = audienceFromSlug("it", area);
  if (!audience) notFound();
  const id = sectionFromSlug("it", audience, section);
  if (!id) notFound();
  const patient = audience === "patients";
  const data = (patient ? patientsSectionsIt : colleaguesSectionsIt)[id];
  return { audience, id, data, patient };
}
export async function generateMetadata({ params }: Route) {
  const { data, id, audience } = await resolvePage(params);
  return buildPageMetadata({
    locale: "it",
    path: sectionPath("it", audience, id),
    alternates: sectionAlternates(audience, id),
    title: data.seo.title,
    description: data.seo.description,
  });
}
const titles: Record<SectionKey, [string, string]> = {
  about: ["Dr. Giorgio", "Comola"],
  "what-i-offer": ["Trattamenti", "ortodontici"],
  "digital-orthodontics": ["Ortodonzia", "digitale"],
  invisalign: ["Allineatori", "trasparenti"],
  "first-consultation": ["La prima", "visita"],
  "invisalign-game": ["Gioco", "Allineatori"],
  "patient-expert-program": ["Patient Expert", "Program"],
  "aligner-support": ["Supporto", "allineatori"],
  "clinical-cases": ["Casi", "clinici"],
  clinics: ["Dove", "ricevo"],
  book: ["Prenota la tua", "visita"],
  faq: ["Domande", "frequenti"],
  education: ["Formazione", "clinica"],
  "private-courses": ["Corsi", "privati"],
  "sas-courses": ["Corsi con", "SAS"],
  "align-p2p": ["P2P", "Align"],
  consulting: ["Consulenza e", "mentorship"],
};
const photos: Partial<Record<SectionKey, string>> = {
  about: "chi-sono-2",
  education: "emea-ortho-summit-2026",
  "private-courses": "chi-sono-4",
  "sas-courses": "faculty-meeting",
  "first-consultation": "percorso-prima-visita",
  "digital-orthodontics": "workflow-1",
  consulting: "chi-sono-1",
  "align-p2p": "emea-ortho-summit-2026",
};
function ctaLink({ target }: Cta) {
  return target.kind === "section"
    ? sectionPath("it", target.audience, target.section as SectionKey)
    : "/";
}
function Content({ block: b }: { block: Block }) {
  switch (b.type) {
    case "statement":
      return (
        <section className="textPair">
          <h2>{b.heading}</h2>
          <p>{b.body}</p>
        </section>
      );
    case "list":
      return (
        <section className="topic">
          <h2>{b.heading}</h2>
          <ul>
            {b.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      );
    case "imageGallery":
      return (
        <div className="editorialImages">
          {b.images.map((i) => (
            <figure key={i.src} className={i.wide ? "wide" : ""}>
              <img alt={i.alt} src={i.src} loading="lazy" />
              <figcaption>{i.caption}</figcaption>
            </figure>
          ))}
        </div>
      );
    case "video":
      return (
        <figure className="featureVideo">
          <video
            controls
            playsInline
            preload="none"
            poster={b.poster}
            src={b.src}
            aria-label={b.title}
          >
            <track
              default
              kind="captions"
              label="Italiano"
              srcLang="it"
              src={b.src.replace(".mp4", ".it.vtt")}
            />
            <track
              kind="captions"
              label="English"
              srcLang="en"
              src={b.src.replace(".mp4", ".en.vtt")}
            />
          </video>
          <figcaption>{b.caption}</figcaption>
          <VideoText src={b.src} />
        </figure>
      );
    case "embed":
      return (
        <section className="partner">
          {b.logo && <img src={b.logo} alt={b.logoAlt} />}
          <div>
            <h2>{b.heading}</h2>
            <p>{b.body}</p>
            {b.url && (
              <a
                className="textLink"
                target="_blank"
                rel="noopener"
                href={b.url}
              >
                {b.linkLabel}
                <ArrowUpRight />
              </a>
            )}
          </div>
        </section>
      );
    case "courses":
      return (
        <section className="course">
          <h2>{b.heading}</h2>
          {b.items.map((i) => (
            <div className="partner" key={i.href}>
              <img src={i.image} alt={i.imageAlt} />
              <div>
                <h3>{i.title}</h3>
                <p>{i.description}</p>
                <small>{i.meta?.join(" · ")}</small>
                <a
                  className="textLink"
                  href={i.href}
                  target="_blank"
                  rel="noopener"
                >
                  {i.linkLabel}
                  <ArrowUpRight />
                </a>
              </div>
            </div>
          ))}
        </section>
      );
    case "faq":
      return (
        <section className="allQuestions">
          {b.items.map((i) => (
            <details key={i.question}>
              <summary>
                {i.question}
                <Plus />
              </summary>
              <p>{i.answer}</p>
            </details>
          ))}
        </section>
      );
    case "cases":
      return (
        <section className="caseCollection">
          <Cases items={slides} full />
          {b.disclaimer && <small>{b.disclaimer}</small>}
        </section>
      );
    case "patientExpertProgram":
      return (
        <div className="resources">
          <PatientExpertProgram />
        </div>
      );
    case "game":
      return (
        <section className="gameZone">
          <p>
            Il gioco è a tempo. Puoi anche consultare la{" "}
            <Link
              prefetch={false}
              href="/it/pazienti/supporto-allineatori"
              style={{ textDecoration: "underline" }}
            >
              guida testuale agli allineatori
            </Link>
            .
          </p>
          <iframe src={b.src} title={b.title} allowFullScreen />
          <a className="textLink" target="_blank" rel="noopener" href={b.src}>
            {b.directLinkLabel}
            <ArrowUpRight />
          </a>
        </section>
      );
    case "form":
      return (
        <section className="consult">
          <h2>Richiedi un contatto professionale</h2>
          <AppointmentForm locale="it" />
        </section>
      );
    default:
      return null;
  }
}
export default async function Page({ params }: Route) {
  const { id, audience, data, patient } = await resolvePage(params);
  const [first, accent] = titles[id],
    photo = photos[id];
  const locator = id === "clinics" || id === "book";
  const compact =
    locator ||
    [
      "clinical-cases",
      "invisalign-game",
      "aligner-support",
      "patient-expert-program",
      "faq",
    ].includes(id);
  const intro = locator
    ? "Cerca lo studio più vicino a te. La segreteria della sede scelta confermerà giorno e orario."
    : data.subtitle;
  const ordered =
    id === "clinical-cases"
      ? [...data.blocks].sort(
          (a, b) => Number(b.type === "cases") - Number(a.type === "cases"),
        )
      : data.blocks;
  return (
    <>
      <Header inner />
      {locator && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Studi dove riceve il Dr. Giorgio Comola",
            itemListElement: locations.map((l, i) => ({
              "@type": "ListItem",
              position: i + 1,
              item: {
                "@type": "Place",
                name: l.name,
                address: l.address + ", " + l.city,
                telephone: l.phone,
                url: SITE_URL + "/it/pazienti/studi?sede=" + l.slug,
              },
            })),
          }}
        />
      )}
      <main
        id="contenuto"
        tabIndex={-1}
        className={"inside" + (compact ? " compact" : "")}
      >
        <div className="innerHero night">
          <div className="innerWidth">
            <div>
              <Link
                prefetch={false}
                className="return"
                href="/ortodonzia#inizio"
              >
                <ArrowLeft size={16} />
                Home 3D
              </Link>
              <p className="kicker">
                {patient ? "Pazienti" : "Colleghi"} ·{" "}
                {sectionLabel("it", audience, id)}
              </p>
              <h1>
                {first} <em>{accent}</em>
              </h1>
              <p className="introText">{intro}</p>
              {!compact && (
                <a className="button primary" href={ctaLink(data.primaryCta)}>
                  {data.primaryCta.label}
                  <ArrowRight />
                </a>
              )}
            </div>
            <img
              className={photo ? "coverPhoto" : "coverModel"}
              src={
                photo
                  ? "/images/site/" + photo + ".webp"
                  : "/images/step-" +
                    (id === "clinical-cases" ? 7 : 0) +
                    ".webp"
              }
              alt=""
            />
          </div>
        </div>
        <div className="innerWidth reader">
          {locator ? (
            <Suspense fallback={<p>Caricamento delle sedi…</p>}>
              <ClinicFinder locations={locations} />
            </Suspense>
          ) : (
            <>
              {data.lead && <p>{data.lead}</p>}
              {id === "aligner-support" && (
                <div className="resources">
                  <AlignerSupport locale="it" />
                </div>
              )}
              {ordered.map((block, i) => (
                <Content key={i} block={block} />
              ))}
              {id === "first-consultation" && (
                <div id="percorso">
                  <Journey />
                </div>
              )}
            </>
          )}
        </div>
        <div className="nextStep night">
          <div className="innerWidth">
            <Brand />
            <div className="buttons">
              {locator ? (
                <Link
                  prefetch={false}
                  className="button ghost"
                  href="/it/pazienti/prima-visita"
                >
                  Come funziona la prima visita
                  <ArrowRight />
                </Link>
              ) : (
                <>
                  <a className="button ghost" href={ctaLink(data.secondaryCta)}>
                    {data.secondaryCta.label}
                    <ArrowRight />
                  </a>
                  <a className="button primary" href={ctaLink(data.primaryCta)}>
                    {data.primaryCta.label}
                    <ArrowRight />
                  </a>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
      <LegalLinks />
    </>
  );
}
