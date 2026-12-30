import { useEffect, useRef, useState } from "react";

/** Labels that hang on the model and follow it round. Ids match the spots the model exposes. */
const MARKS = [
  { id: "top", label: "Me, in 3D" },
  { id: "side", label: "Drawn in a worker" },
  { id: "chin", label: "Drag to turn" },
];

/**
 * My avatar on a turntable: it turns by itself and follows a drag, and its labels track points on the
 * surface, fading as they turn away. The model is loaded and drawn in a Web Worker on an OffscreenCanvas,
 * so the page only forwards drags and moves the labels.
 *
 * `onLive` reports when the first picture is up, or that the device cannot keep up.
 */
export default function Head3D({ shown, onLive }: { shown: boolean; onLive: (live: boolean) => void }) {
  const holder = useRef<HTMLDivElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    const place = holder.current;
    if (!place || !("transferControlToOffscreen" in HTMLCanvasElement.prototype)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if ((navigator as any).connection?.saveData) return;

    let stage: { stop(): void } | null = null;
    let cancelled = false;
    const start = async () => {
      const { mountTurntable } = await import("../lib/turntable/stage");
      if (cancelled) return;
      const worker = new Worker(new URL("../workers/head.worker.ts", import.meta.url));
      stage = mountTurntable(worker, place, labels.current, (next) => {
        setLive(next);
        onLive(next);
      });
    };
    // Last in line: after the page has loaded and the browser has nothing better to do.
    const idle = (window as any).requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1200));
    const cancelIdle = (window as any).cancelIdleCallback ?? window.clearTimeout;
    const handle = idle(() => start().catch(() => {}), { timeout: 3000 });

    return () => {
      cancelled = true;
      cancelIdle(handle);
      stage?.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visible = live && shown;
  return (
    <div className={`absolute inset-0 ${visible ? "" : "invisible"}`}>
      <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_30%,#2a3350_0%,#141a2b_55%,#0a0d16_100%)]" />
      {/* display:none while the app demo shows, which also pauses the drawing. */}
      <div
        ref={holder}
        onPointerDown={() => setTouched(true)}
        onDragStart={(e) => e.preventDefault()}
        className={`absolute inset-0 touch-pan-y select-none cursor-grab active:cursor-grabbing ${shown ? "" : "hidden"}`}
      />
      {/* Fades the bottom of the bust into the screen. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-[#0a0d16] via-[#0a0d16]/80 to-transparent" />
      <div ref={labels} className="pointer-events-none absolute inset-0 overflow-hidden">
        {MARKS.map(({ id, label }) => (
          <div key={id} data-mark={id} className="absolute left-1/2 top-1/3 h-0 w-0" style={{ opacity: 0 }}>
            <span data-line className="absolute -top-px left-0 h-px w-px origin-left bg-white/70" />
            <span className="absolute -left-[5px] -top-[5px] h-2.5 w-2.5 rounded-full border-2 border-white bg-glow-cyan shadow-[0_0_10px_rgba(94,234,212,0.8)]" />
            <span data-pill className="absolute left-0 top-0 py-1 [transform:translate(22px,-50%)]">
              <span className="block whitespace-nowrap rounded-full border border-white/15 bg-ink/85 px-2.5 py-1 font-mono text-[9px] leading-none text-slate-100 backdrop-blur">
                {label}
              </span>
            </span>
          </div>
        ))}
      </div>
      {/* Says the model can be turned, until someone turns it. */}
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-5 flex justify-center transition-opacity duration-500 ${touched ? "opacity-0" : "opacity-100"}`}
      >
        <span className="flex items-center gap-2 rounded-full border border-white/15 bg-ink/80 px-3 py-1.5 font-mono text-[10px] text-slate-200 backdrop-blur">
          <span className="rotate-hint-l text-glow-cyan">←</span>
          drag to rotate
          <span className="rotate-hint-r text-glow-cyan">→</span>
        </span>
      </div>
    </div>
  );
}
