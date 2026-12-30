import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/** An empty scene lit softly from all around, which is also what shiny parts reflect. */
export function studio(renderer: THREE.WebGLRenderer, brightness: number): THREE.Scene {
  const scene = new THREE.Scene();
  const room = new RoomEnvironment();
  const environment = new THREE.PMREMGenerator(renderer);
  scene.environment = environment.fromScene(room, 0.03).texture;
  scene.environmentIntensity = brightness;
  environment.dispose();
  room.dispose();
  return scene;
}

/** The main lamp. Its shadow covers `reach` in every direction from the middle. */
export function mainLight(
  color: string,
  intensity: number,
  reach: number,
  far: number,
): THREE.DirectionalLight {
  const light = new THREE.DirectionalLight(color, intensity);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.bias = -0.0004;
  light.shadow.normalBias = 0.03;
  light.shadow.radius = 5;
  Object.assign(light.shadow.camera, {
    left: -reach,
    bottom: -reach,
    right: reach,
    top: reach,
    near: 1,
    far,
  });
  light.shadow.camera.updateProjectionMatrix();
  return light;
}
