import { CaseStudy } from "../content";

/** Small left-to-right architecture sketch: clients → shared layer → infrastructure. */
function Layers({ layers }: { layers: string[][] }) {
  return (
    <div className="flex flex-col items-stretch gap-2 md:flex-row md:items-center">
      {layers.map((layer, i) => (
        <div key={i} className="contents">
          <ul className="flex flex-1 flex-col gap-2">
            {layer.map((node) => (
              <li
                key={node}
                className="rounded-lg border border-line bg-white/[0.03] px-3 py-2 text-center font-mono text-[11px] text-slate-300"
              >
                {node}
              </li>
            ))}
          </ul>
          {i < layers.length - 1 && (
            <span className="self-center font-mono text-glow-cyan/70 md:px-1" aria-hidden>
              <span className="md:hidden">↓</span>
              <span className="hidden md:inline">→</span>
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

export default function CaseStudyCard({ study, index }: { study: CaseStudy; index: number }) {
  return (
    <article id={study.id} className="card overflow-hidden">
      <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
        <div className="p-6 sm:p-9">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="font-mono text-xs text-slate-500">{String(index + 1).padStart(2, "0")}</span>
            <span className="eyebrow !tracking-[0.18em]">{study.tag}</span>
            <span className="font-mono text-xs text-slate-500">{study.period}</span>
          </div>

          <h3 className="mt-4 font-display text-2xl font-semibold leading-tight tracking-tight text-white sm:text-3xl">
            {study.title}
          </h3>
          <p className="mt-3 text-slate-400">{study.context}</p>

          <div className="mt-7">
            <h4 className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-500">The problem</h4>
            <p className="mt-2 text-slate-300">{study.problem}</p>
          </div>

          <div className="mt-7">
            <h4 className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-500">What I decided and built</h4>
            <ul className="mt-3 space-y-2.5">
              {study.decisions.map((d) => (
                <li key={d} className="flex gap-3 text-sm leading-relaxed text-slate-300">
                  <span className="mt-2 h-1 w-1 flex-none rounded-full bg-glow-cyan" aria-hidden />
                  {d}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-line bg-ink-700/50 p-6 sm:p-9 lg:border-l lg:border-t-0">
          <h4 className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-500">Result</h4>
          <ul className="mt-3 space-y-3">
            {study.results.map((r) => (
              <li key={r} className="flex gap-3 text-[15px] font-medium leading-snug text-white">
                <span className="text-glow-cyan" aria-hidden>
                  ✓
                </span>
                {r}
              </li>
            ))}
          </ul>

          <h4 className="mt-8 font-mono text-[11px] uppercase tracking-[0.2em] text-slate-500">Shape of the system</h4>
          <div className="mt-3">
            <Layers layers={study.layers} />
          </div>

          <ul className="mt-8 flex flex-wrap gap-2">
            {study.stack.map((s) => (
              <li key={s} className="chip">
                {s}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}
