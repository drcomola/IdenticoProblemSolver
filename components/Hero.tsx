"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, CalendarDays, Menu } from "lucide-react";
import { Spotlight } from "./Spotlight";
import type { Slide } from "@/lib/gallery";
import { FullMenu } from "./FullMenu";
import { Brand } from "./Brand";

const nav = [
  ["Chi sono", "profilo"],
  ["Trattamenti", "trattamenti"],
  ["Casi trattati", "casi"],
  ["Dove ricevo", "sedi"],
];
export function Header({ inner = false }: { inner?: boolean }) {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const scroll = () => setSolid(window.scrollY > 24);
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  return (
    <header className={inner || solid || open ? "glass" : ""}>
      <div className="wrap bar">
        <Brand />
        <a
          className="igBanner"
          href="https://www.instagram.com/dr.gio92/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Seguimi su IG @dr.gio92 su Instagram"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
          >
            <rect x="3" y="3" width="18" height="18" rx="5.5" />
            <circle cx="12" cy="12" r="4.3" />
            <circle
              cx="17.5"
              cy="6.8"
              r="1"
              fill="currentColor"
              stroke="none"
            />
          </svg>
          <span>Seguimi su IG</span>
          <strong>@dr.gio92</strong>
        </a>
        <Link prefetch={false} className="button headerBook" href="/it/pazienti/prenota">
          <CalendarDays size={17} />
          Prenota<span> la tua visita</span>
        </Link>
        <button
          className="menu"
          aria-haspopup="dialog"
          aria-controls="nav"
          aria-label="Apri menu"
          aria-expanded={open}
          onClick={() => {
            menu.current?.showModal();
            setOpen(true);
          }}
        >
          <Menu size={19} />
          <span>Menu</span>
        </button>
        <nav className="quickNav" aria-label="In evidenza">
          {nav.map(([title, id]) => (
            <a href={"/ortodonzia#" + id} key={id}>
              {title}
            </a>
          ))}
        </nav>
        <dialog
          ref={menu}
          className="siteMenu"
          aria-label="Menu completo"
          id="nav"
          onClose={() => setOpen(false)}
          onClick={(e) => {
            if (e.target === menu.current || (e.target as Element).closest("a"))
              menu.current?.close();
          }}
        >
          <FullMenu close={() => menu.current?.close()} />
        </dialog>
      </div>
    </header>
  );
}

export function Hero({ items }: { items: Slide[] }) {
  return (
    <section className="entrance night">
      <div className="intro">
        <p className="kicker">Odontoiatra · Ortodonzia digitale</p>
        <h1>
          Il futuro del
          <br /> tuo sorriso
          <br /> <em>prende forma.</em>
        </h1>
        <p className="lead">
          Allineatori trasparenti e pianificazione digitale per un trattamento
          su misura.
        </p>
        <div className="buttons">
          <Link prefetch={false} className="button primary" href="/it/pazienti/prenota">
            Prenota la tua visita <ArrowUpRight />
          </Link>
          <a className="button ghost" href="#casi">
            Vedi i casi clinici <ArrowRight />
          </a>
        </div>
        {items.length > 0 && <Spotlight items={items} />}
      </div>
    </section>
  );
}
