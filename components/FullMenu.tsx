"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  X,
  House,
  ArrowUpRight,
  UserRound,
  ScanLine,
  Scan,
  Smile,
  Gamepad2,
  Award,
  LifeBuoy,
  ClipboardList,
  Images,
  MapPin,
  CircleHelp,
  CalendarDays,
  GraduationCap,
  Presentation,
  BookOpen,
  UsersRound,
  MessagesSquare,
  Route,
} from "lucide-react";
import { sectionLabel, orderedSections } from "@/content/navigation";
import { sectionPath, type SectionKey } from "@/lib/routes";
const icons: Record<SectionKey, typeof House> = {
  about: UserRound,
  "what-i-offer": ScanLine,
  "digital-orthodontics": Scan,
  invisalign: Smile,
  "invisalign-game": Gamepad2,
  "patient-expert-program": Award,
  "aligner-support": LifeBuoy,
  "first-consultation": ClipboardList,
  "clinical-cases": Images,
  clinics: MapPin,
  faq: CircleHelp,
  book: CalendarDays,
  education: GraduationCap,
  "private-courses": Presentation,
  "sas-courses": BookOpen,
  "align-p2p": UsersRound,
  consulting: MessagesSquare,
};
export function FullMenu({ close }: { close: () => void }) {
  const path = usePathname();
  return (
    <div className="menuContent">
      <div className="menuTop">
        <Link prefetch={false} href="/ortodonzia#inizio">
          <House /> Home 3D
        </Link>
        <button
          type="button"
          className="round"
          onClick={close}
          aria-label="Chiudi menu"
        >
          <X size={21} />
        </button>
      </div>
      <div className="menuColumns">
        {(["patients", "colleagues"] as const).map((area) => (
          <section key={area}>
            <h2>Per {area === "patients" ? "i pazienti" : "i colleghi"}</h2>
            <div className="menuChoices">
              {orderedSections(area).map((key) => {
                const Icon = icons[key],
                  href = sectionPath("it", area, key);
                return (
                  <a
                    key={key}
                    href={href}
                    aria-current={path === href ? "page" : undefined}
                  >
                    <Icon />
                    {sectionLabel("it", area, key)}
                    <ArrowUpRight />
                  </a>
                );
              })}
              {area === "patients" && (
                <Link
                  prefetch={false}
                  href="/it/pazienti/prima-visita#percorso"
                >
                  <Route />
                  Percorso di cura
                  <ArrowUpRight />
                </Link>
              )}
            </div>
          </section>
        ))}
      </div>
      <div className="legalNav">
        <Link href="/" prefetch={false}>
          Cambia percorso
        </Link>
        {(["en", "es"] as const).map((lang) => (
          <a href={"/" + lang} lang={lang} key={lang}>
            {lang === "en" ? "English" : "Español"}
          </a>
        ))}
        <Link prefetch={false} href="/it/legal/accessibilita">
          Accessibilità
        </Link>
        <Link prefetch={false} href="/it/legal/professionista">
          Dati professionali
        </Link>
        <Link prefetch={false} href="/it/legal/privacy">
          Privacy
        </Link>
        <Link prefetch={false} href="/it/legal/cookie">
          Cookie
        </Link>
      </div>
    </div>
  );
}
