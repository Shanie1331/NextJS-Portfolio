import { useEffect, useRef, useState } from "react";
import { lab, underTheHood } from "../content";
import { HISTORY, perf, PerfSnapshot } from "../lib/perf";
import Reveal from "./Reveal";

const fmt = (n: number | undefined, digits = 0, unit = "") => (n === undefined || Number.isNaN(n) ? "—" : `${n.toFixed(digits)}${unit}`);

/** Frame-time bars for one thread. Bars over budget turn amber, badly over turn red. */
export function drawTrack(canvas: HTMLCanvasElement, buf: Float32Array, idx: number, budget: number) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (!w || !h) return;
  if (canvas.width !== w * dpr) {
    canvas.width = w * dpr;
    canvas.height = h * dpr;
  }
  const g = canvas.getContext("2d");
  if (!g) return;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, w, h);

  const max = budget * 4; // graph ceiling: four frame budgets
  const y = (ms: number) => h - Math.min(ms, max) / max * h;
  // budget line
  g.strokeStyle = "rgba(255,255,255,0.18)";
  g.setLineDash([3, 4]);
  g.beginPath();
  g.moveTo(0, y(budget));
  g.lineTo(w, y(budget));
  g.stroke();
  g.setLineDash([]);

  const bw = w / HISTORY;
  for (let i = 0; i < HISTORY; i++) {
    const v = buf[(idx + i) % HISTORY];
    if (!v) continue;
    g.fillStyle = v > budget * 2.5 ? "#f87171" : v > budget * 1.5 ? "#fbbf24" : "#5eead4";
    g.fillRect(i * bw, y(v), Math.max(1, bw - 0.6), h - y(v));
  }
}

function Metric({ label, value, tone }: { label: string; value: string; tone?: "good" | "warn" | "bad" }) {
  const color = tone === "bad" ? "text-red-400" : tone === "warn" ? "text-amber-300" : "text-white";
  return (
    <div className="bg-ink-800 px-4 py-3">
      <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-dim">{label}</dt>
      <dd className={`mt-1 font-display text-xl font-semibold tabular-nums ${color}`}>{value}</dd>
    </div>
  );
}

function ThreadPanel({
  title,
  note,
  stats,
  canvasRef,
  hz,
}: {
  title: string;
  note: string;
  stats: PerfSnapshot["main"];
  canvasRef: React.RefObject<HTMLCanvasElement>;
  hz: number;
}) {
  const fpsTone = stats.fps && stats.fps < hz * 0.5 ? "bad" : stats.fps && stats.fps < hz * 0.9 ? "warn" : "good";
  return (
    <div className="card overflow-hidden">
      <div className="flex items-start justify-between gap-4 px-5 pt-5">
        <div>
          <h3 className="font-display text-lg font-semibold text-white">{title}</h3>
          <p className="mt-1 text-sm text-slate-400">{note}</p>
        </div>
        <p className={`font-display text-4xl font-semibold tabular-nums ${fpsTone === "bad" ? "text-red-400" : fpsTone === "warn" ? "text-amber-300" : "text-glow-cyan"}`}>
          {stats.fps || "—"}
          <span className="ml-1 font-mono text-xs font-normal text-dim">fps</span>
        </p>
      </div>
      <canvas ref={canvasRef} className="mt-4 block h-24 w-full" aria-hidden />
      <dl className="grid grid-cols-2 gap-px border-t border-line bg-line sm:grid-cols-4">
        <Metric label="Avg frame" value={fmt(stats.avgMs, 1, " ms")} />
        <Metric label="p95 frame" value={fmt(stats.p95Ms, 1, " ms")} tone={stats.p95Ms > 1000 / hz * 1.5 ? "warn" : undefined} />
        <Metric label="Worst" value={fmt(stats.worstMs, 0, " ms")} tone={stats.worstMs > 100 ? "bad" : stats.worstMs > 50 ? "warn" : undefined} />
        <Metric label="Dropped" value={String(stats.dropped)} tone={stats.dropped > 30 ? "bad" : stats.dropped > 5 ? "warn" : undefined} />
      </dl>
    </div>
  );
}

export default function PerfLab() {
  const [snap, setSnap] = useState<PerfSnapshot | null>(null);
  const [device, setDevice] = useState<string[][]>([]);
  const [stressing, setStressing] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const mainCanvas = useRef<HTMLCanvasElement>(null);
  const renderCanvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    perf.start();
    const nav = navigator as any;
    setDevice([
      ["Logical cores", String(nav.hardwareConcurrency ?? "—")],
      ["Device memory", nav.deviceMemory ? `${nav.deviceMemory} GB` : "—"],
      ["Pixel ratio", String(window.devicePixelRatio)],
      ["Network", nav.connection?.effectiveType ?? "—"],
    ]);

    // Numbers refresh twice a second; graphs redraw every frame, but only while on screen.
    let visible = false;
    let raf = 0;
    const draw = () => {
      if (mainCanvas.current) drawTrack(mainCanvas.current, perf.main.buf, perf.main.idx, perf.budget);
      if (renderCanvas.current) drawTrack(renderCanvas.current, perf.render.buf, perf.render.idx, perf.budget);
      if (visible) raf = requestAnimationFrame(draw);
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(draw);
    });
    if (sectionRef.current) io.observe(sectionRef.current);

    setSnap(perf.snapshot());
    const timer = window.setInterval(() => visible && setSnap(perf.snapshot()), 500);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      clearInterval(timer);
    };
  }, []);

  const stress = async () => {
    setStressing(true);
    perf.resetCounters();
    await perf.blockMainThread(2500);
    setStressing(false);
  };

  const hz = snap?.refreshHz ?? 60;
  const v = snap?.vitals;
  const renderNote =
    snap?.render.mode === "worker"
      ? "Three.js hero scene, in a Web Worker on an OffscreenCanvas."
      : snap?.render.mode === "main"
      ? "Three.js hero scene. This browser has no OffscreenCanvas, so it shares the main thread."
      : "Three.js hero scene. Paused: off screen, or reduced motion is on.";

  return (
    <section id="performance" ref={sectionRef} className="mx-auto max-w-page px-5 py-20 sm:px-8 sm:py-28">
      <Reveal>
        <p className="eyebrow">Performance, live</p>
        <h2 className="mt-4 max-w-3xl font-display text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
          This page is its own perf monitor
        </h2>
        <p className="mt-4 max-w-2xl text-slate-400">
          Everything below is measured in your browser right now, the way I would profile an app: frame times per thread,
          dropped frames, and time the main thread spent blocked. Your display runs at{" "}
          <span className="text-white">{hz} Hz</span>, so the budget is{" "}
          <span className="text-white">{(1000 / hz).toFixed(1)} ms</span> a frame.
        </p>
      </Reveal>

      <Reveal className="mt-10">
        <div className="grid gap-4 lg:grid-cols-2" data-perf-slots>
          <div className="perf-slot" data-perf-slot="main">
          <ThreadPanel
            title="Main thread"
            note="JavaScript, layout and React. The web's version of the JS thread."
            stats={snap?.main ?? { fps: 0, avgMs: 0, p95Ms: 0, worstMs: 0, dropped: 0, frames: 0 }}
            canvasRef={mainCanvas}
            hz={hz}
          />
          </div>
          <div className="perf-slot" data-perf-slot="render">
          <ThreadPanel
            title="Render thread"
            note={renderNote}
            stats={snap?.render ?? { fps: 0, avgMs: 0, p95Ms: 0, worstMs: 0, dropped: 0, frames: 0 }}
            canvasRef={renderCanvas}
            hz={hz}
          />
          </div>
        </div>
      </Reveal>

      <Reveal className="mt-4">
        <div className="card flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="max-w-2xl">
            <h3 className="font-display text-lg font-semibold text-white">Try it: stall the main thread</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-400">
              This runs 2.5 seconds of heavy synchronous work. The main-thread graph turns red and drops frames. Scroll up
              while it runs: the 3D scene and the phone animation keep moving, because one renders in a worker and the
              other is a compositor-only transform. It is the same reason a well-built React Native screen keeps
              animating on the UI thread while the JS thread is busy.
            </p>
          </div>
          <button type="button" onClick={stress} disabled={stressing} className="btn-primary flex-none disabled:opacity-60">
            {stressing ? "Blocking…" : "Block main thread"}
          </button>
        </div>
      </Reveal>

      <Reveal className="mt-4">
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3 lg:grid-cols-6">
          <Metric label="Long tasks" value={String(snap?.longTasks ?? 0)} tone={(snap?.longTasks ?? 0) > 3 ? "warn" : undefined} />
          <Metric label="Blocked time" value={fmt(snap?.blockedMs, 0, " ms")} tone={(snap?.blockedMs ?? 0) > 300 ? "warn" : undefined} />
          <Metric label="JS heap" value={fmt(snap?.heapMb, 1, " MB")} />
          <Metric label="First byte" value={fmt(v?.ttfb, 0, " ms")} />
          <Metric label="First paint" value={fmt(v?.fcp, 0, " ms")} />
          <Metric label="Largest paint" value={fmt(v?.lcp, 0, " ms")} tone={v?.lcp && v.lcp > 2500 ? "warn" : undefined} />
          <Metric label="Layout shift" value={fmt(v?.cls, 3)} tone={v && v.cls > 0.1 ? "warn" : undefined} />
          <Metric label="Slowest input" value={fmt(v?.inp, 0, " ms")} tone={v?.inp && v.inp > 200 ? "warn" : undefined} />
          {device.map(([k, val]) => (
            <Metric key={k} label={k} value={val} />
          ))}
        </dl>
        <p className="mt-3 font-mono text-[11px] text-dim">
          Dashes mean your browser does not expose that reading. Dropped = refreshes missed because a frame ran over 1.5× budget. Gaps over 400 ms are the browser pausing a hidden or covered window and are not counted.
        </p>
      </Reveal>

      <div className="mt-12 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        {lab && (
          <Reveal>
            <div className="card h-full p-6 sm:p-7">
              <h3 className="font-display text-lg font-semibold text-white">Lab scores</h3>
              <p className="mt-1 text-sm text-slate-400">{lab.note}</p>
              <ul className="mt-6 grid grid-cols-4 gap-3">
                {lab.scores.map((s) => (
                  <li key={s.label} className="text-center">
                    <svg viewBox="0 0 36 36" className="mx-auto h-16 w-16 -rotate-90" aria-hidden>
                      <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="2.6" />
                      <circle
                        cx="18"
                        cy="18"
                        r="15.9"
                        fill="none"
                        stroke={s.value >= 90 ? "#5eead4" : s.value >= 50 ? "#fbbf24" : "#f87171"}
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        strokeDasharray={`${s.value} 100`}
                      />
                    </svg>
                    <p className="mt-2 font-display text-xl font-semibold text-white">{s.value}</p>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-dim">{s.label}</p>
                  </li>
                ))}
              </ul>
              <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-4">
                {lab.metrics.map(([k, val]) => (
                  <Metric key={k} label={k} value={val} />
                ))}
              </dl>
            </div>
          </Reveal>
        )}
        <Reveal>
          <div className="card h-full p-6 sm:p-7">
            <h3 className="font-display text-lg font-semibold text-white">How this page stays fast</h3>
            <ul className="mt-4 space-y-3">
              {underTheHood.map(([head, text]) => (
                <li key={head} className="flex gap-3 text-sm leading-relaxed text-slate-400">
                  <span className="mt-2 h-1 w-1 flex-none rounded-full bg-glow-cyan" aria-hidden />
                  <span>
                    <span className="font-medium text-white">{head}.</span> {text}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
