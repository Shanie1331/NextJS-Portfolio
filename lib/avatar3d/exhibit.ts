import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
// @ts-ignore The types point at a package that is not installed; the module itself ships with three.
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { mainLight, studio } from "../turntable/studio";
import type { Exhibit, Spot } from "../turntable/turntable";

const FIELD_OF_VIEW = 20;
/** The avatar is in metres, standing on the floor. These frame the head and shoulders. */
const LOOK_AT = 1.6;
const FRAME_HEIGHT = 0.6;
const HAIR_SHADE = 0.22;
const ARMS_DOWN: Record<string, number> = { LeftArm: 1.2, RightArm: 1.2, LeftForeArm: 0.15, RightForeArm: 0.15 };

/** A place a label can hang: `radius` out from the head's axis at `height`, facing outwards at `angle`. */
const spot = (angle: number, height: number, radius: number): Spot => ({
  p: new THREE.Vector3(Math.sin(angle) * radius, height, Math.cos(angle) * radius),
  n: new THREE.Vector3(Math.sin(angle), 0, Math.cos(angle)),
  side: Math.abs(angle) < 1.6 ? (Math.sign(angle) as -1 | 1) : 0,
});

/** Fetches the avatar. Runs in the worker, so decoding it never holds up the page. */
export async function loadAvatar(url: string) {
  // The file is meshopt-compressed (scripts/avatar.sh), which needs this small decoder.
  const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url);
  const avatar = gltf.scene;
  avatar.traverse((part) => {
    const mesh = part as THREE.Mesh;
    if (!mesh.isMesh) return;
    // Skinned parts keep the bounds of their rest pose, which would cull them wrongly.
    mesh.frustumCulled = false;
    mesh.castShadow = mesh.receiveShadow = true;
    if (mesh.name.includes("shoes")) mesh.visible = false;
    // The exported hair texture is lighter than the real thing.
    if (mesh.name.includes("hair")) (mesh.material as THREE.MeshStandardMaterial).color.multiplyScalar(HAIR_SHADE);
  });
  // The file is in a T-pose. Arms come down to the sides.
  const bone = (name: string) => avatar.getObjectByName(name);
  for (const [name, turn] of Object.entries(ARMS_DOWN)) bone(name)?.rotateX(turn);
  return { avatar, head: bone("Head"), chest: bone("Spine2") };
}

/** The avatar on the turntable, lit so that the light turns with the visitor and the face is never in the dark. */
export function avatarExhibit(
  renderer: THREE.WebGLRenderer,
  { avatar, head, chest }: Awaited<ReturnType<typeof loadAvatar>>,
): Exhibit {
  const scene = studio(renderer, 0.62);
  // Sharper textures at glancing angles, which is most of a face seen on a turntable.
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  avatar.traverse((part) => {
    const material = (part as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
    for (const map of [material?.map, material?.normalMap]) {
      if (!map) continue;
      map.anisotropy = anisotropy;
      map.needsUpdate = true;
    }
  });
  const key = mainLight("#fff4e6", 2.7, 0.7, 12);
  // The studio lamp is tuned for a model several units across; this one is in metres.
  key.shadow.normalBias = 0.01;
  // A soft light from where the visitor stands: lifts the eye sockets and puts a glint on the teeth and eyes.
  const front = new THREE.DirectionalLight("#ffffff", 0.7);
  front.target.position.set(0, LOOK_AT + 0.08, 0);
  key.target.position.set(0, LOOK_AT, 0);
  const rim = new THREE.DirectionalLight("#dfe8ff", 1.4);
  rim.position.set(-4, LOOK_AT + 3, -4);
  const fill = new THREE.DirectionalLight("#e6ecff", 0.45);
  fill.position.set(-4, LOOK_AT, 4);
  scene.add(avatar, key, key.target, rim, fill, front, front.target);

  // A little life: slow breathing, and the head drifting a few degrees.
  const headRest = head?.quaternion.clone();
  const chestRest = chest?.quaternion.clone();
  const sway = new THREE.Quaternion();
  const axisX = new THREE.Vector3(1, 0, 0);
  const axisY = new THREE.Vector3(0, 1, 0);

  return {
    scene,
    exposure: 1,
    startAngle: 0.5,
    fieldOfView: FIELD_OF_VIEW,
    lift: 0.03,
    centre: LOOK_AT,
    distance: (aspect) => (FRAME_HEIGHT / 2 / Math.tan((FIELD_OF_VIEW * Math.PI) / 360)) * Math.max(1, 0.64 / aspect),
    marks: {
      top: [-2.5, -0.75, 0.75, 2.5].map((a) => spot(a, 1.8, 0.07)),
      side: [-2.45, -1.45, 1.45, 2.45].map((a) => spot(a, 1.69, 0.085)),
      chin: [-0.75, 0.75].map((a) => spot(a, 1.6, 0.075)),
    },
    prepare(angle, now) {
      const t = now / 1000;
      if (chest && chestRest) chest.quaternion.copy(chestRest).multiply(sway.setFromAxisAngle(axisX, Math.sin(t * 1.3) * 0.012));
      if (head && headRest) head.quaternion.copy(headRest).multiply(sway.setFromAxisAngle(axisY, Math.sin(t * 0.5) * 0.06));
      key.position.set(Math.sin(angle + 0.92) * 5, LOOK_AT + 3.4, Math.cos(angle + 0.92) * 5);
      front.position.set(Math.sin(angle) * 3, LOOK_AT + 0.25, Math.cos(angle) * 3);
    },
  };
}
