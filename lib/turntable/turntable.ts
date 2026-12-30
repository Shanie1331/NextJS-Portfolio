import * as THREE from "three";
import type { LabelPlace, StageSize } from "./messages";

const TURN_PER_SECOND = 0.42;
const SWING_PER_SECOND = 0.12;
const REST_AFTER_DRAG_MS = 2600;

/** A calm turn needs no more than 30 pictures a second, which leaves the graphics chip free for the page. */
const FRAME_MS = 1000 / 30;
/** A picture may take this long to draw; above it, draw fewer pixels, and if that does not help, do not start. */
const DRAW_BUDGET_MS = 12;
const PIXEL_RATIO_LIMIT = 1.75;
/** Average time between pictures at which a device that passed the test turns out not to keep up after all. */
const TOO_SLOW_MS = 75;
const PAUSE_MS = 1000;

/** A label shows while its spot faces the visitor at least this much. */
const FACING = 0.44;

/** A place on the model a label can hang on: the point, the way it faces, and the side its label belongs on. */
export type Spot = { p: THREE.Vector3; n: THREE.Vector3; side: -1 | 0 | 1 };

/** What stands on the turntable, and how it is looked at. */
export type Exhibit = {
  /** Everything to draw, lights included. */
  scene: THREE.Scene;
  exposure: number;
  /** The angle the still picture was taken from, so the 3D takes over without a jump. */
  startAngle: number;
  /** Degrees, top to bottom. */
  fieldOfView: number;
  /** How far the camera looks down, in radians. */
  lift: number;
  /** The height it looks at. */
  centre: number;
  /** How far away it stands, for a picture of this shape. */
  distance(aspect: number): number;
  /** How far it swings to either side of the start, for things without a good back. It turns all the way round if not set. */
  swing?: number;
  /** Shows this many, for exhibits that come in numbers. */
  setCount?(count: number): void;
  /** The spots each label may hang on. */
  marks?: Record<string, Spot[]>;
  /** Called before every picture, with the angle it is seen from. */
  prepare?(angle: number, now: number): void;
};

type Pin = { id: string; spots: Spot[]; spot: number; opacity: number; side: number; offset: number };

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

export type Turntable = {
  /** Prepares and test-draws. False when this device would struggle, in which case nothing should be shown. */
  warmUp(): Promise<boolean>;
  run(): void;
  resize(size: StageSize): void;
  pause(paused: boolean): void;
  grab(): void;
  drag(distance: number): void;
  release(): void;
  setCount(count: number): void;
};

/**
 * Shows a model that turns by itself, follows a drag, then carries on. Knows nothing of the page, so it can live in
 * a worker, where neither building the model nor drawing it holds up a scroll or a tap.
 */
export function createTurntable(
  canvas: OffscreenCanvas,
  firstSize: StageSize,
  makeExhibit: (renderer: THREE.WebGLRenderer) => Exhibit,
  { onLabels, onTooSlow }: { onLabels: (places: LabelPlace[]) => void; onTooSlow: () => void },
): Turntable {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const exhibit = makeExhibit(renderer);
  const { scene, startAngle, lift, centre, swing = Infinity, marks = {} } = exhibit;
  renderer.toneMappingExposure = exhibit.exposure;
  const camera = new THREE.PerspectiveCamera(exhibit.fieldOfView, 1, 0.1, 300);

  const pins: Pin[] = Object.entries(marks).map(([id, spots]) => ({
    id,
    spots,
    spot: -1,
    opacity: 0,
    side: 0,
    offset: 0,
  }));

  let size = firstSize;
  let pixelRatioLimit = PIXEL_RATIO_LIMIT;
  let direction = -1;
  let target = startAngle;
  let angle = startAngle;
  let started = 0;
  let previous = 0;
  let released = 0;
  let averageFrame = FRAME_MS;
  let grabbedAt: number | null = null;
  let running = false;
  let paused = false;
  let frame = 0;

  function resize(next: StageSize) {
    size = next;
    renderer.setPixelRatio(clamp(size.pixelRatio, 1, pixelRatioLimit));
    renderer.setSize(size.width, size.height, false);
    camera.aspect = size.width / size.height;
    camera.updateProjectionMatrix();
  }

  /** Works out where every label belongs. */
  function placeLabels(seconds: number, snap: boolean): LabelPlace[] {
    const { width, height, labelWidths } = size;
    const gap = width < 500 ? 22 : 44;
    const towards = { x: Math.sin(angle), z: Math.cos(angle) };
    camera.updateMatrixWorld();

    return pins.map((pin) => {
      const facing = (i: number) => pin.spots[i].n.x * towards.x + pin.spots[i].n.z * towards.z;
      const best = pin.spots.reduce((top, _, i) => (facing(i) > facing(top) ? i : top), 0);
      if (pin.spot < 0 || snap) pin.spot = best;

      // Changing spot: fade out where it was, fade in where it goes.
      const changing = best !== pin.spot && facing(best) > facing(pin.spot) + 0.12;
      const wanted = !changing && facing(pin.spot) > FACING ? 1 : 0;
      pin.opacity = snap ? wanted : pin.opacity + clamp(wanted - pin.opacity, -seconds * 5, seconds * 5);
      if (changing && pin.opacity < 0.02) {
        pin.spot = best;
        pin.side = 0;
      }

      const point = pin.spots[pin.spot].p.clone().project(camera);
      const x = ((point.x + 1) / 2) * width;
      const y = ((1 - point.y) / 2) * height;

      // Spots at the front keep their label off the face; the others go outwards.
      const fresh = pin.side === 0;
      const own = pin.spots[pin.spot].side;
      const lean = x - width / 2;
      if (own) pin.side = own;
      else if (fresh || Math.abs(lean) > width * 0.05) pin.side = lean < 0 ? -1 : 1;

      const labelWidth = labelWidths[pin.id];
      const left = clamp(pin.side > 0 ? x + gap : x - gap - labelWidth, 8, width - 8 - labelWidth) - x;
      pin.offset = fresh || snap ? left : pin.offset + (left - pin.offset) * Math.min(1, seconds * 4.5);

      const right = pin.offset + labelWidth;
      const line = pin.offset > 0 ? pin.offset : right < 0 ? right : 0;
      return { id: pin.id, x, y, opacity: pin.opacity, offset: pin.offset, line };
    });
  }

  function render(now: number) {
    exhibit.prepare?.(angle, now);
    const distance = exhibit.distance(camera.aspect);
    camera.position.set(
      Math.sin(angle) * Math.cos(lift) * distance,
      centre + Math.sin(lift) * distance,
      Math.cos(angle) * Math.cos(lift) * distance,
    );
    camera.lookAt(0, centre, 0);
    renderer.render(scene, camera);
  }

  /** The best of a few test pictures, each timed until the graphics chip has really finished it. */
  function drawTime(): number {
    const gl = renderer.getContext();
    const pixel = new Uint8Array(4);
    let best = Infinity;
    for (let i = 0; i < 6; i++) {
      const from = performance.now();
      render(from);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      best = Math.min(best, performance.now() - from);
    }
    return best;
  }

  async function warmUp(): Promise<boolean> {
    resize(size);
    await renderer.compileAsync(scene, camera);
    if (drawTime() <= DRAW_BUDGET_MS) return true;
    pixelRatioLimit = 1;
    resize(size);
    return drawTime() <= DRAW_BUDGET_MS;
  }

  function draw(now: number) {
    const first = started === 0;
    if (first) started = now;
    const took = previous ? now - previous : 0;
    previous = now;
    if (took > 0 && took < PAUSE_MS) averageFrame += (took - averageFrame) * 0.08;
    if (averageFrame > TOO_SLOW_MS) {
      running = false;
      onTooSlow();
      return;
    }

    const seconds = Math.min(0.05, took / 1000);
    const resting = released > 0 && now - released < REST_AFTER_DRAG_MS;
    if (grabbedAt === null && !resting) {
      const since = now - Math.max(started, released ? released + REST_AFTER_DRAG_MS : 0);
      if (target < startAngle - swing) direction = 1;
      if (target > startAngle + swing) direction = -1;
      const speed = swing === Infinity ? TURN_PER_SECOND : SWING_PER_SECOND;
      target += direction * seconds * speed * Math.min(1, since / 1200);
    }
    angle += (target - angle) * Math.min(1, seconds * 3.2);
    render(now);
    if (pins.length > 0) onLabels(placeLabels(seconds, first));
  }

  function loop(now: number) {
    frame = 0;
    if (!running || paused) return;
    // A few milliseconds early still counts, or a 60 Hz screen would skip every other turn.
    if (now - previous >= FRAME_MS - 4) draw(now);
    frame = requestAnimationFrame(loop);
  }
  function wake() {
    if (!frame) frame = requestAnimationFrame(loop);
  }

  return {
    warmUp,
    resize,
    run() {
      running = true;
      draw(performance.now());
      wake();
    },
    pause(next) {
      paused = next;
      if (paused) previous = 0;
      else if (running) wake();
    },
    grab() {
      target = angle;
      grabbedAt = angle;
    },
    drag(distance) {
      if (grabbedAt !== null) angle = target = grabbedAt - distance * 0.009;
    },
    release() {
      grabbedAt = null;
      released = performance.now();
    },
    setCount(count) {
      exhibit.setCount?.(count);
    },
  };
}
