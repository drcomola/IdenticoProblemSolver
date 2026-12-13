"use client";

import { useState } from "react";
import { locales, localeNames, type Locale } from "@/lib/i18n";
import { audiencePath, sectionPath } from "@/lib/routes";
import {
  ArrowUpRight,
  Pause,
  Play,
  UserRound,
  GraduationCap,
  LifeBuoy,
} from "lucide-react";
import type { Dictionary } from "@/content/types";
import { Flag } from "@/components/ui/Flag";
import { Logo } from "@/components/ui/Logo";

import { useEffect, useRef } from "react";

type GatewayDict = Dictionary["gateway"];

export function GatewayChooser({
  gateways,
}: {
  gateways: Record<Locale, GatewayDict>;
}) {
  const [locale, setLocale] = useState<Locale>("it");
  const g = gateways[locale];

  const cards = [
    {
      key: "patients",
      href: locale === "it" ? "/ortodonzia" : audiencePath(locale, "patients"),
      label: g.patient.label,
      description: g.patient.description,
      Icon: UserRound,
    },
    {
      key: "colleagues",
      href: audiencePath(locale, "colleagues"),
      label: g.colleague.label,
      description: g.colleague.description,
      Icon: GraduationCap,
    },
    {
      key: "aligner-support",
      href: sectionPath(locale, "patients", "aligner-support"),
      label: g.alignerSupport.label,
      description: g.alignerSupport.description,
      Icon: LifeBuoy,
    },
  ];

  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const clock = useRef(0);
  useEffect(() => {
    const el = canvas.current!;
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPaused(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    let stop = false,
      frame = 0,
      last = 0;
    let scene: ReturnType<typeof import("../scene").mount> | undefined;
    function tick(now: number) {
      if (!scene || stop) return;
      if (now - last > 40 || !last) {
        clock.current += Math.min(50, now - last) / 1000;
        last = now;
        const t = clock.current;
        scene.paint(
          0,
          0.18 + 0.38 * Math.sin(t * 0.38),
          0.06 * Math.sin(t * 0.55),
          t,
        );
      }
      if (el.dataset.paused !== "true" && !document.hidden)
        frame = requestAnimationFrame(tick);
    }
    function draw() {
      cancelAnimationFrame(frame);
      last = 0;
      frame = requestAnimationFrame(tick);
    }
    const observer = new ResizeObserver(draw);
    observer.observe(el);
    const changes = new MutationObserver(draw);
    changes.observe(el, { attributes: true, attributeFilter: ["data-paused"] });
    document.addEventListener("visibilitychange", draw);
    const lost = () => {
      stop = true;
      setReady(false);
    };
    el.addEventListener("webglcontextlost", lost);
    if (window.WebGL2RenderingContext)
      import("../scene")
        .then(({ mount }) => {
          if (stop) return;
          scene = mount(el);
          scene.paint(0, 0.18, 0, 0);
          setReady(true);
          draw();
        })
        .catch(() => setReady(false));
    return () => {
      stop = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      changes.disconnect();
      scene?.dispose();
      mq.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", draw);
      el.removeEventListener("webglcontextlost", lost);
    };
  }, []);
  const [first, end, role, pause, play] = {
    it: [
      "Scegli il tuo",
      "percorso.",
      "Ortodonzia digitale",
      "Ferma animazione",
      "Riprendi animazione",
    ],
    en: [
      "Choose your",
      "path.",
      "Digital orthodontics",
      "Pause animation",
      "Resume animation",
    ],
    es: [
      "Elige tu",
      "recorrido.",
      "Ortodoncia digital",
      "Pausar animación",
      "Reanudar animación",
    ],
  }[locale];
  return (
    <main className="entry" lang={locale}>
      <div className="entryModel" aria-hidden="true">
        <canvas
          data-paused={paused}
          ref={canvas}
          style={{ opacity: ready ? 1 : 0 }}
        />
      </div>
      <header>
        <div className="entryBrand">
          <Logo tone="dark" priority className="entryLogo" />
          <div>
            Dr. Giorgio Comola<small>{role}</small>
          </div>
        </div>
        <div className="entryActions">
          {ready && (
            <button
              className="motion"
              onClick={() => setPaused(!paused)}
              aria-label={paused ? play : pause}
            >
              {paused ? <Play size={16} /> : <Pause size={16} />}
            </button>
          )}
          <div className="languages" role="group" aria-label={g.chooseLanguage}>
            {locales.map((l) => (
              <button
                key={l}
                lang={l}
                aria-label={localeNames[l]}
                aria-pressed={l === locale}
                onClick={() => setLocale(l)}
              >
                <Flag locale={l} className="flag" />
                {l}
              </button>
            ))}
          </div>
        </div>
      </header>
      <div className="entryBody">
        <div className="entryTitle">
          <p>{g.welcome}</p>
          <h1>
            {first} <em>{end}</em>
          </h1>
          <p className="entryIntro">{g.intro}</p>
        </div>
        <div className="paths">
          {cards.map(({ key, href, label, description, Icon }) => (
            <a key={key} href={href} className="group">
              <span className="pathIcon">
                <Icon size={28} strokeWidth={1.6} />
              </span>
              <span className="pathCopy">
                <strong>{label}</strong>
                <span>{description}</span>
              </span>
              <span className="pathArrow">
                <ArrowUpRight size={20} />
              </span>
            </a>
          ))}
        </div>
      </div>
      <nav aria-label="Informazioni" lang="it">
        <span>P. IVA 02432560999</span>
        {[
          ["/it/pazienti/studi", "Studi"],
          ["/it/legal/professionista", "Dati professionali"],
          ["/it/legal/privacy", "Privacy"],
          ["/it/legal/cookie", "Cookie"],
          ["/it/legal/accessibilita", "Accessibilità"],
        ].map(([href, text]) => (
          <a key={href} href={href}>
            {text}
          </a>
        ))}
      </nav>
    </main>
  );
}
