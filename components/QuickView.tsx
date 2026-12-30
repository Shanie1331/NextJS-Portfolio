import { useEffect, useRef } from "react";
import { quickView, site } from "../content";

/** One-screen summary for a reader with thirty seconds. Opens from the nav; Esc or backdrop closes it. */
export default function QuickView({ open, onClose }: { open: boolean; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-view-title"
        className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-line bg-ink-800 p-6 shadow-2xl sm:rounded-3xl sm:p-9"
      >
        <div className="flex items-start justify-between gap-6">
          <div>
            <p className="eyebrow">30-second view</p>
            <h2 id="quick-view-title" className="mt-3 font-display text-2xl font-semibold tracking-tight text-white">
              {site.name}
            </h2>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} className="btn-ghost !px-3 !py-1.5 !text-xs" aria-label="Close summary">
            Esc
          </button>
        </div>

        <p className="mt-4 text-slate-300">{quickView.line}</p>

        <dl className="mt-6 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2">
          {quickView.facts.map(([k, v]) => (
            <div key={k} className="bg-ink-800 px-4 py-3">
              <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">{k}</dt>
              <dd className="mt-1 text-sm text-white">{v}</dd>
            </div>
          ))}
        </dl>

        <ul className="mt-6 space-y-3">
          {quickView.highlights.map((h) => (
            <li key={h} className="flex gap-3 text-sm leading-relaxed text-slate-300">
              <span className="text-glow-cyan" aria-hidden>
                ✓
              </span>
              {h}
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap gap-3">
          <a href={site.resume} target="_blank" rel="noreferrer" className="btn-primary">
            Download résumé
          </a>
          <a href={`mailto:${site.email}`} className="btn-ghost">
            Email
          </a>
          <a href={site.links.linkedin} target="_blank" rel="noreferrer" className="btn-ghost">
            LinkedIn
          </a>
        </div>
      </div>
    </div>
  );
}
