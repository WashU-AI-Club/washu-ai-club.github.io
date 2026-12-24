import { Cloud, Clouds, Environment, Lightformer } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import {
  BackSide,
  Color,
  Fog,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  ShaderMaterial,
  type DirectionalLight,
  type Group,
  type HemisphereLight,
} from "three";
import { cloudPuff } from "./puff";
import { dawn, day, night, type Mood, type Vec3 } from "./theme";

const VERTEX = `
varying vec3 vDirection;
void main() {
  vDirection = position;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
}
`;

const FRAGMENT = `
uniform vec3 top;
uniform vec3 bottom;
varying vec3 vDirection;
void main() {
  gl_FragColor = vec4(mix(bottom, top, smoothstep(0.0, 0.42, normalize(vDirection).y)), 1.0);
  #include <colorspace_fragment>
}
`;

const COLORS = ["skyTop", "skyBottom", "cloud", "hemisphereSky", "hemisphereGround", "sun"] as const;
type Palette = Record<(typeof COLORS)[number], Color>;

const paletteOf = (mood: Mood) => Object.fromEntries(COLORS.map((name) => [name, new Color(mood[name])])) as Palette;
const NIGHT = { mood: night, colors: paletteOf(night) };
const DAWN = { mood: dawn, colors: paletteOf(dawn) };
const DAY = { mood: day, colors: paletteOf(day) };

/** Tone mapping would turn the white clouds gray. */
class CloudMaterial extends MeshBasicMaterial {
  toneMapped = false;
}

const ROWS = 14;
const NEAREST_ROW = 26;
const ROW_GAP = 7.6;
const CLOUD_GAP = 5.4;

/**
 * Lays out the sea of clouds in rows that widen with distance, so they fill the view from every
 * island as well as from the start.
 *
 * @returns Each cloud's position and size.
 */
function cloudSea(): { at: Vec3; volume: number }[] {
  const random = MathUtils.seededRandom;
  random(11);
  return Array.from({ length: ROWS }, (_, row) => {
    const z = NEAREST_ROW - row * ROW_GAP;
    const half = 12 + (NEAREST_ROW - z) * 0.62;
    const count = Math.ceil((half * 2) / CLOUD_GAP);
    return Array.from({ length: count }, (_, i) => ({
      at: [
        -half + ((i + 0.5 + (random() - 0.5) * 0.7) * half * 2) / count,
        -5.6 + random() * 1.2,
        z + (random() - 0.5) * 5,
      ] as Vec3,
      volume: 6 + random() * 2.4,
    }));
  }).flat();
}

interface AtmosphereProps {
  /** The current time of day, from 0 (day) to 1 (night). Read every frame. */
  nightness: RefObject<number>;
}

/**
 * Draws the sky, the lights, the sea of clouds, and the light panels that every glossy material
 * reflects.
 *
 * @param props The time of day.
 * @returns The atmosphere's scene graph.
 */
export function Atmosphere({ nightness }: AtmosphereProps) {
  const dome = useRef<Mesh>(null);
  const hemisphere = useRef<HemisphereLight>(null);
  const sun = useRef<DirectionalLight>(null);
  const clouds = useRef<Group>(null);
  const depths = useRef<MeshBasicMaterial>(null);
  const puff = useMemo(cloudPuff, []);
  const sea = useMemo(cloudSea, []);
  const fog = useMemo(() => new Fog("#000000", 26, 96), []);
  const sky = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: { top: { value: new Color() }, bottom: { value: new Color() } },
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        side: BackSide,
        depthWrite: false,
      }),
    [],
  );

  useFrame(({ camera }) => {
    const k = nightness.current;
    const [from, to, part] = k < 0.5 ? [DAY, DAWN, k * 2] : [DAWN, NIGHT, k * 2 - 1];
    const blend = (target: Color, name: keyof Palette) => target.lerpColors(from.colors[name], to.colors[name], part);
    dome.current?.position.copy(camera.position);
    blend(sky.uniforms.top.value, "skyTop");
    blend(sky.uniforms.bottom.value, "skyBottom");
    blend(fog.color, "skyBottom");
    if (depths.current) blend(depths.current.color, "cloud").lerp(fog.color, 0.6);
    clouds.current?.traverse((node) => {
      if (node instanceof Mesh && node.material instanceof CloudMaterial) blend(node.material.color, "cloud");
    });
    if (hemisphere.current) {
      blend(hemisphere.current.color, "hemisphereSky");
      blend(hemisphere.current.groundColor, "hemisphereGround");
      hemisphere.current.intensity = MathUtils.lerp(from.mood.hemisphereIntensity, to.mood.hemisphereIntensity, part);
    }
    if (sun.current) {
      blend(sun.current.color, "sun");
      sun.current.intensity = MathUtils.lerp(from.mood.sunIntensity, to.mood.sunIntensity, part);
    }
  });

  return (
    <>
      <primitive object={fog} attach="fog" />
      <mesh ref={dome} material={sky} scale={150} renderOrder={-1}>
        <sphereGeometry args={[1, 48, 24]} />
      </mesh>
      {/* Deeper cloud below the sea, so gaps in it don't look like holes. */}
      <mesh position-y={-8.5} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[140, 48]} />
        <meshBasicMaterial ref={depths} toneMapped={false} />
      </mesh>
      <hemisphereLight ref={hemisphere} />
      <directionalLight ref={sun} position={[-8, 14, 9]} />
      <Environment resolution={256} frames={1} environmentIntensity={0.35}>
        {/* Without a colored backdrop, the glossy figures would have dark edges. */}
        <color attach="background" args={["#CFE2FA"]} />
        <Lightformer form="rect" intensity={2} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[12, 12, 1]} />
        <Lightformer form="ring" intensity={1.4} color="#86CAF5" position={[-6, 2, 4]} scale={4} target={[0, 0, 0]} />
      </Environment>
      <Clouds ref={clouds} material={CloudMaterial} texture={puff} limit={sea.length * 8} frustumCulled={false}>
        {sea.map(({ at, volume }, index) => (
          <Cloud
            key={index}
            seed={index + 1}
            position={at}
            segments={8}
            bounds={[3.8, 0.5, 1.6]}
            volume={volume}
            smallestVolume={0.6}
            concentrate="inside"
            growth={0}
            speed={0}
            fade={8}
            opacity={0.85}
          />
        ))}
      </Clouds>
    </>
  );
}
