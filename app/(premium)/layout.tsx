import { personJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/ui/JsonLd";
import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "./style.css";
import "./content.css";
import "./motion.css";
import "./aqua.css";
import "./navigation.css";
import "./legal.css";

export const metadata: Metadata = {
  title: "Dr. Giorgio Comola | Ortodonzia digitale e allineatori trasparenti",
  description:
    "Scopri i trattamenti ortodontici del Dr. Giorgio Comola, confronta i casi clinici e scegli lo studio per la tua prima visita.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it">
      <body>
        <a className="skipMain" href="#contenuto">
          Vai al contenuto
        </a>
        {children}
        <JsonLd data={personJsonLd()} />
      </body>
    </html>
  );
}
