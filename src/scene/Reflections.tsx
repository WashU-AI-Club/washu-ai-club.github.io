import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import {
  Color,
  CubeCamera,
  DoubleSide,
  HalfFloatType,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  RingGeometry,
  Scene,
  WebGLCubeRenderTarget,
  type BufferGeometry,
} from "three";
import type { Vec3 } from "./theme";

const RESOLUTION = 256;

/** Makes a glowing panel that faces the middle of the room. */
function panel(shape: BufferGeometry, color: string, intensity: number, position: Vec3, scale: number): Mesh {
  const material = new MeshBasicMaterial({ toneMapped: false, side: DoubleSide });
  material.color.set(color).multiplyScalar(intensity);
  const mesh = new Mesh(shape, material);
  mesh.position.set(...position);
  mesh.scale.setScalar(scale);
  mesh.lookAt(0, 0, 0);
  return mesh;
}

/**
 * Photographs a small room of light panels, for every glossy material to reflect. It does what
 * drei's `Environment` does without the image loaders that come with it.
 *
 * @returns Nothing visible.
 */
export function Reflections() {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  useLayoutEffect(() => {
    const room = new Scene();
    // Without a colored backdrop, the glossy figures would have dark edges.
    room.background = new Color("#CFE2FA");
    const panels = [
      panel(new PlaneGeometry(1, 1), "#FFFFFF", 2, [0, 6, 0], 12),
      panel(new RingGeometry(0.25, 0.5, 64), "#86CAF5", 1.4, [-6, 2, 4], 4),
    ];
    room.add(...panels);
    const photo = new WebGLCubeRenderTarget(RESOLUTION, { type: HalfFloatType });
    new CubeCamera(0.1, 1000, photo).update(gl, room);
    panels.forEach(({ geometry, material }) => {
      geometry.dispose();
      (material as MeshBasicMaterial).dispose();
    });
    scene.environment = photo.texture;
    scene.environmentIntensity = 0.35;
    return () => {
      scene.environment = null;
      photo.dispose();
    };
  }, [gl, scene]);
  return null;
}
