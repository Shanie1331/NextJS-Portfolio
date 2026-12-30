import { useEffect, useRef } from "react";
import { perf } from "../lib/perf";

/**
 * Canvas behind the hero. Where the browser allows it, the Three.js scene is handed to a
 * Web Worker through an OffscreenCanvas, so it has its own thread and keeps its frame rate
 * while the main thread is busy. Otherwise it falls back to the main thread.
 * Three.js is not in the page's main bundle; it loads after first paint.
 */
export default function HeroScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    let cleanup = () => {};

    const start = async () => {
      if (cancelled) return;
      const size = () => ({ width: canvas.clientWidth || 1, height: canvas.clientHeight || 1, dpr: window.devicePixelRatio || 1 });
      const lowPower = window.innerWidth < 768 || (navigator.hardwareConcurrency || 4) <= 4;

      let send: (m: any) => void;
      let stop = () => {};

      if ("transferControlToOffscreen" in canvas && typeof Worker !== "undefined") {
        const worker = new Worker(new URL("../workers/scene.worker.ts", import.meta.url));
        const offscreen = canvas.transferControlToOffscreen();
        worker.onmessage = (e) => {
          if (e.data.type === "frames") perf.pushRender(e.data.frames, "worker");
          if (e.data.type === "ready") canvas.style.opacity = "1";
        };
        worker.postMessage({ type: "init", canvas: offscreen, ...size(), lowPower }, [offscreen]);
        send = (m) => worker.postMessage(m);
        stop = () => worker.terminate();
      } else {
        const { createScene } = await import("../lib/scene");
        if (cancelled) return;
        const scene = createScene(canvas, { ...size(), lowPower }, (d) => perf.pushRender([d], "main"));
        scene.setRunning(true);
        canvas.style.opacity = "1";
        send = (m) => {
          if (m.type === "resize") scene.resize(m.width, m.height, m.dpr);
          if (m.type === "pointer") scene.pointer(m.x, m.y);
          if (m.type === "running") scene.setRunning(m.running);
        };
        stop = () => scene.dispose();
      }

      const onResize = () => send({ type: "resize", ...size() });
      const onPointer = (e: PointerEvent) =>
        send({ type: "pointer", x: (e.clientX / window.innerWidth) * 2 - 1, y: -((e.clientY / window.innerHeight) * 2 - 1) });

      // Render only while the hero or the performance monitor is on screen and the tab is visible.
      // (The monitor graphs this scene's frame times, so it has to be running while they are read.)
      const visible = new Set<Element>([canvas]);
      const sync = () => send({ type: "running", running: visible.size > 0 && !document.hidden });
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => (entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target)));
        sync();
      });
      io.observe(canvas);
      const monitor = document.getElementById("performance");
      if (monitor) io.observe(monitor);

      window.addEventListener("resize", onResize);
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.addEventListener("visibilitychange", sync);

      cleanup = () => {
        io.disconnect();
        window.removeEventListener("resize", onResize);
        window.removeEventListener("pointermove", onPointer);
        document.removeEventListener("visibilitychange", sync);
        stop();
      };
    };

    // Wait for the browser to be idle so the scene never competes with first paint.
    const idle = (window as any).requestIdleCallback as ((cb: () => void, o?: { timeout: number }) => number) | undefined;
    const handle = idle ? idle(start, { timeout: 1500 }) : window.setTimeout(start, 600);

    return () => {
      cancelled = true;
      if (idle) (window as any).cancelIdleCallback?.(handle);
      else clearTimeout(handle);
      cleanup();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="hero-scene pointer-events-none absolute inset-x-0 top-0 -z-10 h-[min(100%,48rem)] w-full opacity-0 transition-opacity duration-1000"
    />
  );
}
