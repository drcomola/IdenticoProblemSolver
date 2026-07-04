"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AlignerSequence } from "./AlignerSequence";

/**
 * HeroScenes — the hero visual "mix":
 *   scene 0        → AlignerSequence (digital aligner animation, one cycle)
 *   scenes 1..N    → real before/after case transitions (max 3), where a
 *                    luminous scan line wipes the crooked smile into the
 *                    aligned result (PRIMA → DOPO).
 *
 * Attention design: real severe-crowding cases are the strongest proof a
 * patient can see. The wipe reuses the site's "scanner" language so the mix
 * feels like one continuous digital interface, not a slideshow.
 *
 * - All scenes stay mounted (crossfade via opacity) so images preload and the
 *   loop never flashes.
 * - Hover pauses the rotation so the case can be read/clicked.
 * - prefers-reduced-motion: no auto-rotation, static aligner scene only.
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
};

const ALIGNER_MS = 9600; // one full AlignerSequence cycle + fade
const CASE_MS = 6400; // per-case scene duration
const WIPE_START_MS = 1500; // hold on BEFORE first
const WIPE_MS = 1900; // scan-wipe duration

export function HeroScenes({
  items,
  labels,
  reducedMotion,
}: {
  items: ShowcaseItem[];
  labels: ShowcaseLabels;
  reducedMotion: boolean;
}) {
  const scenes = 1 + items.length;
  const [phase, setPhase] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (reducedMotion || paused || scenes <= 1) return;
    const t = setTimeout(
      () => setPhase((p) => (p + 1) % scenes),
      phase === 0 ? ALIGNER_MS : CASE_MS,
    );
    return () => clearTimeout(t);
  }, [phase, paused, reducedMotion, scenes]);

  return (
    <div
      className="relative w-full"
      style={{ aspectRatio: "680 / 460" }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Scene 0 — aligner animation (always mounted, non-interactive) */}
      <motion.div
        className="pointer-events-none absolute inset-0"
        initial={false}
        animate={{ opacity: phase === 0 ? 1 : 0 }}
        transition={{ duration: 0.7, ease: "easeInOut" }}
      >
        <AlignerSequence reducedMotion={reducedMotion} />
      </motion.div>

      {/* Scenes 1..N — real before/after cases */}
      {!reducedMotion &&
        items.map((item, i) => (
          <CaseScene
            key={item.slug}
            item={item}
            labels={labels}
            active={phase === i + 1}
            index={i}
            total={items.length}
          />
        ))}
    </div>
  );
}

// ─── Single before→after case scene ───────────────────────────────────────────
function CaseScene({
  item,
  labels,
  active,
  index,
  total,
}: {
  item: ShowcaseItem;
  labels: ShowcaseLabels;
  active: boolean;
  index: number;
  total: number;
}) {
  // "before" | "after" drives the status chip; flips mid-wipe.
  const [stage, setStage] = useState<"before" | "after">("before");

  useEffect(() => {
    if (!active) {
      setStage("before");
      return;
    }
    const t = setTimeout(() => setStage("after"), WIPE_START_MS + WIPE_MS * 0.55);
    return () => clearTimeout(t);
  }, [active]);

  const wipeTransition = {
    delay: WIPE_START_MS / 1000,
    duration: WIPE_MS / 1000,
    ease: [0.65, 0, 0.25, 1] as const,
  };

  return (
    <motion.div
      className="absolute inset-0"
      initial={false}
      animate={{ opacity: active ? 1 : 0 }}
      transition={{ duration: 0.7, ease: "easeInOut" }}
      style={{ pointerEvents: active ? "auto" : "none" }}
      aria-hidden={!active}
    >
      {/* Framed like the AlignerSequence panel (same inset + radius) */}
      <div
        className="absolute overflow-hidden rounded-[18px] border"
        style={{
          inset: "1.6% 1.2%",
          borderColor: "rgba(79,179,191,0.22)",
          background: "#081319",
        }}
      >
        {/* BEFORE — base layer */}
        <Image
          src={item.before}
          alt={`${item.title} — ${labels.before}`}
          fill
          sizes="(min-width: 1024px) 820px, 100vw"
          className="scale-[1.04] object-cover"
          loading="eager"
        />

        {/* AFTER — revealed by the scan wipe */}
        <motion.div
          className="absolute inset-0"
          initial={false}
          animate={
            active
              ? { clipPath: ["inset(0 100% 0 0)", "inset(0 0% 0 0)"] }
              : { clipPath: "inset(0 100% 0 0)" }
          }
          transition={active ? wipeTransition : { duration: 0 }}
        >
          <Image
            src={item.after}
            alt={`${item.title} — ${labels.after}`}
            fill
            sizes="(min-width: 1024px) 820px, 100vw"
            className="scale-[1.04] object-cover"
            loading="eager"
          />
        </motion.div>

        {/* Scan line sweeping with the wipe edge */}
        {active && (
          <motion.div
            className="absolute inset-y-0 w-[3px]"
            style={{
              background:
                "linear-gradient(180deg, transparent 4%, #9af0f4 30%, #d6fbfe 50%, #9af0f4 70%, transparent 96%)",
              boxShadow: "0 0 26px 5px rgba(122,231,241,0.55)",
            }}
            initial={{ left: "0%", opacity: 0 }}
            animate={{ left: ["0%", "100%"], opacity: [0, 1, 1, 0] }}
            transition={wipeTransition}
          />
        )}

        {/* Legibility vignette (stronger at bottom for the caption bar) */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(3,9,13,0.62) 0%, rgba(3,9,13,0.12) 26%, rgba(3,9,13,0.06) 55%, rgba(3,9,13,0.85) 100%)",
          }}
        />

        {/* Top-left — "real case" badge */}
        <div className="absolute left-[3.5%] top-[4%] flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-aqua/45 bg-[#03090d]/80 px-3 py-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-aqua backdrop-blur-sm">
            <span aria-hidden className="h-1.5 w-1.5 animate-pulse rounded-full bg-aqua" />
            {labels.badge}
          </span>
        </div>

        {/* Top-right — scene dots (which of the 3 cases) */}
        <div aria-hidden className="absolute right-[3.5%] top-[5%] flex items-center gap-1.5">
          {Array.from({ length: total }, (_, d) => (
            <span
              key={d}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                d === index ? "w-5 bg-aqua" : "w-1.5 bg-white/30"
              }`}
            />
          ))}
        </div>

        {/* PRIMA / DOPO status chip — flips as the scan passes */}
        <div className="pointer-events-none absolute left-1/2 top-[13%] -translate-x-1/2">
          <span
            className={[
              "inline-block rounded-full border px-4 py-1.5 text-[0.72rem] font-bold uppercase tracking-[0.24em]",
              "backdrop-blur-sm transition-all duration-500",
              stage === "after"
                ? "border-aqua bg-aqua/90 text-night shadow-[0_0_30px_rgba(79,179,191,0.75)]"
                : "border-white/30 bg-[#03090d]/75 text-white/85",
            ].join(" ")}
          >
            {stage === "after" ? labels.after : labels.before}
          </span>
        </div>

        {/* Bottom bar — case title + CTA */}
        <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 px-[16%] pb-[4.5%]">
          <p className="text-center text-sm font-semibold leading-tight text-white drop-shadow sm:text-base">
            {item.title}
          </p>
          <Link
            href={item.href}
            className="inline-flex items-center gap-1.5 rounded-full border border-aqua/60 bg-[#06141b]/80 px-4 py-1.5 text-xs font-semibold text-aqua backdrop-blur-sm transition-all duration-300 hover:bg-aqua hover:text-night"
          >
            {labels.viewCase} <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
