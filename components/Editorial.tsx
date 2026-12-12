import { ArrowUpRight, Plus } from "lucide-react";

import { DetailsButton } from "./DetailsButton";
const base = "/it/pazienti/";
const paths = [
  [
    "Adulti",
    "Allineatori trasparenti su misura, con un piano che tiene conto della salute dei denti e delle tue abitudini.",
    "workflow-3",
    "invisalign",
  ],
  [
    "Adolescenti",
    "Valutiamo la crescita e scegliamo insieme come gestire l’apparecchio tra scuola, sport e vita quotidiana.",
    "workflow-1",
    "cosa-offro",
  ],
  [
    "Bambini",
    "Con l’ortodonzia intercettiva osserviamo come crescono le arcate e quando è utile intervenire.",
    "itero",
    "prima-visita",
  ],
  [
    "Casi complessi",
    "Quando sono necessarie più cure, coordino il trattamento ortodontico con i colleghi che ti seguono.",
    "workflow-2",
    "ortodonzia-digitale",
  ],
];
const timeline = [
  [
    "Prima visita",
    "Parliamo di ciò che vorresti cambiare e valuto come si incontrano i denti.",
  ],
  [
    "Scansione digitale",
    "Una piccola telecamera rileva la forma delle arcate in tre dimensioni.",
  ],
  [
    "Pianificazione personalizzata",
    "Ti illustro le opzioni, gli obiettivi e i tempi stimati.",
  ],
  [
    "Inizio del trattamento",
    "Ti mostro come usare l’apparecchio e prendertene cura.",
  ],
  [
    "Monitoraggio e risultato",
    "Verifichiamo i progressi e pianifichiamo come mantenere il risultato.",
  ],
];
const faq = [
  [
    "Quanto dura un trattamento ortodontico?",
    "Può durare da pochi mesi a più di due anni. Dopo aver valutato la posizione dei denti e i movimenti necessari posso darti una stima più precisa.",
  ],
  [
    "Gli allineatori sono adatti a tutti?",
    "No. Dipende da come si chiudono le arcate, dai movimenti necessari e dalla possibilità di indossarli con regolarità. In alcuni casi sono più indicate altre soluzioni.",
  ],
  [
    "Quanto costa un trattamento?",
    "Il costo varia in base alla complessità del caso e al tipo di apparecchio. Durante la prima visita discutiamo le alternative e i relativi costi.",
  ],
  [
    "A quale età è possibile iniziare?",
    "Nei bambini la valutazione può avvenire mentre sono ancora presenti i denti da latte. Il momento per iniziare dipende dalla crescita e dal problema da affrontare. Si può valutare un trattamento anche da adulti.",
  ],
  [
    "Come funziona la prima visita?",
    "Partiamo dalle tue esigenze. Esamino denti e chiusura delle arcate, poi ti spiego se servono fotografie, una scansione digitale o altri esami per definire il piano.",
  ],
  [
    "Ogni quanto vengono effettuati i controlli?",
    "In genere passano alcune settimane tra una visita e l’altra. La frequenza dipende dall’apparecchio, dalla fase del trattamento e dai progressi osservati.",
  ],
];
export function Profile() {
  return (
    <section className="profile night">
      <img
        src="/images/chi-sono-2.webp"
        alt="Dr. Giorgio Comola durante una presentazione clinica"
        loading="lazy"
      />
      <div>
        <p className="kicker">Chi sono</p>
        <h2>
          Dr. Giorgio <em>Comola</em>
        </h2>
        <p>
          Mi occupo di ortodonzia digitale per bambini, adolescenti e adulti.
          Prima di progettare un trattamento con allineatori trasparenti, voglio
          capire che cosa desideri cambiare e come quel cambiamento si inserisce
          nella tua vita.
        </p>
        <p>
          Alla pratica clinica affianco la formazione e il mentoring di colleghi
          in Italia e all’estero. Nei congressi condivido il mio lavoro sulla
          pianificazione digitale dei trattamenti.
        </p>
        <a className="textLink" href={base + "chi-sono"}>
          Scopri il mio approccio <ArrowUpRight />
        </a>
      </div>
    </section>
  );
}
export function Editorial() {
  return (
    <>
      <section className="section wrap">
        <p className="kicker">Trattamenti ortodontici</p>
        <h2>
          Ogni età ha <em>il suo percorso.</em>
        </h2>
        <div className="paths">
          {paths.map(([name, copy, photo, link]) => (
            <a key={name} href={base + link}>
              <div>
                <img src={"/images/" + photo + ".webp"} alt="" loading="lazy" />
              </div>
              <h3>
                {name}
                <ArrowUpRight />
              </h3>
              <p>{copy}</p>
            </a>
          ))}
        </div>
        <div className="extras">
          <DetailsButton title="Il percorso di cura">
            <Journey />
          </DetailsButton>
          <DetailsButton title="Domande frequenti">
            <Questions />
          </DetailsButton>
        </div>
      </section>
    </>
  );
}
export function Journey() {
  return (
    <>
      <section className="journey night section">
        <div className="wrap">
          <p className="kicker">Il percorso di cura</p>
          <h2>
            Passo <em>dopo passo.</em>
          </h2>
          <ol>
            {timeline.map(([name, copy], i) => (
              <li key={name}>
                <span>0{i + 1}</span>
                <h3>{name}</h3>
                <p>{copy}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
export function Questions() {
  return (
    <section className="wrap section questions">
      <div>
        <p className="kicker">FAQ</p>
        <h2>
          Domande
          <br />
          <em>frequenti.</em>
        </h2>
      </div>
      <div>
        {faq.map(([q, a]) => (
          <details key={q}>
            <summary>
              {q}
              <Plus />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
