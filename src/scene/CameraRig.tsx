import { useFrame, useThree } from "@react-three/fiber";
import type { MotionValue } from "motion/react";
import { useMemo, useRef } from "react";
import { MathUtils, type PerspectiveCamera } from "three";
import { islands } from "./islands";
import { damp } from "./motion";
import { islandShot, measureScreen, openingShot } from "./shots";

const { lerp, radToDeg } = MathUtils;

interface CameraRigProps {
  /** How far through the page's sections the visitor is, such as 1.5 between the second and third. */
  progress: MotionValue<number>;
  reducedMotion: boolean;
}

/**
 * Flies the camera from the opening view to each island in turn as the page scrolls, rising over
 * the clouds on the way. With reduced motion it cuts from one to the next.
 *
 * @param props The scroll progress, and whether motion is reduced.
 * @returns Nothing visible.
 */
export function CameraRig({ progress, reducedMotion }: CameraRigProps) {
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  const { width, height } = useThree((state) => state.size);
  const shots = useMemo(() => {
    const screen = measureScreen(width, height);
    return [openingShot(screen), ...islands.map((island) => islandShot(island, screen))];
  }, [width, height]);
  const current = useRef(progress.get());

  useFrame((_, delta) => {
    if (reducedMotion) current.current = Math.round(progress.get());
    else current.current += (progress.get() - current.current) * damp(9, delta);
    const index = Math.min(Math.floor(current.current), shots.length - 2);
    const part = current.current - index;
    const from = shots[index];
    const to = shots[index + 1];
    camera.position.lerpVectors(from.position, to.position, part);
    if (index > 0) camera.position.y += Math.sin(Math.PI * part) * from.position.distanceTo(to.position) * 0.12;
    camera.quaternion.slerpQuaternions(from.rotation, to.rotation, part);
    camera.fov = radToDeg(2 * Math.atan(height / 2 / lerp(from.focal, to.focal, part)));
    camera.setViewOffset(width, height, -lerp(from.shiftX, to.shiftX, part), -lerp(from.shiftY, to.shiftY, part), width, height);
  });
  return null;
}
