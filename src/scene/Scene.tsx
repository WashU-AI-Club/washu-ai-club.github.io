import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import type { MotionValue } from "motion/react";
import { Suspense, useEffect, useRef, useState } from "react";
import type { Group } from "three";
import { sections } from "../content";
import { Atmosphere } from "./Atmosphere";
import { BUBBLE_SECONDS } from "./Bubble";
import { CameraRig } from "./CameraRig";
import { Figure } from "./Figure";
import { Island } from "./Island";
import { islands, lonelyTile, NEWCOMER, newcomerSpot } from "./islands";
import { damp } from "./motion";
import { theme } from "./theme";

const PAUSE_SECONDS = 0.9;
const SETTLE_SECONDS = 1.6;

interface SceneProps {
  /** How far through the page's sections the visitor is, such as 1.5 between the second and third. */
  progress: MotionValue<number>;
  /** The index of the section on screen. */
  active: number;
  reducedMotion: boolean;
}

interface Speech {
  speaker: number;
  text: string;
}

/**
 * Takes turns saying a section's lines, one figure at a time, once the newcomer has landed. With
 * reduced motion the first line simply stays up.
 *
 * @param active The index of the section on screen.
 * @param reducedMotion Whether motion is reduced.
 * @returns Who is speaking and what they say, or null between lines.
 */
function useChatter(active: number, reducedMotion: boolean): Speech | null {
  const [speech, setSpeech] = useState<Speech | null>(null);
  useEffect(() => {
    setSpeech(null);
    const lines = sections[active].bubbles;
    if (active === 0 || lines.length === 0) return;
    const { speakers } = islands[active - 1];
    let timer = 0;
    const say = (turn: number) => {
      const index = turn % lines.length;
      setSpeech({ speaker: speakers[index % speakers.length], text: lines[index] });
      if (reducedMotion) return;
      timer = window.setTimeout(() => {
        setSpeech(null);
        timer = window.setTimeout(() => say(turn + 1), PAUSE_SECONDS * 1000);
      }, BUBBLE_SECONDS * 1000);
    };
    timer = window.setTimeout(() => say(0), reducedMotion ? 0 : SETTLE_SECONDS * 1000);
    return () => window.clearTimeout(timer);
  }, [active, reducedMotion]);
  return speech;
}

function World({ progress, active, reducedMotion }: SceneProps) {
  const nightness = useRef(1);
  const tile = useRef<Group>(null);
  const speech = useChatter(active, reducedMotion);

  useFrame((_, delta) => {
    const target = 1 - progress.get() / islands.length;
    nightness.current += (target - nightness.current) * (reducedMotion ? 1 : damp(4, delta));
    // Once the newcomer leaves, their tile sinks into the clouds.
    tile.current?.position.setY(-8 * Math.max(0, progress.get() - 0.6));
  });

  return (
    <>
      <CameraRig progress={progress} reducedMotion={reducedMotion} />
      <Atmosphere nightness={nightness} />
      <group ref={tile}>
        <Island {...lonelyTile} nightness={nightness} />
      </group>
      {islands.map(({ position, radius, members }, island) => (
        <group key={island} position={position}>
          <Island radius={radius} nightness={nightness} />
          {members.map(([x, z], index) => (
            <Figure
              key={index}
              at={[x, 0, z]}
              color={theme.member}
              seed={island * 3 + index}
              line={island === active - 1 && speech?.speaker === index ? speech.text : null}
              reducedMotion={reducedMotion}
            />
          ))}
        </group>
      ))}
      <Figure
        at={newcomerSpot(active)}
        color={theme.newcomer}
        seed={5}
        line={speech?.speaker === NEWCOMER ? speech.text : null}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

/**
 * The world behind the page: islands of jelly figures above a sea of clouds. Scrolling flies the
 * camera from one island to the next while the sun comes up, and a newcomer leaps along with it.
 *
 * @param props The scroll progress, the section on screen, and whether motion is reduced.
 * @returns The canvas.
 */
export default function Scene(props: SceneProps) {
  const [quality, setQuality] = useState(1);
  return (
    <Canvas camera={{ near: 1, far: 220 }} dpr={Math.min(Math.max(window.devicePixelRatio, 1.5), 2) * quality}>
      <PerformanceMonitor onDecline={() => setQuality((value) => Math.max(0.5, value - 0.2))} />
      <Suspense fallback={null}>
        <World {...props} />
      </Suspense>
    </Canvas>
  );
}
