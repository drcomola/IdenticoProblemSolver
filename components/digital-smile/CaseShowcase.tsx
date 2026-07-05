"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * CaseSlideshow — a single compact before/after card that auto-rotates through
 * the real cases, mounted in the hero's top-left gap so the "wow" proof sits
 * next to the aligner animation, above the fold, the moment the page opens.
 *
 * Each case plays a before→after scan-line wipe (chip PRIMA → DOPO) once, then
 * holds; after a few seconds it advances to the next case (the card remounts,
 * so the wipe replays from the start). The wipe/scan/chip are pure CSS
 * keyframes (throttle-proof); only the case index is JS state.
 *
 * prefers-reduced-motion: no rotation, first case frozen on the AFTER photo.
 */

export type ShowcaseItem = {
  slug: string;
  href: string;
  title: string;
  before: string;
  after: string;
};

export type ShowcaseLabels = {
  badge: string;
  before: string;
  after: string;
  viewCase: string;
  bandTitle: string;
};

const HOLD_BEFORE = 1100; // ms holding on BEFORE
const WIPE = 1600; // ms wipe duration
const CASE_MS = 5600; // ms each case stays on screen
const EASE = "cubic-bezier(0.65, 0, 0.25, 1)";

const KEYFRAMES = `
@keyframes alnSlideIn { from { opacity: 0 } to { opacity: 1 } }
@keyframes alnSlideWipe { from { clip-path: inset(0 100% 0 0) } to { clip-path: inset(0 0% 0 0) } }
@keyframes alnSlideScan {
  0% { left: 0%; opacity: 0 }
  12% { opacity: 1 }
  88% { opacity: 1 }
  100% { left: 100%; opacity: 0 }
}
@keyframes alnSlideChipB { 0%, 52% { opacity: 1 } 62%, 100% { opacity: 0 } }
@keyframes alnSlideChipA { 0%, 52% { opacity: 0 } 62%, 100% { opacity: 1 } }
`;

export function CaseSlideshow({
  items,
  labels,
  reducedMotion,
  className,
}: {
  items: ShowcaseItem[];
  labels: ShowcaseLabels;
  reducedMotion: boolean;
  className?: string;
}) {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (reducedMotion || items.length < 2) return;
    const t = window.setInterval(
      () => setI((p) => (p + 1) % items.length),
      CASE_MS,
    );
    return () => clearInterval(t);
  }, [items.length, reducedMotion]);

  if (items.length === 0) return null;
  const item = items[i];

  const wipeAnim = reducedMotion
    ? undefined
    : `alnSlideWipe ${WIPE}ms ${EASE} ${HOLD_BEFORE}ms both`;
  const scanAnim = reducedMotion
    ? undefined
    : `alnSlideScan ${WIPE}ms ${EASE} ${HOLD_BEFORE}ms both`;
  const chipAnim = (name: string) =>
    reducedMotion ? undefined : `${name} ${WIPE}ms ease ${HOLD_BEFORE}ms both`;

  const chipBase =
    "absolute left-3 top-3 inline-block rounded-full border px-3 py-1 " +
    "text-[0.6rem] font-bold uppercase tracking-[0.22em] backdrop-blur-sm";

  return (
    <div
      className={`overflow-hidden rounded-2xl border border-white/12 bg-[#081319] shadow-[0_20px_60px_-30px_rgba(0,0,0,0.9)] ${className ?? ""}`}
    >
      <style>{KEYFRAMES}</style>

      {/* Header — "casi reali" badge + step dots */}
      <div className="flex items-center justify-between px-4 pt-3">
        <span className="inline-flex items-center gap-1.5 text-[0.58rem] font-semibold uppercase tracking-[0.22em] text-aqua">
          <span aria-hidden className="h-1.5 w-1.5 animate-pulse rounded-full bg-aqua" />
          {labels.badge}
        </span>
        <span aria-hidden className="flex items-center gap-1.5">
          {items.map((it, d) => (
            <span
              key={it.slug}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                d === i ? "w-4 bg-aqua" : "w-1.5 bg-white/25"
              }`}
            />
          ))}
        </span>
      </div>

      {/* Before / after image (key remount replays the wipe per case) */}
      <div
        key={item.slug}
        className="relative mx-3 mt-2.5 overflow-hidden rounded-xl"
        style={{ aspectRatio: "3 / 2", animation: reducedMotion ? undefined : "alnSlideIn 450ms ease both" }}
      >
        <Image
          src={item.before}
          alt={`${item.title} — ${labels.before}`}
          fill
          sizes="(min-width: 1280px) 420px, (min-width: 1024px) 33vw, (min-width: 640px) 90vw, 100vw"
          className="object-cover"
          priority
        />
        <div
          className="absolute inset-0"
          style={{
            clipPath: reducedMotion ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)",
            animation: wipeAnim,
          }}
        >
          <Image
            src={item.after}
            alt={`${item.title} — ${labels.after}`}
            fill
            sizes="(min-width: 1280px) 420px, (min-width: 1024px) 33vw, (min-width: 640px) 90vw, 100vw"
            className="object-cover"
          />
        </div>

        {/* Scan line riding the wipe edge */}
        {!reducedMotion && (
          <div
            aria-hidden
            className="absolute inset-y-0 w-[2.5px]"
            style={{
              left: "0%",
              opacity: 0,
              background:
                "linear-gradient(180deg, transparent 4%, #9af0f4 32%, #d6fbfe 50%, #9af0f4 68%, transparent 96%)",
              boxShadow: "0 0 20px 4px rgba(122,231,241,0.5)",
              animation: scanAnim,
            }}
          />
        )}

        {/* PRIMA / DOPO chips */}
        <span
          className={`${chipBase} border-white/30 bg-[#03090d]/75 text-white/85`}
          style={{ opacity: reducedMotion ? 0 : 1, animation: chipAnim("alnSlideChipB") }}
        >
          {labels.before}
        </span>
        <span
          className={`${chipBase} border-aqua bg-aqua/90 text-night shadow-[0_0_22px_rgba(79,179,191,0.7)]`}
          style={{ opacity: reducedMotion ? 1 : 0, animation: chipAnim("alnSlideChipA") }}
        >
          {labels.after}
        </span>
      </div>

      {/* Caption — case title + CTA */}
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <p className="min-w-0 truncate text-[0.82rem] font-semibold text-white">
          {item.title}
        </p>
        <Link
          href={item.href}
          className="shrink-0 rounded-full border border-aqua/55 px-3 py-1.5 text-[0.72rem] font-semibold text-aqua transition-all duration-300 hover:bg-aqua hover:text-night"
        >
          {labels.viewCase} <span aria-hidden>→</span>
        </Link>
      </div>
    </div>
  );
}
