import { useEffect, useRef, useState } from "react";
import Head3D from "./Head3D";

/**
 * Phone frame in the hero, with two things on its screen:
 * - a 3D head on a turntable (see Head3D), which arrives last and only on devices that can keep up;
 * - a short app-demo loop rendered ahead of time with Remotion, which costs no JavaScript at runtime.
 * The demo shows until the 3D is ready, and stays for reduced-motion users and older browsers.
 */
export default function PhoneMock() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const inView = useRef(false);
  const [live, setLive] = useState(false);
  const [mode, setMode] = useState<"model" | "demo">("model");
  const showVideo = !live || mode === "demo";
  const showVideoRef = useRef(showVideo);
  showVideoRef.current = showVideo;

  // The demo plays only while it is the thing on the screen.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (showVideo && inView.current) video.play().catch(() => {});
    else video.pause();
  }, [showVideo]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const video = videoRef.current;
    if (!wrap || !video) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const io = new IntersectionObserver(([entry]) => {
      if (reduced) return;
      inView.current = entry.isIntersecting;
      if (entry.isIntersecting && showVideoRef.current) video.play().catch(() => {});
      else video.pause();
    });
    io.observe(wrap);

    // Tilt toward the pointer. Only a CSS variable changes, so the compositor does the work.
    const onMove = (e: PointerEvent) => {
      if (reduced || e.pointerType === "touch") return;
      const r = wrap.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
      const y = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
      wrap.style.setProperty("--ry", `${(x * 22).toFixed(2)}deg`);
      wrap.style.setProperty("--rx", `${(-y * 16).toFixed(2)}deg`);
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div className="relative mx-auto w-[250px] sm:w-[290px]" style={{ perspective: "1200px" }}>
      <div aria-hidden className="absolute -inset-10 -z-10 rounded-full bg-gradient-to-tr from-glow-cyan/25 via-glow-blue/15 to-glow-violet/25 blur-3xl" />

      <div ref={wrapRef} className="phone-tilt animate-float" aria-hidden>
        <div className="rounded-[2.6rem] border border-white/15 bg-ink-700 p-2.5 shadow-2xl shadow-black/60">
          <div className="relative overflow-hidden rounded-[2.1rem] border border-line bg-ink" style={{ aspectRatio: "1 / 2" }}>
            <div className="absolute left-1/2 top-2.5 z-10 h-5 w-24 -translate-x-1/2 rounded-full bg-black" />
            <video
              ref={videoRef}
              className="h-full w-full object-cover"
              poster="/media/phone-demo-poster.webp"
              muted
              loop
              playsInline
              preload="none"
              width={540}
              height={1080}
            >
              <source src="/media/phone-demo.mp4" type="video/mp4" />
            </video>
            <Head3D shown={mode === "model"} onLive={setLive} />
          </div>
        </div>
      </div>

      {live && (
        <div className="mt-4 flex justify-center">
          <div className="flex rounded-full border border-line bg-ink-800/90 p-0.5 font-mono text-[10px] backdrop-blur">
            {(["model", "demo"] as const).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={mode === m}
                onClick={() => setMode(m)}
                className={`rounded-full px-3 py-1 transition-colors ${mode === m ? "bg-white text-ink" : "text-slate-400 hover:text-white"}`}
              >
                {m === "model" ? "3D model" : "App demo"}
              </button>
            ))}
          </div>
        </div>
      )}

      <div aria-hidden className="absolute -left-14 top-24 hidden rounded-xl border border-line bg-ink-800/90 px-3 py-2 font-mono text-[10px] text-slate-300 backdrop-blur lg:block">
        <span className="text-glow-cyan">●</span> OTA update live
      </div>
      <div aria-hidden className="absolute -right-12 bottom-28 hidden rounded-xl border border-line bg-ink-800/90 px-3 py-2 font-mono text-[10px] text-slate-300 backdrop-blur lg:block">
        <span className="text-glow-violet">●</span> CI: all gates green
      </div>
    </div>
  );
}
