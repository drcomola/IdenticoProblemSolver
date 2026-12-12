"use client";
import { useEffect, useRef, useState } from "react";
import {
  House,
  UserRound,
  Images,
  ScanLine,
  MapPin,
  ArrowDown,
  ArrowUp,
  Pause,
  Play,
  MoveHorizontal,
  RotateCcw,
} from "lucide-react";
const chapters = [
  ["inizio", "Inizio", ""],
  ["profilo", "Chi sono", "Il punto di partenza"],
  ["casi", "Casi trattati", "La mascherina si adatta ai denti"],
  ["trattamenti", "Trattamenti", "I primi spostamenti"],
  ["sedi", "Dove ricevo", "Esempio di allineamento"],
];
const icons = [House, UserRound, Images, ScanLine, MapPin];
// Keep the full set of eight key poses while shortening the visible route.
const poses = [0, 1, 2, 4, 7];
const last = chapters.length - 1;
const anchors = [6, 10, 7, 4, 1];
const shortcuts = [1, 3, 2, 4];
const legends = [
  [0.15, 0.19],
  [0.775, 0.81],
  [0.27, 0.91],
  [0.75, 0.095],
];
const smallLegends = [
  [0.195, 0.085],
  [0.785, 0.92],
  [0.215, 0.94],
  [0.642, 0.085],
];
// Normalised anchors captured with the non-WebGL frames, in a 810 × 548 viewport.
const defaultPins = [
  [0.10066, 0.54422],
  [0.70819, 0.52756],
  [0.2535, 0.72427],
  [0.88411, 0.28989],
];
const stills = [
  [0.5, 0.5],
  [0.2727, 0.63416],
  [0.485, 0.40794],
  [0.64366, 0.35038],
  [0.49744, 0.4728],
  [0.31149, 0.59346],
  [0.88463, 0.67699],
  [0.32324, 0.42087],
];
const clamp = (x: number, min = 0, max = 1) => Math.min(max, Math.max(min, x));
export default function Story({ children }: { children: React.ReactNode }) {
  const frame = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(0),
    [ready, setReady] = useState(false),
    [paused, setPaused] = useState(false);
  const controls = useRef({
    paused: false,
    spin: 0,
    tilt: 0,
    refresh: () => {},
  });
  useEffect(() => {
    const root = frame.current!,
      screen = canvas.current!,
      ui = controls.current;
    const layers = Array.from(
      document.querySelectorAll<HTMLElement>(".chapter"),
    );
    const nodes = Array.from(root.querySelectorAll<HTMLAnchorElement>(".pin"));
    const path = root.querySelector<SVGPathElement>(".thread path")!;
    const dot = root.querySelector<SVGCircleElement>(".thread circle")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = matchMedia("(max-width: 860px)");
    const live = document.documentElement;
    let stage: ReturnType<typeof import("./scene").mount> | undefined;
    let dead = false,
      raf = 0,
      current = -1,
      drag = -1,
      from = 0,
      fromY = 0,
      yaw = 0,
      tilt = 0,
      hover = 0,
      look = 0;
    let clock = 0,
      prev = 0,
      measure = true,
      progress = 0,
      lastPosition = -1;
    let starts: number[] = [],
      heights: number[] = [];
    const resize = new ResizeObserver(() => {
      measure = true;
      request();
    });
    layers.forEach((l) => resize.observe(l));
    resize.observe(screen);
    function request() {
      if (!dead && !raf && !document.hidden) raf = requestAnimationFrame(draw);
    }
    function draw(now: number) {
      raf = 0;
      if (
        stage &&
        prev > 0 &&
        now > prev &&
        !measure &&
        now - prev < 31 &&
        lastPosition === scrollY &&
        drag === -1 &&
        !ui.paused &&
        !reduced.matches &&
        Math.abs(yaw - hover - ui.spin) + Math.abs(tilt - look - ui.tilt) <
          0.001
      ) {
        request();
        return;
      }
      lastPosition = scrollY;
      const dt = Math.max(0, Math.min(0.08, (now - prev) / 1000));
      prev = now;
      const compact = mobile.matches,
        h = root.offsetHeight;
      if (measure) {
        starts = layers.map((l) => l.offsetTop);
        heights = layers.map((l) => l.offsetHeight);
        measure = false;
      }
      let next = 0;
      for (let i = 1; i < layers.length; i++)
        if (scrollY >= starts[i] - h * 0.51) next = i;
      let n = 0;
      while (n < last && starts[n + 1] <= scrollY + 1) n++;
      progress =
        Math.max(n, 0) +
        (n >= 0 && n < last ? clamp((scrollY - starts[n + 1] + h) / h) : 0);
      if (reduced.matches) progress = next;
      const changed = current !== next;
      if (changed) {
        if (current >= 0)
          (layers[current].firstElementChild as HTMLElement)
            .getAnimations()
            .forEach((a) => a.cancel());
        current = next;
        setActive(next);
        layers.forEach((l, i) => l.toggleAttribute("data-open", i === next));
        root.dataset.step = String(next);
        if (drag === -1) ui.spin = ui.tilt = 0;
      }
      const animate =
        !ui.paused &&
        !reduced.matches &&
        !document.querySelector("dialog[open]");
      if (animate && drag === -1) clock += dt;
      const targetYaw = ui.spin + (animate ? hover : 0),
        targetTilt = ui.tilt + (animate ? look : 0);
      const damp = reduced.matches
        ? 1
        : 1 - Math.exp(-dt * (drag === -1 ? 7 : 22));
      yaw += damp * (targetYaw - yaw);
      tilt += damp * (targetTilt - tilt);
      const fromPose = Math.floor(progress);
      const pose =
        poses[fromPose] +
        (progress - fromPose) *
          ((poses[fromPose + 1] ?? poses[last]) - poses[fromPose]);
      const points = stage?.paint(pose, yaw, tilt, clock);
      const rect = screen.getBoundingClientRect();
      const project = (id: number) => {
        const j = (current === 0 ? anchors[id] : [6, 10, 7, 8, 7][id]) * 2;
        if (points?.length)
          return [rect.left + points[j], rect.top + points[j + 1]];
        const [u, v] =
          current === 0
            ? (defaultPins[shortcuts.indexOf(id)] ?? stills[0])
            : stills[poses[id]];
        const fit = Math.min(rect.width / 810, rect.height / 548);
        return [
          rect.left + rect.width / 2 + (u - 0.5) * 810 * fit,
          rect.top + rect.height / 2 + (v - 0.5) * 548 * fit,
        ];
      };
      const [x, y] = project(current);
      if (!current)
        nodes.forEach((node, i) => {
          const [px, py] = project(shortcuts[i]);
          node.style.transform =
            "translate3d(" + px + "px," + py + "px,0) translate(-50%,-50%)";
          const [lx, ly] = (compact ? smallLegends : legends)[i];
          const dx = Math.round(rect.left + lx * rect.width) - px,
            dy = Math.round(rect.top + ly * rect.height) - py;
          const length = Math.hypot(dx, dy);
          node.style.setProperty("--dx", dx + "px");
          node.style.setProperty("--dy", dy + "px");
          node.style.setProperty("--length", Math.max(0, length - 17) + "px");
          node.style.setProperty("--bearing", Math.atan2(dy, dx) + "rad");
        });
      const panel = layers[current].firstElementChild as HTMLElement;
      const off = starts[current] - scrollY;
      const shift = clamp(off, Math.min(0, h - heights[current]), 0);
      // Keep the content still during the transition. Tall chapters retain
      // their native scroll range, including open accordions and zoomed text.
      const dy = -off + shift;
      if (!compact) {
        layers[current].style.setProperty("--topcut", 90 - off + "px");
        layers[current].style.setProperty(
          "--botcut",
          heights[current] + off - h + 81 + "px",
        );
      } else {
        const cut = rect.bottom + (current === 0 || h <= 630 ? 5 : 53);
        layers[current].style.setProperty("--topcut", cut - off + "px");
        layers[current].style.setProperty(
          "--botcut",
          heights[current] + off - h + 64 + "px",
        );
      }
      panel.style.setProperty("--dy", dy + "px");
      const departing = clamp((Math.abs(progress - current) - 0.17) / 0.35);
      panel.style.setProperty(
        "--scale",
        String(1 - 0.21 * departing * departing),
      );
      const left = panel.offsetLeft,
        top = panel.offsetTop + shift;
      panel.style.transformOrigin = x - left + "px " + (y - top) + "px";
      if (changed && !reduced.matches && next > 0) {
        path.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
          duration: 500,
          easing: "ease-out",
        });
        dot.animate(
          [
            { r: "15px", opacity: 0.15 },
            { r: "5px", opacity: 1 },
          ],
          { duration: 650, easing: "ease-out" },
        );
        panel.getAnimations().forEach((a) => a.cancel());
        panel.animate(
          [
            {
              transform: "translateY(var(--dy)) scale(.055)",
              opacity: 0,
              filter: "blur(9px)",
            },
            {
              transform: "translateY(var(--dy)) scale(.98)",
              opacity: 0.96,
              filter: "blur(0px)",
              offset: 0.82,
            },
            {
              transform: "translateY(var(--dy)) scale(var(--scale))",
              opacity: 1,
              filter: "blur(0px)",
            },
          ],
          { duration: 680, easing: "cubic-bezier(.16,.76,.25,1)" },
        );
      }
      if (next > 0) {
        const endX = compact ? innerWidth * 0.5 : left + panel.offsetWidth;
        const endY = compact
          ? rect.bottom + 8
          : clamp(top + panel.offsetHeight * 0.47, h * 0.28, h * 0.68);
        const mid = (endX + x) / 2;
        path.setAttribute(
          "d",
          compact
            ? `M${x},${y} Q${x},${endY} ${endX},${endY}`
            : `M${x},${y} C${mid},${y} ${mid},${endY} ${endX},${endY}`,
        );
        dot.setAttribute("cx", String(x));
        dot.setAttribute("cy", String(y));
      }

      if (
        stage &&
        (animate ||
          Math.abs(yaw - targetYaw) + Math.abs(tilt - targetTilt) > 0.0005)
      )
        request();
    }
    function onMove(e: PointerEvent) {
      if (e.pointerId === drag) {
        ui.spin = clamp(from + e.clientX * 0.007, -1.35, 1.35);
        ui.tilt = clamp(fromY + e.clientY * 0.004, -0.33, 0.33);
      } else if (e.pointerType === "mouse") {
        hover = (e.clientX / innerWidth - 0.5) * 0.23;
        look = (e.clientY / innerHeight - 0.5) * 0.11;
      }
      request();
    }
    function down(e: PointerEvent) {
      if (e.button !== 0) return;
      drag = e.pointerId;
      screen.setPointerCapture(drag);
      from = ui.spin - e.clientX * 0.007;
      fromY = ui.tilt - e.clientY * 0.004;
      screen.classList.add("held");
    }
    function up() {
      drag = -1;
      screen.classList.remove("held");
      request();
    }
    function onFocus(e: FocusEvent) {
      const el = e.target as HTMLElement;
      const layer = el.closest<HTMLElement>(".chapter");
      if (!layer || el.closest("dialog") || !el.matches(":focus-visible"))
        return;
      if (!layer.hasAttribute("data-open"))
        layer.scrollIntoView({ behavior: "instant" });
      requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        const top = mobile.matches
          ? screen.getBoundingClientRect().bottom + 54
          : 94;
        const bottom = innerHeight - (mobile.matches ? 68 : 86);
        const adjustment =
          rect.top < top
            ? rect.top - top
            : rect.bottom > bottom
              ? rect.bottom - bottom
              : 0;
        if (adjustment) scrollBy({ top: adjustment, behavior: "instant" });
      });
    }
    const lost = () => {
      setReady(false);
      stage?.dispose();
      stage = undefined;
      request();
    };
    async function load() {
      if (!window.WebGL2RenderingContext) return;
      try {
        const { mount } = await import("./scene");
        if (
          dead ||
          !screen.getContext("webgl2", {
            alpha: true,
            antialias: true,
            powerPreference: "low-power",
          })
        )
          return;
        stage = mount(screen);
        cancelAnimationFrame(raf);
        draw(performance.now());
        setReady(true);
      } catch (err) {
        console.warn("Anteprima WebGL non disponibile", err);
        lost();
      }
    }
    ui.refresh = request;
    live.classList.add("immersive");
    screen.addEventListener("pointerdown", down);
    screen.addEventListener("lostpointercapture", up);
    screen.addEventListener("webglcontextlost", lost);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    document.addEventListener("visibilitychange", request);
    document.addEventListener("close", request, true);
    document.addEventListener("focusin", onFocus);
    reduced.addEventListener("change", request);
    draw(performance.now());
    void load();
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      resize.disconnect();
      stage?.dispose();
      live.classList.remove("immersive");
      screen.removeEventListener("pointerdown", down);
      screen.removeEventListener("lostpointercapture", up);
      screen.removeEventListener("webglcontextlost", lost);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      document.removeEventListener("visibilitychange", request);
      document.removeEventListener("close", request, true);
      document.removeEventListener("focusin", onFocus);
      reduced.removeEventListener("change", request);
    };
  }, []);
  return (
    <div ref={frame} className={"experience night" + (paused ? " paused" : "")}>
      {children}
      <div className="viewport">
        {!ready && (
          <img
            src={`/images/step-${poses[active]}.webp`}
            fetchPriority="high"
            alt=""
          />
        )}
        <canvas
          ref={canvas}
          style={{ opacity: ready ? 1 : 0 }}
          aria-label="Simulazione della mascherina che si avvicina ai denti e del progressivo allineamento. Usa le frecce per ruotare e Home per ripristinare."
          tabIndex={ready ? 0 : -1}
          onKeyDown={(e) => {
            if (["ArrowLeft", "ArrowRight", "Home"].includes(e.key)) {
              e.preventDefault();
              const ui = controls.current;
              ui.spin =
                e.key === "Home"
                  ? 0
                  : clamp(
                      ui.spin + (e.key === "ArrowLeft" ? -0.16 : 0.16),
                      -1.35,
                      1.35,
                    );
              ui.refresh();
            }
          }}
        />
      </div>
      {active === 0 && ready && (
        <span className="gesture">
          <MoveHorizontal size={19} />
          Trascina per ruotare
        </span>
      )}
      <svg className="thread" aria-hidden="true">
        <path pathLength="1" strokeDasharray="1" />
        <circle r="5" />
      </svg>
      <nav
        className="pins"
        aria-label="Accessi rapidi sulla mascherina"
        hidden={active !== 0}
      >
        {shortcuts.map((i) => {
          const Icon = icons[i];
          return (
            <a
              href={"#" + chapters[i][0]}
              key={i}
              className="pin"
              aria-label={chapters[i][1]}
            >
              <i />
              <span>
                <Icon size={17} aria-hidden="true" />
                {chapters[i][1]}
              </span>
            </a>
          );
        })}
      </nav>
      {active !== 0 && (
        <div className="explain" key={active}>
          <p>{chapters[active][2]}</p>
          <small>
            Simulazione illustrativa. I risultati clinici variano da persona a
            persona.
          </small>
        </div>
      )}
      <div className="rail">
        <a
          href={"#" + chapters[active === last ? 0 : active + 1][0]}
          className="scroll"
        >
          <span>
            {active === last ? <ArrowUp size={17} /> : <ArrowDown size={17} />}
          </span>
          {active === 0
            ? "Scorri per scoprire"
            : active === last
              ? "Torna in alto"
              : chapters[active + 1][1]}
        </a>
        <nav className="steps" aria-label="Sezioni della home">
          {chapters.map(([id, label], i) => {
            const Icon = icons[i];
            return (
              <a
                key={id}
                href={"#" + id}
                aria-label={label}
                aria-current={active === i ? "step" : undefined}
              >
                <Icon size={16} aria-hidden="true" />
                <span>{label}</span>
              </a>
            );
          })}
        </nav>
        <div className="motionButtons">
          {ready && (
            <button
              className="round"
              aria-label="Ripristina rotazione"
              onClick={() => {
                const ui = controls.current;
                ui.spin = ui.tilt = 0;
                ui.refresh();
              }}
            >
              <RotateCcw size={15} />
            </button>
          )}
          <button
            type="button"
            className="pause"
            aria-label={paused ? "Riprendi animazione" : "Ferma animazione"}
            onClick={() => {
              controls.current.paused = !paused;
              controls.current.refresh();
              setPaused(!paused);
            }}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
        </div>
      </div>
    </div>
  );
}
