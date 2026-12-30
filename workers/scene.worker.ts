// Runs the Three.js hero scene off the main thread on an OffscreenCanvas.
// The page can be busy (or deliberately blocked) and this keeps rendering.
import { createScene, SceneHandle } from "../lib/scene";

const ctx = self as any;
let scene: SceneHandle | null = null;
let frames: number[] = [];

// Report frame times in small batches so messaging itself stays cheap.
setInterval(() => {
  if (frames.length) {
    ctx.postMessage({ type: "frames", frames });
    frames = [];
  }
}, 250);

ctx.onmessage = (e: MessageEvent) => {
  const m = e.data;
  if (m.type === "init") {
    try {
      scene = createScene(m.canvas, m, (delta) => frames.push(delta));
      scene.setRunning(true);
      ctx.postMessage({ type: "ready" });
    } catch (err) {
      ctx.postMessage({ type: "error", message: String(err) });
    }
  } else if (!scene) {
    return;
  } else if (m.type === "resize") {
    scene.resize(m.width, m.height, m.dpr);
  } else if (m.type === "pointer") {
    scene.pointer(m.x, m.y);
  } else if (m.type === "running") {
    scene.setRunning(m.running);
  }
};
