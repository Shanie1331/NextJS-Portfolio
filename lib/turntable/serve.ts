import type { WebGLRenderer } from "three";
import type { FromWorker, ToWorker } from "./messages";
import { createTurntable, type Exhibit, type Turntable } from "./turntable";

const answer = (message: FromWorker) => postMessage(message);

/**
 * The whole of a turntable's worker. `load` fetches what the model needs, if anything, and returns the function that
 * builds it; `small` is a phone-sized screen, where a model may do with less detail.
 */
export function serveTurntable(
  load: (options: { small: boolean }) => Promise<(renderer: WebGLRenderer) => Exhibit>,
) {
  let turntable: Turntable | undefined;
  /** Kept, because it can arrive while the model is still loading. */
  let count: number | undefined;

  async function start({ canvas, small, ...size }: Extract<ToWorker, { type: "start" }>) {
    turntable = createTurntable(canvas, size, await load({ small }), {
      onLabels: (places) => answer({ type: "labels", places }),
      onTooSlow: () => answer({ type: "tooSlow" }),
    });
    if (count !== undefined) turntable.setCount(count);
    if (!(await turntable.warmUp())) return answer({ type: "tooSlow" });
    turntable.run();
    // Two frames on, the first picture is really on the page.
    requestAnimationFrame(() => requestAnimationFrame(() => answer({ type: "ready" })));
  }

  addEventListener("message", ({ data: message }: MessageEvent<ToWorker>) => {
    switch (message.type) {
      case "start":
        // No WebGL, or no network for the model: the page keeps its still picture.
        start(message).catch(() => answer({ type: "tooSlow" }));
        break;
      case "size":
        turntable?.resize(message);
        break;
      case "pause":
        turntable?.pause(message.paused);
        break;
      case "grab":
        turntable?.grab();
        break;
      case "drag":
        turntable?.drag(message.distance);
        break;
      case "release":
        turntable?.release();
        break;
      case "count":
        count = message.count;
        turntable?.setCount(count);
        break;
    }
  });
}
