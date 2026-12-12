"use client";
import { useRef, useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Pause,
  Play,
} from "lucide-react";
import type { Slide } from "@/lib/gallery";

const titles: Record<string, string> = {
  "aperto-adulto": "Morso aperto",
  "diastemi-01": "Diastemi",
  "seconda-classe-canini-alti": "Canini alti",
};
export function Spotlight({ items }: { items: Slide[] }) {
  const [index, setIndex] = useState(0),
    [auto, setAuto] = useState(false),
    [visible, setVisible] = useState(false),
    [hold, setHold] = useState(false);
  const card = useRef<HTMLDivElement>(null),
    start = useRef(0),
    swiped = useRef(false);
  const count = items.length,
    item = items[index];
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setAuto(!media.matches);
    sync();
    media.addEventListener("change", sync);
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.35 },
    );
    observer.observe(card.current!);
    return () => {
      media.removeEventListener("change", sync);
      observer.disconnect();
    };
  }, []);
  useEffect(() => {
    if (!auto || !visible || hold || count < 2) return;
    const timer = setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % count);
    }, 6000);
    return () => clearInterval(timer);
  }, [auto, visible, hold, count]);
  const move = (d: number) => {
    setAuto(false);
    setIndex((i) => (i + d + count) % count);
  };
  function open(e: React.MouseEvent) {
    if (swiped.current && e.detail !== 0) {
      e.preventDefault();
      swiped.current = false;
      return;
    }
    setAuto(false);
    window.dispatchEvent(new CustomEvent("show-case", { detail: item.slug }));
  }
  return (
    <div
      ref={card}
      className="spot"
      role="region"
      aria-label="Prima e dopo in evidenza"
      onFocusCapture={(e) => {
        if (
          !e.currentTarget.contains(e.relatedTarget) &&
          e.target.matches(":focus-visible")
        )
          setAuto(false);
      }}
    >
      <a
        className="pair"
        onPointerEnter={(e) => setHold(e.pointerType === "mouse")}
        onPointerLeave={() => setHold(false)}
        href="#casi"
        onClick={open}
        aria-label={"Confronta " + item.title}
        onFocus={() => setAuto(false)}
        onPointerDown={(e) => {
          swiped.current = false;
          start.current = e.clientX;
        }}
        onTouchEnd={(e) => {
          const delta = start.current - e.changedTouches[0].clientX;
          if (Math.abs(delta) > 42) {
            swiped.current = true;
            move(Math.sign(delta));
          }
        }}
      >
        {(["before", "after"] as const).map((phase, i) => (
          <figure key={phase + item.slug}>
            <img
              alt={item.title + (i ? ", dopo" : ", prima")}
              src={item[phase]}
              draggable={false}
              fetchPriority="high"
            />
            <figcaption>{i ? "Dopo" : "Prima"}</figcaption>
          </figure>
        ))}
      </a>
      <div className="spotInfo">
        <a
          onClick={open}
          onPointerDown={() => (swiped.current = false)}
          href="#casi"
          onFocus={() => setAuto(false)}
        >
          <small>
            Casi trattati <ArrowUpRight size={14} />
          </small>
          <b aria-live={auto ? "off" : "polite"}>
            {titles[item.slug] ?? item.title}
          </b>
        </a>
        <div className="spotActions">
          <button aria-label="Prima e dopo precedente" onClick={() => move(-1)}>
            <ChevronLeft />
          </button>
          <button
            aria-label={auto ? "Pausa anteprima" : "Avvia anteprima"}
            onClick={() => setAuto(!auto)}
          >
            {auto ? <Pause /> : <Play />}
          </button>
          <button aria-label="Prima e dopo successivo" onClick={() => move(1)}>
            <ChevronRight />
          </button>
        </div>
      </div>
      <small className="spotNote">
        Esempi individuali. I risultati possono variare.
      </small>
    </div>
  );
}
