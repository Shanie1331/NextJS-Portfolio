// The hero's 3D scene: a field of ~13k points moved entirely by a vertex shader.
// The CPU does no per-point work, so a frame costs one draw call.
// This module has no DOM access, so it runs unchanged on the main thread or inside a Web Worker.
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
} from "three";

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec2 uPointer;
  varying float vAlpha;
  varying float vMix;

  void main() {
    vec3 p = position;
    float wave = sin(p.x * 0.55 + uTime * 0.6) * 0.35
               + sin(p.z * 0.8 + uTime * 0.45) * 0.3
               + sin((p.x + p.z) * 0.3 - uTime * 0.3) * 0.25;
    // A soft bump that follows the pointer.
    float d = length(p.xz - vec2(uPointer.x * 9.0, -7.0 - uPointer.y * 5.0));
    wave += exp(-d * d * 0.18) * 0.7;
    p.y += wave;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uPixelRatio * (2.6 + wave * 1.6) * (15.0 / -mv.z);
    vAlpha = (1.0 - smoothstep(9.0, 28.0, -mv.z)) * (0.45 + 0.55 * smoothstep(-0.6, 0.9, wave));
    vMix = position.x / 28.0 + 0.5;
  }
`;

const fragmentShader = /* glsl */ `
  varying float vAlpha;
  varying float vMix;

  void main() {
    float r = length(gl_PointCoord - 0.5);
    // smoothstep is undefined when its edges are reversed, so invert the result instead.
    float a = (1.0 - smoothstep(0.08, 0.5, r)) * vAlpha;
    vec3 color = mix(vec3(0.37, 0.92, 0.83), vec3(0.65, 0.55, 0.98), vMix);
    gl_FragColor = vec4(color, a);
  }
`;

export type SceneHandle = {
  resize: (width: number, height: number, dpr: number) => void;
  pointer: (x: number, y: number) => void;
  setRunning: (running: boolean) => void;
  dispose: () => void;
};

type AnyCanvas = HTMLCanvasElement | OffscreenCanvas;
type Raf = (cb: (t: number) => void) => number;

export function createScene(
  canvas: AnyCanvas,
  opts: { width: number; height: number; dpr: number; lowPower: boolean },
  onFrame: (deltaMs: number) => void
): SceneHandle {
  const raf: Raf =
    typeof requestAnimationFrame === "function" ? requestAnimationFrame : (cb) => setTimeout(() => cb(performance.now()), 16) as unknown as number;

  const renderer = new WebGLRenderer({ canvas: canvas as HTMLCanvasElement, antialias: false, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(52, opts.width / opts.height, 0.1, 60);
  camera.position.set(0, 3.2, 6);
  camera.lookAt(0, 0, -7);

  // Fewer points on phones and low-core devices.
  const cols = opts.lowPower ? 96 : 150;
  const rows = opts.lowPower ? 56 : 88;
  const positions = new Float32Array(cols * rows * 3);
  let i = 0;
  for (let z = 0; z < rows; z++) {
    for (let x = 0; x < cols; x++) {
      positions[i++] = (x / (cols - 1) - 0.5) * 28;
      positions[i++] = 0;
      positions[i++] = 2 - (z / (rows - 1)) * 25;
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));

  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPixelRatio: { value: 1 }, uPointer: { value: new Vector2(0, 0) } },
  });
  scene.add(new Points(geometry, material));

  const target = new Vector2(0, 0);
  let running = false;
  let disposed = false;
  let last = 0;

  const resize = (width: number, height: number, dpr: number) => {
    const ratio = Math.min(dpr, opts.lowPower ? 1.25 : 1.75);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    material.uniforms.uPixelRatio.value = ratio;
    camera.aspect = width / height;
    // Portrait screens need a wider lens to keep the field in frame.
    camera.fov = camera.aspect < 1 ? 80 : 52;
    camera.updateProjectionMatrix();
  };
  resize(opts.width, opts.height, opts.dpr);

  const tick = (now: number) => {
    if (!running || disposed) return;
    const delta = last ? now - last : 16.7;
    last = now;
    material.uniforms.uTime.value += Math.min(delta, 50) / 1000;
    const pointer = material.uniforms.uPointer.value as Vector2;
    pointer.lerp(target, 0.06);
    camera.position.x = pointer.x * 0.6;
    camera.position.y = 3.2 + pointer.y * 0.25;
    camera.lookAt(0, 0, -7);
    renderer.render(scene, camera);
    onFrame(delta);
    raf(tick);
  };

  return {
    resize,
    pointer: (x, y) => target.set(x, y),
    setRunning: (next) => {
      if (next === running) return;
      running = next;
      if (running) {
        last = 0;
        raf(tick);
      }
    },
    dispose: () => {
      disposed = true;
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
