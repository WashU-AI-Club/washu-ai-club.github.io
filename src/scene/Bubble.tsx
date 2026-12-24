import { Billboard, Text } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import { Shape, ShapeGeometry, type Group } from "three";
import { islands } from "./islands";
import { popScale } from "./motion";
import { islandShot } from "./shots";
import { theme } from "./theme";

/** How long a speech bubble stays up, in seconds. */
export const BUBBLE_SECONDS = 3.2;
const FONT_SIZE = 0.15;
/** Bubbles grow when the world is drawn small, so their text never gets smaller than this. */
const MIN_TEXT_PIXELS = 12.5;
const PADDING = 0.085;
const RADIUS = 0.08;
const OUTLINE = 0.01;

/**
 * Builds a flat rounded rectangle whose bottom edge, before padding, sits at y = 0.
 *
 * @param width The width of the content.
 * @param height The height of the content.
 * @param padding The space around the content.
 * @param radius The corner radius.
 * @returns The geometry.
 */
function roundedCard(width: number, height: number, padding: number, radius: number): ShapeGeometry {
  const right = width / 2 + padding - radius;
  const top = height + padding - radius;
  const bottom = radius - padding;
  const shape = new Shape();
  shape.absarc(right, top, radius, 0, Math.PI / 2, false);
  shape.absarc(-right, top, radius, Math.PI / 2, Math.PI, false);
  shape.absarc(-right, bottom, radius, Math.PI, Math.PI * 1.5, false);
  shape.absarc(right, bottom, radius, Math.PI * 1.5, Math.PI * 2, false);
  return new ShapeGeometry(shape, 12);
}

interface BubbleProps {
  text: string;
  reducedMotion: boolean;
}

/**
 * Draws a speech bubble above a figure. It always faces the camera, sizes itself to its
 * text, and is drawn over everything else so nobody's head covers it.
 *
 * @param props The text, and whether motion is reduced.
 * @returns The bubble's scene graph.
 */
export function Bubble({ text, reducedMotion }: BubbleProps) {
  const group = useRef<Group>(null);
  const { width: screenWidth, height: screenHeight } = useThree((state) => state.size);
  const size = Math.max(1, MIN_TEXT_PIXELS / (FONT_SIZE * islandShot(islands[0], screenWidth, screenHeight).scale));
  const born = useRef<number | null>(null);
  const [[width, height], setSize] = useState<[number, number]>([0, 0]);

  const card = useMemo(() => roundedCard(width, height, PADDING, RADIUS), [width, height]);
  const outline = useMemo(() => roundedCard(width, height, PADDING + OUTLINE, RADIUS + OUTLINE), [width, height]);

  useFrame(({ clock }) => {
    if (!group.current || width === 0) return;
    born.current ??= clock.elapsedTime;
    const scale = reducedMotion ? 1 : popScale(clock.elapsedTime - born.current, BUBBLE_SECONDS);
    group.current.scale.setScalar(Math.max(scale * size, 0.001));
  });

  return (
    <Billboard position={[0, 1.5, 0]}>
      <group ref={group} scale={0.001}>
        {width > 0 && (
          <>
            <mesh geometry={outline} renderOrder={10}>
              <meshBasicMaterial color={theme.bubbleOutline} toneMapped={false} fog={false} depthTest={false} transparent />
            </mesh>
            <mesh geometry={card} renderOrder={11}>
              <meshBasicMaterial color={theme.bubble} toneMapped={false} fog={false} depthTest={false} transparent />
            </mesh>
          </>
        )}
        <Text
          renderOrder={12}
          material-depthTest={false}
          material-fog={false}
          font={theme.font}
          fontSize={FONT_SIZE}
          maxWidth={2}
          lineHeight={1.25}
          color={theme.bubbleText}
          anchorX="center"
          anchorY="bottom"
          onSync={(troika: { textRenderInfo?: { blockBounds: number[] } }) => {
            const bounds = troika.textRenderInfo?.blockBounds;
            if (bounds) setSize([bounds[2] - bounds[0], bounds[3] - bounds[1]]);
          }}
        >
          {text}
        </Text>
      </group>
    </Billboard>
  );
}
