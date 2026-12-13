import { LegalLinks } from "@/components/LegalLinks";
import Cases from "@/components/Cases";
import { slides } from "@/lib/gallery";

import { Locations } from "@/components/Locations";
import { Editorial, Profile } from "@/components/Editorial";
import { locations } from "@/lib/locations";

import Story from "@/components/Story";
import { Header, Hero } from "@/components/Hero";
import { Waves } from "@/components/Brand";

export const metadata = {
  title: {absolute:"Ortodonzia digitale e allineatori trasparenti | Dr. Giorgio Comola"},
  alternates:{canonical:"/ortodonzia"},
};
const highlights = [
  "aperto-adulto",
  "diastemi-01",
  "seconda-classe-canini-alti",
].flatMap((slug) => slides.filter((item) => item.slug === slug));
export default function Home() {
  return (
    <>
      <Header />
      <main id="contenuto" tabIndex={-1}>
        <Story>
          <Waves id="onda" />
        </Story>
        <div className="chapters">
          <div className="chapter" id="inizio">
            <Hero items={highlights} />
          </div>
          <div className="chapter" id="profilo">
            <Profile />
          </div>
          <div className="chapter" id="casi">
            <Cases items={slides} />
          </div>
          <div className="chapter" id="trattamenti">
            <Editorial />
          </div>
          <div className="chapter" id="sedi">
            <Locations locations={locations} />
          </div>
        </div>
      </main>
      <LegalLinks home />
    </>
  );
}
