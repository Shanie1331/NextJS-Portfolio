import { hero, shippedFor, site, stats } from "../content";
import CountUp from "./CountUp";
import HeroScene from "./HeroScene";
import PhoneMock from "./PhoneMock";
import Pipeline from "./Pipeline";

export default function Hero() {
  return (
    <section id="top" className="relative isolate overflow-hidden pt-28 sm:pt-36">
      <HeroScene />
      {/* Keeps the headline readable over the moving scene. */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-ink/65 lg:bg-transparent lg:bg-gradient-to-r lg:from-ink/90 lg:via-ink/55 lg:to-transparent" aria-hidden />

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
            <a href="#performance" className="btn-ghost">
              Watch it perform
            </a>
            <a href={`mailto:${site.email}`} className="btn-ghost">
              Email me
            </a>
          </div>
          <p className="mt-5 font-mono text-xs text-dim">{site.location}</p>
        </div>

        <PhoneMock />
      </div>

      <div className="mx-auto mt-16 max-w-page px-5 sm:px-8">
        <Pipeline />
        <dl className="mt-4 grid grid-cols-2 overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-4" style={{ gap: 1 }}>
          {stats.map((s) => (
            <div key={s.label} className="bg-ink-800/95 px-5 py-6 sm:px-7">
              <dd className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                <CountUp value={s.value} />
              </dd>
              <dt className="mt-2 text-sm leading-snug text-slate-400">{s.label}</dt>
            </div>
          ))}
        </dl>

        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-dim">Shipped for</p>
          <ul className="flex flex-wrap items-center gap-x-7 gap-y-2 font-display text-base font-medium text-slate-400">
            {shippedFor.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
