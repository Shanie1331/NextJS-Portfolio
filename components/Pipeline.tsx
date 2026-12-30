import type { CSSProperties } from "react";
import { pipeline } from "../content";

const Tags = ({ tags }: { tags?: string[] }) =>
  tags ? (
    <ul className="mt-2 flex flex-wrap gap-1">
      {tags.map((tag) => (
        <li key={tag} className="rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
          {tag}
        </li>
      ))}
    </ul>
  ) : null;

/** A name that brightens when the pulse reaches its stage. */
const Name = ({ children }: { children: string }) => (
  <p className="relative mt-1 font-display text-sm font-semibold text-slate-300">
    {children}
    <span className="pipe-glow absolute inset-0 text-white" aria-hidden>
      {children}
    </span>
  </p>
);

/**
 * The mobile delivery lifecycle: eight stages on one track, forking into the two ways a
 * release goes out, and ending in production. A pulse runs along the track and each stage
 * lights as it passes. Only opacity and transform are animated, so it costs the main thread nothing.
 */
export default function Pipeline() {
  const { stages, lanes } = pipeline;
  return (
    <div className="card relative overflow-hidden bg-ink-800/90 p-5 sm:p-7">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <p className="eyebrow">{pipeline.title}</p>
        <p className="font-mono text-[11px] text-dim">{pipeline.note}</p>
      </div>

      <div className="relative mt-6">
        {/* Track and travelling pulse: wide screens only, where the stages sit in one row. */}
        <div className="pointer-events-none absolute inset-x-0 top-[5px] hidden h-px bg-line lg:block" aria-hidden />
        <div className="pipe-packet pointer-events-none absolute inset-x-0 top-0 hidden h-[11px] lg:block" aria-hidden>
          <span className="absolute left-0 top-[3px] h-[5px] w-16 -translate-x-full rounded-full bg-gradient-to-r from-transparent via-glow-blue to-glow-cyan" />
        </div>

        <ol className="grid grid-cols-2 gap-x-5 gap-y-6 lg:grid-cols-8 lg:gap-x-3">
          {stages.map((stage, i) => (
            <li key={stage.name} style={{ "--i": i } as CSSProperties}>
              <span className="relative block h-[11px] w-[11px] rounded-full border border-white/25 bg-ink" aria-hidden>
                <span className="pipe-glow absolute inset-0 rounded-full bg-glow-cyan shadow-[0_0_14px_2px_rgba(94,234,212,0.7)]" />
              </span>
              <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-glow-cyan/80">
                <span className="text-dim">{String(i + 1).padStart(2, "0")}</span> {stage.phase}
              </p>
              <Name>{stage.name}</Name>
              <p className="mt-1 text-xs leading-snug text-dim">{stage.detail}</p>
              {stage.tools && <p className="mt-1.5 font-mono text-[10px] leading-snug text-slate-400">{stage.tools}</p>}
              <Tags tags={stage.tags} />
            </li>
          ))}
        </ol>
      </div>

      {/* Where the track ends: two ways out, then production. The lanes light together, then the watch. */}
      <ol className="mt-6 grid gap-3 border-t border-line pt-6 lg:grid-cols-3" start={stages.length + 1}>
        {lanes.map((lane, i) => (
          <li
            key={lane.name}
            className="relative rounded-xl border border-line bg-ink/60 p-4"
            style={{ "--i": i < 2 ? stages.length : stages.length + 1 } as CSSProperties}
          >
            <span className="pipe-glow pointer-events-none absolute inset-0 rounded-xl border border-glow-cyan/70 shadow-[0_0_24px_-6px_rgba(94,234,212,0.6)]" aria-hidden />
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-glow-cyan/80">{lane.phase}</p>
            <Name>{lane.name}</Name>
            <p className="mt-1 text-xs leading-snug text-dim">{lane.detail}</p>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
              {lane.tools && <p className="font-mono text-[10px] text-slate-400">{lane.tools}</p>}
              {lane.tags && (
                <ul className="flex flex-wrap gap-1">
                  {lane.tags.map((tag) => (
                    <li key={tag} className="rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                      {tag}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
