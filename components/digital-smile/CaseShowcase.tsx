"use client";

import Image from "next/image";
import Link from "next/link";

/**
 * CaseShowcaseBand — "Trasformazioni reali" strip mounted right below the hero.
 *
 * Three real severe-crowding cases shown as compact cards (smaller photos =
 * sharper rendering than a full-panel blow-up). Each card loops its own
 * before→after transition: a luminous scan line wipes the crooked smile into
 * the aligned result (chip PRIMA → DOPO), holds, then wipes back. Cards start
 * staggered so the band feels alive without being chaotic.
 *
 * The whole loop is pure CSS keyframes — zero JS timers, zero state. That makes
 * it immune to background-tab timer throttling, cheap to run, and SSR-perfect.
 * prefers-reduced-motion (handled in CSS) freezes every card on the AFTER
 * photo with the "Dopo" chip.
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

// Loop timeline (ms) → converted to keyframe percentages below.
const HOLD_BEFORE = 1700;
const WIPE = 1800;
const HOLD_AFTER = 3600;
const RESET = 900;
const CYCLE = HOLD_BEFORE + WIPE + HOLD_AFTER + RESET; // 8000
const STAGGER = 2700; // delay between cards

const pct = (ms: number) => ((ms / CYCLE) * 100).toFixed(2);
const T1 = pct(HOLD_BEFORE); // wipe starts
const T2 = pct(HOLD_BEFORE + WIPE); // wipe done → AFTER hold
const T3 = pct(HOLD_BEFORE + WIPE + HOLD_AFTER); // reverse wipe starts
const CHIP_ON = pct(HOLD_BEFORE + WIPE * 0.55); // chip flips mid-wipe

const KEYFRAMES = `
@keyframes alnCaseWipe {
  0%, ${T1}% { clip-path: inset(0 100% 0 0); }
  ${T2}%, ${T3}% { clip-path: inset(0 0% 0 0); }
  100% { clip-path: inset(0 100% 0 0); }
}
@keyframes alnCaseScan {
  0%, ${T1}% { left: 0%; opacity: 0; }
  ${pct(HOLD_BEFORE + WIPE * 0.12)}% { opacity: 1; }
  ${pct(HOLD_BEFORE + WIPE * 0.88)}% { opacity: 1; }
  ${T2}%, 100% { left: 100%; opacity: 0; }
}
@keyframes alnChipBefore {
  0%, ${CHIP_ON}% { opacity: 1; }
  ${pct(HOLD_BEFORE + WIPE * 0.62)}%, ${T3}% { opacity: 0; }
  ${pct(HOLD_BEFORE + WIPE + HOLD_AFTER + RESET * 0.5)}%, 100% { opacity: 1; }
}
@keyframes alnChipAfter {
  0%, ${CHIP_ON}% { opacity: 0; }
  ${pct(HOLD_BEFORE + WIPE * 0.62)}%, ${T3}% { opacity: 1; }
  ${pct(HOLD_BEFORE + WIPE + HOLD_AFTER + RESET * 0.5)}%, 100% { opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .aln-case-wipe { animation: none !important; clip-path: inset(0 0% 0 0) !important; }
  .aln-case-scan { animation: none !important; opacity: 0 !important; }
  .aln-chip-before { animation: none !important; opacity: 0 !important; }
  .aln-chip-after { animation: none !important; opacity: 1 !important; }
}
`;

export function CaseShowcaseBand({
  items,
  labels,
}: {
  items: ShowcaseItem[];
  labels: ShowcaseLabels;
}) {
  if (items.length === 0) return null;
  return (
    <section className="relative overflow-hidden bg-[#040c11] text-canvas">
      <style>{KEYFRAMES}</style>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-aqua/40 to-transparent" />
      <div className="bg-technical-grid pointer-events-none absolute inset-0 opacity-25" />

      <div className="relative mx-auto w-full max-w-content px-6 py-14 sm:px-8 sm:py-16 lg:px-12">
        <p className="inline-flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-[0.28em] text-aqua">
          <span aria-hidden className="h-1.5 w-1.5 animate-pulse rounded-full bg-aqua" />
          {labels.badge}
        </p>
        <h2 className="mt-3 text-balance text-2xl font-semibold text-white sm:text-3xl">
          {labels.bandTitle}
        </h2>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, i) => (
            <CaseTransitionCard
              key={item.slug}
              item={item}
              labels={labels}
              delayMs={i * STAGGER}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Single looping before→after card (pure CSS animation) ───────────────────
function CaseTransitionCard({
  item,
  labels,
  delayMs,
}: {
  item: ShowcaseItem;
  labels: ShowcaseLabels;
  delayMs: number;
}) {
  const anim = (name: string, ease = "cubic-bezier(0.65, 0, 0.25, 1)") =>
    `${name} ${CYCLE}ms ${ease} ${delayMs}ms infinite`;
  const chipBase =
    "absolute left-3 top-3 inline-block rounded-full border px-3 py-1 " +
    "text-[0.62rem] font-bold uppercase tracking-[0.22em] backdrop-blur-sm";

  return (
    <article className="group overflow-hidden rounded-2xl border border-white/12 bg-[#081319] transition-colors hover:border-aqua/45">
      <div className="relative overflow-hidden" style={{ aspectRatio: "3 / 2" }}>
        {/* BEFORE — base layer */}
        <Image
          src={item.before}
          alt={`${item.title} — ${labels.before}`}
          fill
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover"
        />

        {/* AFTER — wiped in/out by the looping clip-path keyframes */}
        <div
          className="aln-case-wipe absolute inset-0"
          style={{ clipPath: "inset(0 100% 0 0)", animation: anim("alnCaseWipe") }}
        >
          <Image
            src={item.after}
            alt={`${item.title} — ${labels.after}`}
            fill
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        </div>

        {/* Scan line riding the wipe edge (forward pass only) */}
        <div
          aria-hidden
          className="aln-case-scan absolute inset-y-0 w-[2.5px]"
          style={{
            left: "0%",
            opacity: 0,
            background:
              "linear-gradient(180deg, transparent 4%, #9af0f4 32%, #d6fbfe 50%, #9af0f4 68%, transparent 96%)",
            boxShadow: "0 0 20px 4px rgba(122,231,241,0.5)",
            animation: anim("alnCaseScan"),
          }}
        />

        {/* PRIMA / DOPO chips — stacked, crossfaded by the loop */}
        <span
          className={`aln-chip-before ${chipBase} border-white/30 bg-[#03090d]/75 text-white/85`}
          style={{ opacity: 1, animation: anim("alnChipBefore", "ease") }}
        >
          {labels.before}
        </span>
        <span
          className={`aln-chip-after ${chipBase} border-aqua bg-aqua/90 text-night shadow-[0_0_22px_rgba(79,179,191,0.7)]`}
          style={{ opacity: 0, animation: anim("alnChipAfter", "ease") }}
        >
          {labels.after}
        </span>
      </div>

      {/* Caption bar — outside the photo, always legible */}
      <div className="flex items-center justify-between gap-3 px-4 py-3.5">
        <h3 className="min-w-0 text-sm font-semibold leading-snug text-white">
          {item.title}
        </h3>
        <Link
          href={item.href}
          className="shrink-0 rounded-full border border-aqua/55 px-3.5 py-1.5 text-xs font-semibold text-aqua transition-all duration-300 hover:bg-aqua hover:text-night"
        >
          {labels.viewCase} <span aria-hidden>→</span>
        </Link>
      </div>
    </article>
  );
}
