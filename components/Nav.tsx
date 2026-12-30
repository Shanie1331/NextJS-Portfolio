import { useEffect, useState } from "react";
import { site } from "../content";

const links = [
  { href: "#work", label: "Work" },
  { href: "#approach", label: "Approach" },
  { href: "#experience", label: "Experience" },
  { href: "#stack", label: "Stack" },
  { href: "#contact", label: "Contact" },
];

export default function Nav({ onQuickView }: { onQuickView: () => void }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition duration-300 ${
        scrolled ? "border-b border-line bg-ink/80 backdrop-blur-xl" : "border-b border-transparent"
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-page items-center justify-between gap-6 px-5 sm:px-8" aria-label="Main">
        <a href="#top" className="flex items-center gap-3 font-display text-sm font-semibold tracking-tight text-white">
          <span className="grid h-8 w-8 place-items-center rounded-lg border border-line bg-white/5 font-mono text-xs text-glow-cyan">
            SM
          </span>
          <span className="hidden whitespace-nowrap sm:inline md:hidden lg:inline">{site.name}</span>
        </a>

        <ul className="hidden items-center gap-6 text-sm text-slate-400 md:flex lg:gap-7">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="transition hover:text-white">
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <button type="button" onClick={onQuickView} className="btn-ghost !px-4 !py-2 !text-xs">
            <span className="h-1.5 w-1.5 animate-pulseDot rounded-full bg-glow-cyan" aria-hidden />
            30-second view
          </button>
          <a href={site.resume} target="_blank" rel="noreferrer" className="btn-primary hidden !px-4 !py-2 !text-xs sm:inline-flex">
            Résumé
          </a>
        </div>
      </nav>
    </header>
  );
}
