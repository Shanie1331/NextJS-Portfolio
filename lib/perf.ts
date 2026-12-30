// Live performance monitor for this page, in the spirit of a mobile perf overlay.
// Everything here is measured in the visitor's own browser; nothing is simulated.

export const HISTORY = 180; // frames kept per thread for the graphs
const PAUSE_MS = 400; // a longer gap means the browser paused the page

export type Vitals = { ttfb?: number; fcp?: number; lcp?: number; cls: number; inp?: number };

export type PerfSnapshot = {
  refreshHz: number; // display refresh rate estimated from frame timing
  main: ThreadStats;
  render: ThreadStats & { mode: "worker" | "main" | "off" };
  longTasks: number;
  blockedMs: number; // time over 50 ms inside long tasks (same idea as Total Blocking Time)
  heapMb?: number;
  vitals: Vitals;
};

export type ThreadStats = { fps: number; avgMs: number; p95Ms: number; worstMs: number; dropped: number; frames: number };

class Track {
  buf = new Float32Array(HISTORY);
  idx = 0;
  frames = 0;
  dropped = 0;
  worst = 0;
  recent: number[] = [];

  push(delta: number, budget: number) {
    this.buf[this.idx] = delta;
    this.idx = (this.idx + 1) % HISTORY;
    this.frames++;
    if (delta > this.worst) this.worst = delta;
    // A frame that took longer than 1.5 budgets means at least one refresh was missed.
    if (delta > budget * 1.5) this.dropped += Math.max(1, Math.round(delta / budget) - 1);
    this.recent.push(delta);
    if (this.recent.length > 90) this.recent.shift();
  }

  stats(): ThreadStats {
    const r = this.recent;
    if (!r.length) return { fps: 0, avgMs: 0, p95Ms: 0, worstMs: 0, dropped: this.dropped, frames: this.frames };
    const avg = r.reduce((a, b) => a + b, 0) / r.length;
    const sorted = [...r].sort((a, b) => a - b);
    return {
      fps: Math.round(1000 / avg),
      avgMs: avg,
      p95Ms: sorted[Math.floor(sorted.length * 0.95)] ?? avg,
      worstMs: this.worst,
      dropped: this.dropped,
      frames: this.frames,
    };
  }

  reset() {
    this.frames = 0;
    this.dropped = 0;
    this.worst = 0;
  }
}

class PerfMonitor {
  main = new Track();
  render = new Track();
  renderMode: "worker" | "main" | "off" = "off";
  private renderAt = 0;
  budget = 1000 / 60;
  longTasks = 0;
  blockedMs = 0;
  vitals: Vitals = { cls: 0 };
  private started = false;
  private last = 0;
  private calib: number[] = [];

  start() {
    if (this.started || typeof window === "undefined") return;
    this.started = true;

    const loop = (now: number) => {
      if (this.last) {
        const delta = now - this.last;
        // A gap this long is the browser pausing the page (hidden tab, or a window covered by
        // another one, which Chromium throttles to about one frame a second), not a slow frame.
        // Real hitches on this page, including the stress test, are far shorter.
        if (delta < PAUSE_MS) {
          if (this.calib.length < 40) {
            this.calib.push(delta);
            if (this.calib.length === 40) {
              const median = [...this.calib].sort((a, b) => a - b)[20];
              this.budget = 1000 / (Math.round(1000 / median / 10) * 10 || 60);
            }
          }
          this.main.push(delta, this.budget);
        }
      }
      this.last = now;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    document.addEventListener("visibilitychange", () => (this.last = 0));

    const observe = (type: string, cb: (entry: any) => void, extra: Record<string, unknown> = {}) => {
      try {
        const po = new PerformanceObserver((list) => list.getEntries().forEach(cb));
        po.observe({ type, buffered: true, ...extra } as PerformanceObserverInit);
      } catch {
        /* this browser does not expose the entry type */
      }
    };

    observe("longtask", (e) => {
      this.longTasks++;
      this.blockedMs += Math.max(0, e.duration - 50);
    });
    observe("paint", (e) => {
      if (e.name === "first-contentful-paint") this.vitals.fcp = e.startTime;
    });
    observe("largest-contentful-paint", (e) => (this.vitals.lcp = e.startTime));
    observe("layout-shift", (e) => {
      if (!e.hadRecentInput) this.vitals.cls += e.value;
    });
    observe(
      "event",
      (e) => {
        if (e.interactionId && e.duration > (this.vitals.inp ?? 0)) this.vitals.inp = e.duration;
      },
      { durationThreshold: 16 }
    );
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (nav) this.vitals.ttfb = nav.responseStart;
  }

  /** Frame times reported by the scene, from its worker or from the main thread. */
  pushRender(deltas: number[], mode: "worker" | "main") {
    this.renderMode = mode;
    this.renderAt = performance.now();
    for (const d of deltas) if (d < PAUSE_MS) this.render.push(d, this.budget);
  }

  resetCounters() {
    this.main.reset();
    this.render.reset();
    this.longTasks = 0;
    this.blockedMs = 0;
  }

  snapshot(): PerfSnapshot {
    const mem = (performance as any).memory;
    return {
      refreshHz: Math.round(1000 / this.budget),
      main: this.main.stats(),
      // No frames for a while means the scene is paused (off screen or reduced motion), not slow.
      render:
        performance.now() - this.renderAt > 700
          ? { ...this.render.stats(), fps: 0, mode: "off" }
          : { ...this.render.stats(), mode: this.renderMode },
      longTasks: this.longTasks,
      blockedMs: this.blockedMs,
      heapMb: mem ? mem.usedJSHeapSize / 1048576 : undefined,
      vitals: { ...this.vitals },
    };
  }

  /**
   * Deliberately stalls the main thread: `busyMs` of synchronous work per frame for `totalMs`.
   * Used by the stress test to show what a blocked JS thread looks like.
   */
  blockMainThread(totalMs: number, busyMs = 110): Promise<void> {
    return new Promise((resolve) => {
      const end = performance.now() + totalMs;
      const step = () => {
        const until = performance.now() + busyMs;
        let x = 0;
        while (performance.now() < until) x += Math.sqrt(x + 1);
        if (performance.now() < end) requestAnimationFrame(step);
        else resolve();
      };
      requestAnimationFrame(step);
    });
  }
}

export const perf = new PerfMonitor();
