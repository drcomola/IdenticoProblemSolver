import type { Metadata } from "next";
import { display, sans } from "./fonts";
import { locales, type Locale } from "@/lib/i18n";
import { getDictionary } from "@/content";
import type { Dictionary } from "@/content/types";
import { GatewayChooser } from "@/components/gateway/GatewayChooser";

import "./globals.css";
import "@fontsource-variable/manrope";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "./gateway.css";
import { personJsonLd, SITE_URL, buildPageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/ui/JsonLd";

const title = "Dr. Giorgio Comola | Ortodonzia digitale e allineatori";
export const metadata: Metadata = {
  ...buildPageMetadata({
    locale: "it",
    title,
    description:
      "Ortodonzia digitale con il Dr. Giorgio Comola. Scopri gli studi e i casi trattati, consulta la guida agli allineatori o accedi alla formazione per medici.",
    path: "/",
    alternates: { it: "/", en: "/en", es: "/es" },
  }),
  title: { absolute: title },
};

export default function GatewayPage() {
  const gateways = Object.fromEntries(
    locales.map((l) => [l, getDictionary(l).gateway]),
  ) as Record<Locale, Dictionary["gateway"]>;

  return (
    <html
      lang="it"
      className={`${sans.variable} ${display.variable}`}
      suppressHydrationWarning
    >
      <body>
        <JsonLd data={personJsonLd()} />
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: "Dr. Giorgio Comola",
            alternateName: "iDenTiCo",
            url: SITE_URL + "/",
            inLanguage: ["it", "en", "es"],
          }}
        />
        <GatewayChooser gateways={gateways} />
      </body>
    </html>
  );
}
