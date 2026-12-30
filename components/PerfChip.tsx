import { useEffect, useState } from "react";
import { perf } from "../lib/perf";

/** Small always-on readout, like the FPS overlay in a mobile dev build. Links to the full monitor. */
export default function PerfChip() {
  const [s, setS] = useState<{ fps: number; dropped: number } | null>(null);

  useEffect(() => {
    perf.start();
    const t = window.setInterval(() => {
      if (document.hidden) return;
      const m = perf.snapshot().main;
      setS({ fps: m.fps, dropped: m.dropped });
    }, 1000);
    return () => clearInterval(t);
  }, []);

  if (!s || !s.fps) return null;
  const hz = Math.round(1000 / perf.budget);
  const tone = s.fps < hz * 0.5 ? "text-red-400" : s.fps < hz * 0.9 ? "text-amber-300" : "text-glow-cyan";

  return (
    <a
      href="#performance"
      className="fixed bottom-4 left-4 z-30 hidden items-center gap-2 rounded-full border border-line bg-ink-800/90 px-3 py-1.5 font-mono text-[11px] text-slate-400 backdrop-blur transition hover:border-white/30 sm:flex"
      aria-label={`Live performance: ${s.fps} frames per second, ${s.dropped} dropped. Open the monitor.`}
    >
      <span className={`tabular-nums ${tone}`}>{s.fps} fps</span>
      <span className="text-dim">·</span>
      <span className="tabular-nums">{s.dropped} dropped</span>
    </a>
  );
}
