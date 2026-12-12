const videos: Record<string, { description: string; transcript: string }> = {
  "/videos/speaking-1.mp4": {
    description:
      "Durante una lezione, il Dr. Comola spiega la differenza tra un’espansione rapida e una lenta. Alle sue spalle è visibile un modello digitale dell’arcata.",
    transcript:
      "…tutto insieme. Se aspettate tra un ordine e quello successivo, non state facendo un’espansione rapida. State facendo un’espansione lenta. Questa è la mia preoccupazione principale, perché devo fare tutta l’espansione in una volta sola. Posso…",
  },
  "/videos/dubai-top300.mp4": {
    description:
      "Un presentatore introduce il Dr. Comola. Il relatore sale sul palco e apre la presentazione sui pazienti virtuali 3D in ortodonzia. Sullo schermo appaiono il titolo e il suo profilo professionale.",
    transcript:
      "…e il livello Apex nel 2021. È relatore della faculty di Align e mentor di Align dal 2022. Come socio SIDO, il Dr. Comola è attivo in diverse associazioni professionali. Diamo il benvenuto al Dr. Comola. Grazie. [Applausi] [Musica e applausi] [Musica] Wow, fantastico. Sono molto felice di essere qui con voi oggi perché vi mostrerò una delle innovazioni più sorprendenti che Invisalign ci offrirà nel prossimo futuro. Il mio percorso con Invisalign… In realtà è iniziato molto tempo fa, perché mio padre era ortodontista prima di me. Quando avevo forse sei o sette anni, ricordo che faceva il…",
  },
  "/videos/pianificazione3d.mp4": {
    description:
      "Il modello digitale mostra denti, radici e mandibola. Ruota dalla vista frontale a quella laterale e alla vista dall’alto. I punti colorati e le frecce evidenziano le posizioni sul modello. Non c’è parlato.",
    transcript: "",
  },
  "/videos/sas-meeting-milan.mp4": {
    description:
      "Durante il meeting SAS di Milano, il relatore entra in sala, raggiunge il palco e si rivolge al pubblico davanti allo schermo. Il video è senza parlato.",
    transcript: "",
  },
};
export function VideoText({ src }: { src: string }) {
  const video = videos[src];
  if (!video) return null;
  return (
    <details className="videoText">
      <summary>
        {video.transcript
          ? "Descrizione e trascrizione in italiano"
          : "Descrizione del video"}
      </summary>
      <p>{video.description}</p>
      {video.transcript && <p>{video.transcript}</p>}
    </details>
  );
}
