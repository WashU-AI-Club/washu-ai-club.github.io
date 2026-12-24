import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { Vector3, type Group, type Mesh } from "three";
import { Bubble } from "./Bubble";
import { damp, HOP_SETTLE, hopPose, hopTravel, speakPose } from "./motion";
import { shadowSpot } from "./puff";
import { theme, type Vec3 } from "./theme";

const HOP_SECONDS = 0.55;
const LEAP_SECONDS = 1.3;
const SHADOW = shadowSpot();

interface FigureProps {
  /** Where to stand. Changing it makes the figure leap there. */
  at: Vec3;
  color: string;
  /** Makes figures move out of step with each other. */
  seed: number;
  /** What the figure is saying, if anything. */
  line: string | null;
  reducedMotion: boolean;
}

interface Trip {
  from: Vector3;
  to: Vector3;
  start: number;
  seconds: number;
}

/**
 * Draws one jelly figure that leaps to wherever it is told to stand, bounces while it speaks, and
 * breathes and sways the rest of the time. Clicking it makes it hop in place.
 *
 * @param props Where it stands, its color, its seed, its line, and whether motion is reduced.
 * @returns The figure's scene graph.
 */
export function Figure({ at, color, seed, line, reducedMotion }: FigureProps) {
  const root = useRef<Group>(null);
  const body = useRef<Group>(null);
  const idle = useRef<Group>(null);
  const shadow = useRef<Mesh>(null);
  const bubble = useRef<Group>(null);
  const [x, y, z] = at;
  const trip = useRef<Trip>({ from: new Vector3(x, y, z), to: new Vector3(x, y, z), start: 0.15 + (seed % 6) * 0.09, seconds: HOP_SECONDS });
  const now = useRef(0);
  const speaking = useRef(0);
  const calm = useRef(0);

  useEffect(() => {
    const node = root.current;
    const to = new Vector3(x, y, z);
    if (!node || trip.current.to.equals(to)) return;
    trip.current = { from: node.position.clone(), to, start: now.current, seconds: LEAP_SECONDS };
  }, [x, y, z]);

  useFrame(({ clock }, delta) => {
    if (!root.current || !body.current || !idle.current || !shadow.current) return;
    now.current = clock.elapsedTime;
    const { from, to, start, seconds } = trip.current;
    const hop = reducedMotion ? Infinity : Math.max(0, (now.current - start) / seconds);
    root.current.position.lerpVectors(from, to, hopTravel(hop));

    speaking.current += ((line && !reducedMotion ? 1 : 0) - speaking.current) * damp(8, delta);
    const pose = hopPose(hop);
    const speech = speakPose(speaking.current, now.current);
    const stretch = pose.stretch * speech.stretch;
    const lift = pose.lift * (1 + from.distanceTo(to) * 0.22) + speech.lift;
    body.current.position.y = lift;
    body.current.scale.set(1 / Math.sqrt(stretch), stretch, 1 / Math.sqrt(stretch));
    bubble.current?.position.setY(lift);
    shadow.current.scale.setScalar(Math.max(0.001, 1 - lift * 0.8));

    const busy = reducedMotion || (hop > 0 && hop < HOP_SETTLE) || line !== null;
    calm.current += ((busy ? 0 : 1) - calm.current) * damp(6, delta);
    const k = calm.current;
    const t = now.current + seed * 1.7;
    const breath = 1 + k * 0.05 * Math.sin(t * 2.3);
    idle.current.rotation.z = k * 0.08 * Math.sin(t * 1.15);
    idle.current.rotation.x = k * 0.05 * Math.sin(t * 0.8 + 1.3);
    idle.current.scale.set(1 / Math.sqrt(breath), breath, 1 / Math.sqrt(breath));
  });

  /** Hops in place, unless the figure is already on its way somewhere. */
  const poke = () => {
    const { to, start, seconds } = trip.current;
    if ((now.current - start) / seconds < 1.4) return;
    trip.current = { from: to, to, start: now.current, seconds: HOP_SECONDS };
  };

  return (
    <group ref={root}>
      <mesh ref={shadow} position={[0, 0.012, 0.04]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1.15, 1.15]} />
        <meshBasicMaterial map={SHADOW} color={theme.shadow} transparent opacity={0.45} depthWrite={false} />
      </mesh>
      <group
        ref={body}
        onClick={(event) => {
          event.stopPropagation();
          poke();
        }}
        onPointerOver={() => (document.body.style.cursor = "pointer")}
        onPointerOut={() => (document.body.style.cursor = "")}
      >
        <group ref={idle}>
          <mesh position={[0, 0.5, 0]}>
            <capsuleGeometry args={[0.24, 0.42, 8, 24]} />
            <Jelly color={color} />
          </mesh>
          <mesh position={[0, 1.08, 0]}>
            <sphereGeometry args={[0.2, 32, 24]} />
            <Jelly color={color} />
          </mesh>
        </group>
      </group>
      <group ref={bubble}>{line && <Bubble key={line} text={line} reducedMotion={reducedMotion} />}</group>
    </group>
  );
}

function Jelly({ color }: { color: string }) {
  return (
    <meshPhysicalMaterial
      color={color}
      emissive={color}
      emissiveIntensity={0.18}
      roughness={0.15}
      clearcoat={1}
      clearcoatRoughness={0.05}
    />
  );
}
