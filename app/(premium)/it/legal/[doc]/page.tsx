import Link from "next/link";
import { getLegalDoc } from "@/content/legal";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Header } from "@/components/Hero";
import { professional as p, LegalLinks } from "@/components/LegalLinks";

const titles = {
  professionista: "Dati professionali",
  privacy: "Informativa sulla privacy",
  cookie: "Cookie e servizi esterni",
  accessibilita: "Accessibilità",
};
type Props = { params: Promise<{ doc: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(titles).map((doc) => ({ doc }));
}
export async function generateMetadata({ params }: Props) {
  const { doc } = await params;
  return {
    title: titles[doc as keyof typeof titles],
    description:
      titles[doc as keyof typeof titles] +
      " del sito del Dr. Giorgio Comola, odontoiatra iscritto all’Albo di Genova n. 1750.",
    alternates: { canonical: "/it/legal/" + doc },
  };
}
const email = <a href={"mailto:" + p.email}>{p.email}</a>;
const osm = (
  <a
    href="https://osmfoundation.org/wiki/Privacy_Policy"
    rel="noreferrer"
    target="_blank"
  >
    informativa della OpenStreetMap Foundation
  </a>
);
export default async function DocumentPage({ params }: Props) {
  const { doc } = await params;
  if (!Object.hasOwn(titles, doc)) notFound();
  return (
    <>
      <Header inner />
      <main id="contenuto" tabIndex={-1} className="legalPage">
        <div className="legalBanner night">
          <div>
            <Link prefetch={false} href="/ortodonzia#inizio">
              <ArrowLeft size={17} /> Home 3D
            </Link>
            <p className="kicker">Aggiornamento del 12 dicembre 2026</p>
            <h1>{titles[doc as keyof typeof titles]}</h1>
          </div>
        </div>
        <article>
          {doc === "professionista" && (
            <>
              <h2>
                {p.name} · {p.role}
              </h2>
              <p>
                {p.address}
                <br />
                Partita IVA {p.vat}
                <br />
                Contatto diretto {email}
              </p>
              <p>
                Laurea in Odontoiatria e Protesi dentaria presso l’Universidad
                Alfonso X el Sabio, Madrid, Spagna, nel 2016.
              </p>
              <p>
                {p.register || "Ordine e numero di iscrizione da confermare."}{" "}
                <a
                  href="https://albounico.fnomceo.it/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Consulta l’Albo unico nazionale FNOMCeO
                </a>
                .
              </p>
              <p>
                Per le regole della professione consulta il{" "}
                <a
                  href="https://portale.fnomceo.it/wp-content/uploads/2023/08/CODICE-DEONTOLOGIA-MEDICA-2014-e-aggiornamenti_acc.pdf"
                  target="_blank"
                  rel="noreferrer"
                >
                  Codice di deontologia medica
                </a>
                .
              </p>
              <h2>Informazioni per i pazienti</h2>
              <p>
                Il sito presenta l’attività professionale del Dr. Giorgio
                Comola. I testi, il quiz e le guide hanno finalità informative e
                non sostituiscono una visita. Le animazioni illustrano possibili
                movimenti dentali. Le fotografie si riferiscono a singoli casi.
                Ogni trattamento richiede una valutazione individuale e può
                avere un esito diverso.
              </p>
              <p>
                Per conoscere lo studio presso cui ricevere la prestazione, i
                recapiti e le modalità di richiesta di una visita consulta{" "}
                <Link prefetch={false} href="/it/pazienti/studi">
                  Studi
                </Link>
                . La richiesta di contatto non conferma un appuntamento.
              </p>
              <h2>Marchi e contenuti</h2>
              <p>
                I marchi citati appartengono ai rispettivi titolari. La scelta
                del dispositivo dipende dalla valutazione clinica. Le immagini
                cliniche riguardano persone reali. Non copiarle, condividerle o
                utilizzarle per tentare di identificare i pazienti.
              </p>
            </>
          )}
          {doc === "accessibilita" && (
            <>
              <h2>Usare questo sito</h2>
              <p>
                Premi Tab per raggiungere “Vai al contenuto” e gli altri
                comandi, Invio per seguire i collegamenti ed Esc per chiudere
                menu e finestre. Dal menu puoi raggiungere ogni sezione senza
                interagire con il modello 3D.
              </p>
              <h2>Animazioni e immagini</h2>
              <p>
                Puoi fermare la rotazione e i confronti fotografici con i
                rispettivi comandi di pausa. Il sito tiene conto della
                preferenza del dispositivo per il movimento ridotto. Usa le
                frecce orizzontali sul modello per ruotarlo e il tasto Home per
                ripristinarlo. Sul confronto fotografico le frecce spostano il
                separatore.
              </p>
              <h2>Alternative e assistenza</h2>
              <p>
                Puoi utilizzare l’
                <Link prefetch={false} href="/it/pazienti/studi">
                  elenco testuale degli studi
                </Link>{" "}
                senza caricare la mappa. Il gioco richiede interazioni a tempo.
                Per i video trovi una descrizione testuale e, quando è presente
                il parlato, la trascrizione italiana. Le fotografie e il
                certificato grafico del quiz possono risultare difficili da
                consultare con tecnologie assistive. Il punteggio è disponibile
                anche come testo nella pagina. Puoi richiedere un formato
                alternativo o segnalare una barriera scrivendo a {email}. Indica
                la pagina e il problema senza inserire dati sanitari.
              </p>
            </>
          )}
          {(doc === "privacy" || doc === "cookie") && (
            <>
              <p>{getLegalDoc("it", doc).intro}</p>
              {getLegalDoc("it", doc).sections.map(({ heading, body }) => (
                <section key={heading}>
                  <h2>{heading}</h2>
                  {body.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </section>
              ))}
              <p>
                Per altre informazioni consulta l’{osm}, gli accordi di{" "}
                <a href="https://www.netlify.com/pdf/netlify-dpa.pdf">
                  Netlify
                </a>{" "}
                e <a href="https://resend.com/legal/dpa">Resend</a> e il{" "}
                <a href="https://www.garanteprivacy.it/">
                  Garante per la protezione dei dati personali
                </a>
                .
              </p>
              <p>
                <a
                  href={
                    doc === "cookie" ? "/it/legal/privacy" : "/it/legal/cookie"
                  }
                >
                  {doc === "cookie"
                    ? "Informativa privacy"
                    : "Cookie e servizi esterni"}
                </a>{" "}
                ·{" "}
                <Link prefetch={false} href="/it/legal/accessibilita">
                  Accessibilità
                </Link>{" "}
                · {email}
              </p>
            </>
          )}
        </article>
      </main>
      <LegalLinks />
    </>
  );
}
