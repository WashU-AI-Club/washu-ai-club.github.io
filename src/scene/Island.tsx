import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import { Color, ExtrudeGeometry, Float32BufferAttribute, Shape, type BufferGeometry, type MeshPhysicalMaterial } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { theme, type Vec3 } from "./theme";

const TILE = 1.5;
const GAP = 0.06;
const TILE_HEIGHT = 0.08;
const BASE_HEIGHT = 0.5;
const WHITE = new Color("#FFFFFF");
const NIGHT_TILE = new Color(theme.nightTile);
const BASE = new Color(theme.base);
const NIGHT_BASE = new Color(theme.nightBase);

/**
 * Extrudes an outline into a flat tile with its top at y = 0, colored per vertex.
 *
 * @param shape The tile's outline, in the ground plane.
 * @param color The tile's color.
 * @param curveSegments How finely curves in the outline are divided.
 * @returns The tile's geometry.
 */
function flatTile(shape: Shape, color: Color, curveSegments: number): BufferGeometry {
  const geometry = new ExtrudeGeometry(shape, { depth: TILE_HEIGHT, bevelEnabled: false, curveSegments });
  geometry.rotateX(Math.PI / 2);
  geometry.deleteAttribute("uv");
  const colors = new Float32Array(geometry.getAttribute("position").count * 3);
  for (let i = 0; i < colors.length; i += 3) colors.set([color.r, color.g, color.b], i);
  geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
  return geometry;
}

/**
 * Builds the tiles of a round island: a center disc and rings of near-square tiles in an
 * alternating glaze, with thin gaps where the white base shows through as grout.
 *
 * @param radius The island's radius.
 * @returns One merged geometry for every tile.
 */
function roundTiles(radius: number): BufferGeometry {
  const light = new Color(theme.tile);
  const dark = new Color(theme.tileAlt);
  const rings = Math.max(1, Math.round(radius / TILE));
  const width = radius / rings;
  const parts = [flatTile(new Shape().absarc(0, 0, width - GAP / 2, 0, Math.PI * 2, false), light, 48)];
  for (let ring = 1; ring < rings; ring++) {
    const inner = ring * width + GAP / 2;
    const outer = (ring + 1) * width - GAP / 2;
    const count = 2 * Math.max(3, Math.round((Math.PI * (inner + outer)) / 2 / width));
    const size = (Math.PI * 2) / count;
    const gap = GAP / ((inner + outer) / 2);
    // A seam pointing straight at the camera shimmers, so the front tile is centered instead.
    const first = (Math.PI - size) / 2;
    for (let sector = 0; sector < count; sector++) {
      const start = first + sector * size + gap / 2;
      const end = first + (sector + 1) * size - gap / 2;
      const shape = new Shape();
      shape.absarc(0, 0, outer, start, end, false);
      shape.absarc(0, 0, inner, end, start, true);
      parts.push(flatTile(shape, (sector + ring) % 2 === 0 ? dark : light, 12));
    }
  }
  const merged = mergeGeometries(parts);
  parts.forEach((part) => part.dispose());
  merged.computeVertexNormals();
  return merged;
}

interface IslandProps {
  radius: number;
  position?: Vec3;
  nightness: RefObject<number>;
}

/**
 * Draws a round island floating in the sky: a white base under rings of glazed tiles, which
 * deepen in color at night.
 *
 * @param props The island's radius and position, and the time of day.
 * @returns The island's scene graph.
 */
export function Island({ radius, position = [0, 0, 0], nightness }: IslandProps) {
  const tiles = useMemo(() => roundTiles(radius), [radius]);
  const glaze = useRef<MeshPhysicalMaterial>(null);
  const base = useRef<MeshPhysicalMaterial>(null);
  const rim = Math.min(0.25, radius * 0.14);

  useFrame(() => {
    glaze.current?.color.lerpColors(WHITE, NIGHT_TILE, nightness.current);
    base.current?.color.lerpColors(BASE, NIGHT_BASE, nightness.current);
  });

  return (
    <group position={position}>
      <mesh position={[0, -TILE_HEIGHT - BASE_HEIGHT / 2, 0]}>
        <cylinderGeometry args={[radius + rim, radius + rim * 0.4, BASE_HEIGHT, 96]} />
        <meshPhysicalMaterial ref={base} roughness={0.45} clearcoat={0.4} />
      </mesh>
      <mesh geometry={tiles}>
        <meshPhysicalMaterial ref={glaze} vertexColors roughness={0.3} clearcoat={1} clearcoatRoughness={0.08} />
      </mesh>
    </group>
  );
}
