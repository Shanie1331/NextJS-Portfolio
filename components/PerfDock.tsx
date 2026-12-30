import { useEffect, useRef, useState } from "react";
import { perf, PerfSnapshot } from "../lib/perf";
import { drawTrack } from "./PerfLab";

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const THREADS = [
  { key: "main", label: "Main" },
  { key: "render", label: "Render" },
] as const;

const onScreen = (r: DOMRect) => r.width > 0 && r.bottom > 0 && r.top < window.innerHeight;

/**
 * Moves `el` from where its counterpart was (`from`) to its own resting place.
 * Only transform and opacity are animated, so the flight runs on the compositor
 * and stays smooth even while the main thread is busy.
 */
function flyFrom(el: HTMLElement, from: DOMRect, delay: number) {
  el.getAnimations().forEach((a) => a.cancel());
  const to = el.getBoundingClientRect();
  if (!to.width || !to.height) return;
  el.animate(
    [
      {
        transformOrigin: "top left",
        transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`,
        opacity: 0.3,
      },
      { transformOrigin: "top left", transform: "none", opacity: 1 },
    ],
    { duration: 720, delay, easing: EASE, fill: "backwards" }
  );
}

const fadeOut = (el: HTMLElement) => {
  el.getAnimations().forEach((a) => a.cancel());
  el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: "ease-out" });
};

/**
 * The two thread monitors, pinned to the right edge of the page. When the Performance
 * section scrolls into the middle of the screen they fly into their slots there and
 * become the full panels; when it leaves, they fly back out.
 */
export default function PerfDock() {
  const [snap, setSnap] = useState<PerfSnapshot | null>(null);
  const minis = useRef<Record<string, HTMLAnchorElement | null>>({});
  const canvases = useRef<Record<string, HTMLCanvasElement | null>>({});

  useEffect(() => {
    perf.start();
    const root = document.documentElement;
    const slots = document.querySelector<HTMLElement>("[data-perf-slots]");
    const panel = (key: string) => document.querySelector<HTMLElement>(`[data-perf-slot="${key}"] > *`);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let docked = false;
    root.dataset.perf = "floating";

    const move = (next: boolean) => {
      if (next === docked) return;
      docked = next;
      // First: where each piece is now. Then flip the resting state and animate from the old place.
      const before = THREADS.map(({ key }) => ({
        key,
        mini: minis.current[key]?.getBoundingClientRect(),
        panel: panel(key)?.getBoundingClientRect(),
      }));
      root.dataset.perf = docked ? "docked" : "floating";
      if (still) return;
      before.forEach(({ key, mini, panel: panelRect }, i) => {
        const miniEl = minis.current[key];
        const panelEl = panel(key);
        if (!miniEl || !panelEl || !mini || !panelRect || !onScreen(panelRect)) return;
        if (docked) {
          flyFrom(panelEl, mini, i * 70);
          fadeOut(miniEl);
        } else {
          flyFrom(miniEl, panelRect, i * 70);
          fadeOut(panelEl);
        }
      });
    };

    // Docked while the slots overlap the middle band of the screen.
    const io = new IntersectionObserver(([entry]) => move(entry.isIntersecting), { rootMargin: "-28% 0px -28% 0px" });
    if (slots) io.observe(slots);

    let raf = 0;
    const draw = () => {
      if (!docked && !document.hidden) {
        const m = canvases.current.main;
        const r = canvases.current.render;
        if (m) drawTrack(m, perf.main.buf, perf.main.idx, perf.budget);
        if (r) drawTrack(r, perf.render.buf, perf.render.idx, perf.budget);
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    setSnap(perf.snapshot());
    const timer = window.setInterval(() => !docked && !document.hidden && setSnap(perf.snapshot()), 500);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      clearInterval(timer);
      delete root.dataset.perf;
    };
  }, []);

  const hz = snap?.refreshHz ?? 60;

  return (
    <div className="fixed bottom-3 right-3 z-30 flex gap-2 lg:flex-col min-[1400px]:bottom-auto min-[1400px]:top-1/2 min-[1400px]:-translate-y-1/2">
      {THREADS.map(({ key, label }) => {
        const s = snap?.[key];
        const paused = key === "render" && snap?.render.mode === "off";
        const fps = paused ? 0 : s?.fps ?? 0;
        const tone = !fps ? "text-dim" : fps < hz * 0.5 ? "text-red-400" : fps < hz * 0.9 ? "text-amber-300" : "text-glow-cyan";
        return (
          <a
            key={key}
            href="#performance"
            ref={(el) => (minis.current[key] = el)}
            className="perf-mini block w-[6.5rem] overflow-hidden rounded-xl border border-line bg-ink-800/85 backdrop-blur transition-colors hover:border-white/30 lg:w-44"
            aria-label={`${label} thread: ${fps ? `${fps} frames per second, ${s?.dropped ?? 0} dropped` : "paused"}. Open the performance monitor.`}
          >
            <div className="flex items-baseline justify-between px-2.5 pb-1.5 pt-2 lg:pb-0">
              <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-dim">{label}</span>
              <span className={`font-display text-base font-semibold leading-none tabular-nums ${tone}`}>
                {fps || "—"}
                <span className="ml-0.5 font-mono text-[9px] font-normal text-dim">fps</span>
              </span>
            </div>
            <canvas ref={(el) => (canvases.current[key] = el)} className="mt-1.5 hidden h-7 w-full lg:block" aria-hidden />
            <p className="hidden px-2.5 pb-2 pt-1.5 font-mono text-[9px] tabular-nums text-dim lg:block">
              {paused ? "paused off screen" : `${s?.dropped ?? 0} dropped · p95 ${s?.p95Ms ? s.p95Ms.toFixed(1) : "—"} ms`}
            </p>
          </a>
        );
      })}
    </div>
  );
}
