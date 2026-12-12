"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronsLeftRight,
  Pause,
  Play,
} from "lucide-react";
import type { Slide } from "@/lib/gallery";
const filters = [
  ["", "Tutti"],
  ["crowding", "Affollamento dentale"],
  ["class-ii", "Seconda classe"],
  ["class-iii", "Terza classe"],
  ["deep-bite", "Morso profondo"],
  ["open-bite", "Morso aperto"],
  ["growth", "Pazienti in crescita"],
];
const number = (n: number) => String(n).padStart(2, "0");

export default function Cases({
  items,
  full = false,
}: {
  items: Slide[];
  full?: boolean;
}) {
  const [filter, setFilter] = useState(""),
    [index, setIndex] = useState(0),
    [split, setSplit] = useState(50);
  const [auto, setAuto] = useState(false),
    [visible, setVisible] = useState(false),
    [hover, setHover] = useState(false);
  const area = useRef<HTMLDivElement>(null);
  const touch = useRef<number | null>(null);
  const results = filter ? items.filter((s) => s.tags.includes(filter)) : items;
  const count = results.length,
    item = results[index];
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setAuto(!mq.matches);
    change();
    mq.addEventListener("change", change);
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.38 },
    );
    observer.observe(area.current!);
    return () => {
      observer.disconnect();
      mq.removeEventListener("change", change);
    };
  }, []);
  useEffect(() => {
    if (!auto || !visible || hover || count < 2) return;
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % count);
      setSplit(50);
    }, 7500);
    return () => clearInterval(id);
  }, [auto, visible, hover, count]);
  useEffect(() => {
    function select(e: Event) {
      const index = items.findIndex(
        (item) => item.slug === (e as CustomEvent<string>).detail,
      );
      if (index < 0) return;
      setAuto(false);
      setFilter("");
      setIndex(index);
      setSplit(50);
    }
    window.addEventListener("show-case", select);
    return () => window.removeEventListener("show-case", select);
  }, [items]);
  function next(delta: number) {
    setAuto(false);
    setIndex((i) => (i + delta + count) % count);
    setSplit(50);
  }
  return (
    <section
      className="wrap section cases"

      aria-label="Casi trattati"
      onFocusCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setAuto(false);
      }}
    >
      {!full && <p className="kicker">Casi trattati</p>}
      {!full && (
        <div className="row">
          <h2>
            Esempi <em>clinici.</em>
          </h2>
          <Link
            prefetch={false}
            className="textLink"
            href="/it/pazienti/casi-clinici"
          >
            Esplora tutti i casi trattati <ArrowUpRight />
          </Link>
        </div>
      )}
      <div className="filters" aria-label="Filtra per tipologia" role="group">
        {filters.map(([id, label]) => (
          <button
            key={id}
            aria-pressed={id === filter}
            onClick={() => {
              setFilter(id);
              setIndex(0);
              setAuto(false);
              setSplit(50);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="gallery" ref={area}>
        <div
          className="comparison"
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          onTouchStart={(e) => {
            touch.current = (e.target as Element).closest("input")
              ? null
              : e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touch.current === null) return;
            const dist = touch.current - e.changedTouches[0].clientX;
            if (Math.abs(dist) > 48) next(Math.sign(dist));
            touch.current = null;
          }}
        >
          <div className="photos" key={item.slug}>
            <img
              alt={item.title + ", dopo il trattamento"}
              loading="lazy"
              src={item.after}
            />
            <img
              alt={item.title + ", prima del trattamento"}
              loading="lazy"
              src={item.before}
              style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
            />
          </div>
          <span className="before" style={{ opacity: split < 25 ? 0 : 1 }}>
            Prima
          </span>
          <span className="after" style={{ opacity: split > 75 ? 0 : 1 }}>
            Dopo
          </span>
          <div className="barrier" style={{ left: split + "%" }}>
            <i>
              <ChevronsLeftRight />
            </i>
          </div>
          <input
            aria-label="Confronta prima e dopo"
            aria-valuetext={`Prima ${split}%, dopo ${100 - split}%`}
            type="range"
            min="0"
            max="100"
            value={split}
            onFocus={() => setAuto(false)}
            onChange={(e) => {
              setAuto(false);
              setSplit(+e.target.value);
            }}
          />
        </div>
        <div className="caption">
          <p className="kicker">
            Caso {number(index + 1)} / {number(count)}
          </p>
          <div
            key={item.slug}
            className="caseText"
            aria-live={auto ? "off" : "polite"}
          >
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </div>
          <div className="controls">
            <button
              className="round"
              disabled={count < 2}
              onClick={() => next(-1)}
              aria-label="Caso precedente"
            >
              <ArrowLeft />
            </button>
            <button
              className="round"
              disabled={count < 2}
              onClick={() => next(1)}
              aria-label="Caso successivo"
            >
              <ArrowRight />
            </button>
            {count > 1 && (
              <button
                className="round"
                onClick={() => setAuto(!auto)}
                aria-label={auto ? "Ferma slideshow" : "Avvia slideshow"}
              >
                {auto ? <Pause size={15} /> : <Play size={15} />}
              </button>
            )}
          </div>
          <p className="note">
            Trascina il cursore per confrontare le foto. I risultati si
            riferiscono al singolo caso.
          </p>
        </div>
      </div>
      {full && (
        <div className="caseStrip" aria-label="Seleziona un caso">
          {results.map((result, i) => (
            <button
              key={result.slug}
              aria-pressed={i === index}
              onClick={(event) => {
                setAuto(false);
                setIndex(i);
                setSplit(50);
                event.currentTarget.scrollIntoView({
                  block: "nearest",
                  inline: "nearest",
                });
              }}
            >
              <img loading="lazy" src={result.after} alt="" />
              <span>
                {number(i + 1)} · {result.title}
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
