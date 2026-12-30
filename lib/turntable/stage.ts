import type { FromWorker, LabelPlace, StageSize, ToWorker } from "./messages";

const SCROLL_REST_MS = 250;

type Label = {
  element: HTMLElement;
  line: HTMLElement;
  pill: HTMLElement;
  /** Its place on the still picture, which it is moved from. */
  home: { left: number; top: number };
};

export type Stage = { stop(): void; setCount(count: number): void };

const homeOf = ({ offsetLeft: left, offsetTop: top }: HTMLElement) => ({ left, top });

/**
 * Puts a live 3D model in `holder` and keeps `labels`, if any, on it (one element per mark: `data-mark`, with a
 * `data-line` and a `data-pill` inside). `worker` does all the work; the page only passes on drags and moves labels.
 *
 * `onLive(true)` once it can be shown, `onLive(false)` if the device cannot keep up. `stop` removes it.
 */
export function mountTurntable(
  worker: Worker,
  holder: HTMLElement,
  labels: HTMLElement | null,
  onLive: (live: boolean) => void,
): Stage {
  const parts = new Map<string, Label>(
    [...(labels?.querySelectorAll<HTMLElement>("[data-mark]") ?? [])].map((element) => [
      element.dataset.mark!,
      {
        element,
        line: element.querySelector<HTMLElement>("[data-line]")!,
        pill: element.querySelector<HTMLElement>("[data-pill]")!,
        home: homeOf(element),
      },
    ]),
  );
  function measure(): StageSize {
    for (const label of parts.values()) label.home = homeOf(label.element);
    return {
      width: holder.clientWidth,
      height: holder.clientHeight,
      pixelRatio: window.devicePixelRatio || 1,
      labelWidths: Object.fromEntries([...parts].map(([id, { pill }]) => [id, pill.offsetWidth])),
    };
  }

  // Made here, not by React: a canvas can be handed to a worker only once.
  const canvas = document.createElement("canvas");
  canvas.className = "h-full w-full";
  holder.append(canvas);
  const offscreen = canvas.transferControlToOffscreen();

  const tell = (message: ToWorker, transfer: Transferable[] = []) => worker.postMessage(message, transfer);
  tell({ type: "start", canvas: offscreen, small: window.innerWidth < 700, ...measure() }, [offscreen]);

  function move(places: LabelPlace[]) {
    for (const { id, x, y, opacity, offset, line } of places) {
      const label = parts.get(id);
      if (!label) continue;
      const { left, top } = label.home;
      label.element.style.transform = `translate(${(x - left).toFixed(1)}px,${(y - top).toFixed(1)}px)`;
      label.element.style.opacity = opacity.toFixed(2);
      label.element.style.visibility = opacity < 0.05 ? "hidden" : "visible";
      label.pill.style.transform = `translate(${offset.toFixed(1)}px,-50%)`;
      label.line.style.transform = `scaleX(${line.toFixed(1)})`;
    }
  }

  worker.addEventListener("message", ({ data: message }: MessageEvent<FromWorker>) => {
    if (message.type === "labels") move(message.places);
    else if (message.type === "ready") {
      // Whatever changed while it was loading.
      tell({ type: "size", ...measure() });
      pause();
      onLive(true);
    } else {
      stop();
      onLive(false);
    }
  });
  worker.addEventListener("error", () => {
    stop();
    onLive(false);
  });

  const listeners = new AbortController();
  const { signal } = listeners;
  // The drag is followed on the window, not through pointer capture: the phone this sits in tilts and floats,
  // and the browser drops a capture partway through a drag on a moving element, which froze the turn.
  let grabbedAt: number | null = null;
  let grabbedBy: number | null = null;
  holder.addEventListener(
    "pointerdown",
    (event) => {
      if (grabbedBy !== null || (event.pointerType === "mouse" && event.button !== 0)) return;
      grabbedAt = event.clientX;
      grabbedBy = event.pointerId;
      tell({ type: "grab" });
    },
    { signal },
  );
  window.addEventListener(
    "pointermove",
    (event) => {
      if (grabbedAt !== null && event.pointerId === grabbedBy) tell({ type: "drag", distance: event.clientX - grabbedAt });
    },
    { signal, passive: true },
  );
  const release = (event: PointerEvent) => {
    if (grabbedAt === null || event.pointerId !== grabbedBy) return;
    grabbedAt = grabbedBy = null;
    tell({ type: "release" });
  };
  window.addEventListener("pointerup", release, { signal });
  window.addEventListener("pointercancel", release, { signal });
  window.addEventListener("blur", () => {
    if (grabbedAt === null) return;
    grabbedAt = grabbedBy = null;
    tell({ type: "release" });
  }, { signal });

  // While the page scrolls or the model is out of sight, the graphics chip belongs to the page.
  let visible = true;
  let scrolling = false;
  let scrollRest = 0;
  const pause = () => tell({ type: "pause", paused: !visible || scrolling });
  window.addEventListener(
    "scroll",
    () => {
      clearTimeout(scrollRest);
      scrollRest = window.setTimeout(() => {
        scrolling = false;
        pause();
      }, SCROLL_REST_MS);
      if (scrolling) return;
      scrolling = true;
      pause();
    },
    { passive: true, signal },
  );
  const viewWatcher = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    pause();
  });
  viewWatcher.observe(holder);

  let measured = false;
  const sizeWatcher = new ResizeObserver(() => {
    // The first report is the size it already started with.
    if (measured && holder.clientWidth && holder.clientHeight) tell({ type: "size", ...measure() });
    measured = true;
  });
  sizeWatcher.observe(holder);

  function stop() {
    worker.terminate();
    clearTimeout(scrollRest);
    listeners.abort();
    viewWatcher.disconnect();
    sizeWatcher.disconnect();
    canvas.remove();
    // Hand the labels back to the still picture.
    for (const { element, line, pill } of parts.values()) {
      for (const property of ["transform", "opacity", "visibility"]) element.style.removeProperty(property);
      line.style.removeProperty("transform");
      pill.style.removeProperty("transform");
    }
  }
  return { stop, setCount: (count) => tell({ type: "count", count }) };
}
