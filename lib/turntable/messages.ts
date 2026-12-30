/** The canvas and its labels, in CSS pixels. */
export type StageSize = {
  width: number;
  height: number;
  pixelRatio: number;
  labelWidths: Record<string, number>;
};

/** What the page tells the worker that draws. */
export type ToWorker =
  | ({ type: "start"; canvas: OffscreenCanvas; small: boolean } & StageSize)
  | ({ type: "size" } & StageSize)
  /** Draw nothing while off screen or while the page scrolls. */
  | { type: "pause"; paused: boolean }
  | { type: "grab" }
  /** Sideways distance from where the drag began. */
  | { type: "drag"; distance: number }
  | { type: "release" }
  /** How many of the thing to show, for models that come in numbers. */
  | { type: "count"; count: number };

/** Where one label belongs now, in CSS pixels; `offset` is how far its text sits from its spot. */
export type LabelPlace = {
  id: string;
  x: number;
  y: number;
  opacity: number;
  offset: number;
  line: number;
};

/** What the worker answers. */
export type FromWorker =
  | { type: "labels"; places: LabelPlace[] }
  /** The first picture is drawn and this device can keep up. */
  | { type: "ready" }
  /** This device cannot keep up: go back to the still picture. */
  | { type: "tooSlow" };
