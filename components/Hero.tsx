import { hero, site, stats } from "../content";
import PhoneMock from "./PhoneMock";

export default function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pt-28 sm:pt-36">
      <div className="bg-grid pointer-events-none absolute inset-0 -z-10" aria-hidden />
      <div
        className="pointer-events-none absolute left-1/2 top-[-18rem] -z-10 h-[36rem] w-[60rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-glow-cyan/15 via-glow-blue/10 to-glow-violet/15 blur-3xl"
        aria-hidden
      />

      <div className="mx-auto grid max-w-page items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.25fr_0.75fr]">
        <div>
          <p className="eyebrow">{hero.eyebrow}</p>
          <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
            {hero.headlineA} <span className="text-gradient">{hero.headlineAccent}</span> {hero.headlineB}
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">{hero.sub}</p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#work" className="btn-primary">
              See the work
              <span aria-hidden>↓</span>
            </a>
            <a href={`mailto:${site.email}`} className="btn-ghost">
              Email me
            </a>
            <span className="ml-1 font-mono text-xs text-slate-500">{site.location}</span>
          </div>
        </div>

        <div className="hidden lg:block">
          <PhoneMock />
        </div>
      </div>

      <div className="mx-auto mt-16 max-w-page px-5 sm:px-8">
        <dl className="grid grid-cols-2 overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-4" style={{ gap: 1 }}>
          {stats.map((s) => (
            <div key={s.label} className="bg-ink-800 px-5 py-6 sm:px-7">
              <dd className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">{s.value}</dd>
              <dt className="mt-2 text-sm leading-snug text-slate-400">{s.label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
