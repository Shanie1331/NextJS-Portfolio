import { ReactNode } from "react";
import { FaGithub, FaLinkedinIn, FaStackOverflow } from "react-icons/fa";
import { caseStudies, experience, otherWork, principles, site, stack } from "../content";
import CaseStudyCard from "./CaseStudyCard";
import Reveal from "./Reveal";

function Section({
  id,
  eyebrow,
  title,
  intro,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="mx-auto max-w-page px-5 py-20 sm:px-8 sm:py-28">
      <Reveal>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="mt-4 max-w-3xl font-display text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
          {title}
        </h2>
        {intro && <p className="mt-4 max-w-2xl text-slate-400">{intro}</p>}
      </Reveal>
      <div className="mt-12">{children}</div>
    </section>
  );
}

export function Work() {
  return (
    <Section
      id="work"
      eyebrow="Selected work"
      title="Three systems I owned, and the decisions that shaped them"
      intro="Each one starts with the problem, then what I chose to do about it, then what changed."
    >
      <div className="space-y-8">
        {caseStudies.map((study, i) => (
          <Reveal key={study.id}>
            <CaseStudyCard study={study} index={i} />
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-16">
        <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-dim">More work</h3>
      </Reveal>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {otherWork.map((w, i) => {
          const body = (
            <>
              <p className="font-mono text-[11px] text-dim">{w.kind}</p>
              <h4 className="mt-2 font-display text-lg font-semibold leading-snug text-white">
                {w.name}
                {w.href && (
                  <span className="ml-1.5 text-glow-cyan" aria-hidden>
                    ↗
                  </span>
                )}
              </h4>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{w.text}</p>
              <p className="mt-4 font-mono text-[11px] text-dim">{w.stack.join(" · ")}</p>
            </>
          );
          return (
            <li key={w.name}>
              <Reveal delay={(i % 3) * 70} className="h-full">
                {w.href ? (
                  <a href={w.href} target="_blank" rel="noreferrer" className="card card-hover spotlight block h-full p-6">
                    {body}
                  </a>
                ) : (
                  <div className="card spotlight h-full p-6">{body}</div>
                )}
              </Reveal>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

export function Approach() {
  return (
    <Section id="approach" eyebrow="How I lead" title="What a team gets when I own the mobile platform">
      <ol className="grid gap-4 sm:grid-cols-2">
        {principles.map((p, i) => (
          <li key={p.title}>
            <Reveal delay={(i % 2) * 80} className="h-full">
              <div className="card spotlight h-full p-7">
                <span className="font-mono text-xs text-glow-cyan">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-3 font-display text-xl font-semibold text-white">{p.title}</h3>
                <p className="mt-2 leading-relaxed text-slate-400">{p.text}</p>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function Experience() {
  return (
    <Section id="experience" eyebrow="Experience" title="Ten years, from first React Native screens to owning the platform">
      <ol className="relative border-l border-line">
        {experience.map((e) => (
          <li key={e.period} className="relative pb-10 pl-7 last:pb-0 sm:pl-10">
            <span className="absolute -left-[5px] top-2 h-2.5 w-2.5 rounded-full border border-glow-cyan bg-ink" aria-hidden />
            <Reveal>
              <div className="grid gap-1 sm:grid-cols-[9rem_1fr] sm:gap-6">
                <p className="font-mono text-xs leading-7 text-dim">{e.period}</p>
                <div>
                  <h3 className="font-display text-lg font-semibold text-white">{e.role}</h3>
                  <p className="text-sm text-glow-cyan/90">{e.org}</p>
                  <p className="mt-2 max-w-2xl text-slate-400">{e.text}</p>
                </div>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function Stack() {
  return (
    <Section id="stack" eyebrow="Stack" title="Tools I use in production, grouped by where they sit">
      <div className="grid gap-4 sm:grid-cols-2">
        {stack.map((g, i) => (
          <Reveal key={g.group} delay={(i % 2) * 80}>
            <div className="card h-full p-7">
              <h3 className="font-display text-lg font-semibold text-white">{g.group}</h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {g.items.map((item) => (
                  <li key={item} className="chip">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

export function Contact() {
  const socials = [
    { href: site.links.linkedin, label: "LinkedIn", Icon: FaLinkedinIn },
    { href: site.links.github, label: "GitHub", Icon: FaGithub },
    { href: site.links.stackoverflow, label: "Stack Overflow", Icon: FaStackOverflow },
  ];

  return (
    <section id="contact" className="mx-auto max-w-page px-5 pb-16 pt-10 sm:px-8">
      <Reveal>
        <div className="card relative overflow-hidden px-6 py-14 text-center sm:px-12 sm:py-20">
          <div
            className="pointer-events-none absolute left-1/2 top-[-14rem] h-[26rem] w-[44rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-glow-cyan/20 via-glow-blue/10 to-glow-violet/20 blur-3xl"
            aria-hidden
          />
          <div className="relative">
            <p className="eyebrow">Contact</p>
            <h2 className="mx-auto mt-4 max-w-2xl font-display text-3xl font-semibold leading-tight tracking-tight text-white sm:text-5xl">
              Have a mobile product that needs an <span className="text-gradient">owner</span>?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-slate-400">
              Tell me what you are building and where it hurts. I reply to every message.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <a href={`mailto:${site.email}`} className="btn-primary">
                {site.email}
              </a>
              <a href={site.phoneHref} className="btn-ghost">
                {site.phone}
              </a>
              <a href={site.resume} target="_blank" rel="noreferrer" className="btn-ghost">
                Download résumé
              </a>
            </div>

            <ul className="mt-8 flex items-center justify-center gap-3">
              {socials.map(({ href, label, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    className="grid h-11 w-11 place-items-center rounded-full border border-line text-slate-300 transition hover:border-white/30 hover:text-white"
                  >
                    <Icon aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>

      <footer className="mt-10 flex flex-col items-center justify-between gap-2 font-mono text-xs text-dim sm:flex-row">
        <p>
          © {new Date().getFullYear()} {site.name}
        </p>
        <p>{site.location}</p>
      </footer>
    </section>
  );
}
