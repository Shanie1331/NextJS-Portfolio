import { useEffect, useRef, useState } from "react";
import { site } from "../content";

const links = [
  { id: "work", label: "Work" },
  { id: "performance", label: "Performance" },
  { id: "approach", label: "Approach" },
  { id: "experience", label: "Experience" },
  { id: "stack", label: "Stack" },
  { id: "contact", label: "Contact" },
];

export default function Nav({ onQuickView }: { onQuickView: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Reading progress: one transform per frame, written straight to the element (no React render).
    let ticking = false;
    const update = () => {
      ticking = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (barRef.current) barRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
      setScrolled(window.scrollY > 12);
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });

    // Highlight the section currently crossing the middle of the screen.
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    links.forEach((l) => {
      const el = document.getElementById(l.id);
      if (el) io.observe(el);
    });

    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        scrolled || menuOpen ? "border-b border-line bg-ink/80 backdrop-blur-xl" : "border-b border-transparent"
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-page items-center justify-between gap-4 px-5 sm:px-8" aria-label="Main">
        <a href="#top" className="flex items-center gap-3 font-display text-sm font-semibold tracking-tight text-white">
          <span className="grid h-8 w-8 place-items-center rounded-lg border border-line bg-white/5 font-mono text-xs text-glow-cyan">
            SM
          </span>
          <span className="hidden whitespace-nowrap sm:inline lg:hidden xl:inline">{site.name}</span>
        </a>

        <ul className="hidden items-center gap-1 text-sm lg:flex">
          {links.map((l) => (
            <li key={l.id}>
              <a
                href={`#${l.id}`}
                aria-current={active === l.id ? "true" : undefined}
                className={`rounded-full px-3 py-1.5 transition ${
                  active === l.id ? "bg-white/10 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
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
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="grid h-9 w-9 place-items-center rounded-full border border-line text-slate-200 lg:hidden"
          >
            <span className="relative block h-3 w-4" aria-hidden>
              <span className={`absolute left-0 top-0 h-px w-4 bg-current transition ${menuOpen ? "translate-y-[6px] rotate-45" : ""}`} />
              <span className={`absolute bottom-0 left-0 h-px w-4 bg-current transition ${menuOpen ? "-translate-y-[5px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </nav>

      {menuOpen && (
        <ul id="mobile-menu" className="mx-auto grid max-w-page grid-cols-2 gap-2 px-5 pb-5 sm:px-8 lg:hidden">
          {links.map((l) => (
            <li key={l.id}>
              <a
                href={`#${l.id}`}
                onClick={() => setMenuOpen(false)}
                className={`block rounded-xl border border-line px-4 py-3 text-sm ${active === l.id ? "bg-white/10 text-white" : "text-slate-300"}`}
              >
                {l.label}
              </a>
            </li>
          ))}
          <li className="col-span-2 sm:hidden">
            <a href={site.resume} target="_blank" rel="noreferrer" className="btn-primary w-full">
              Download résumé
            </a>
          </li>
        </ul>
      )}

      <div ref={barRef} className="absolute bottom-[-1px] left-0 h-px w-full origin-left bg-gradient-to-r from-glow-cyan via-glow-blue to-glow-violet" style={{ transform: "scaleX(0)" }} aria-hidden />
    </header>
  );
}
