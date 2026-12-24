import { MathUtils, Matrix4, Quaternion, Vector3 } from "three";
import type { IslandSpec } from "./islands";

const UP = new Vector3(0, 1, 0);
const DEGREES_ABOVE = 15;
const FIELD_OF_VIEW = 32;
const TEXT_WIDTH = 480;

/** Where the camera is and how it frames one section. */
export interface Shot {
  position: Vector3;
  rotation: Quaternion;
  /** How long the lens is, in pixels: a longer one makes things look bigger. */
  focal: number;
  /** Where the point the camera looks at lands, in pixels from the middle of the screen. */
  shiftX: number;
  shiftY: number;
  /** Pixels per scene unit at the subject. */
  scale: number;
}

function lookFrom(position: Vector3, target: Vector3): Quaternion {
  return new Quaternion().setFromRotationMatrix(new Matrix4().lookAt(position, target, UP));
}

/*
 * The opening shot was composed as a picture this many pixels wide, reaching this far above and
 * below its center.
 */
const PICTURE = { width: 2560, above: 550, below: 460, focal: 2588 };

/**
 * Frames every island at once, along the bottom of the screen with open sky above for the title.
 *
 * @param width The screen's width in pixels.
 * @param height The screen's height in pixels.
 * @returns The opening shot.
 */
export function openingShot(width: number, height: number): Shot {
  const tall = width <= height;
  const zoom = tall ? (height * 0.62) / (PICTURE.above + PICTURE.below) : width / PICTURE.width;
  // On tall screens only part of the picture fits, so it shows the nearest island on the right.
  const centerX = tall ? (PICTURE.width / 2) * zoom - 0.9 * (PICTURE.width * zoom - width) : width / 2;
  // On short screens the picture moves down, out of the text's way.
  const top = Math.max(height - (PICTURE.above + PICTURE.below) * zoom, tall ? 0 : Math.min(200, height * 0.44));
  const position = new Vector3(0, 4.6, 34);
  const focal = PICTURE.focal * zoom;
  return {
    position,
    rotation: lookFrom(position, new Vector3(0, -0.6, 0)),
    focal,
    shiftX: centerX - width / 2,
    shiftY: top + PICTURE.above * zoom - height / 2,
    scale: focal / position.z,
  };
}

/**
 * Frames one island in the part of the screen the text leaves free: beside it on wide screens,
 * above it on tall ones.
 *
 * @param island The island.
 * @param width The screen's width in pixels.
 * @param height The screen's height in pixels.
 * @returns The shot.
 */
export function islandShot(island: IslandSpec, width: number, height: number): Shot {
  // Matches the max-aspect-ratio query in styles.css.
  const tall = width <= height;
  const text = tall ? 0 : Math.min(TEXT_WIDTH + Math.min(width * 0.05, 80), width * 0.6);
  const scale = Math.min((width - text) / (island.radius * 2 + 1.6), (tall ? height * 0.45 : height * 0.8) / (island.radius + 2.4));
  const focal = height / 2 / Math.tan(MathUtils.degToRad(FIELD_OF_VIEW / 2));
  const around = MathUtils.degToRad(island.around);
  const above = MathUtils.degToRad(DEGREES_ABOVE);
  const target = new Vector3(...island.position).add(new Vector3(0, 0.5, 0));
  const direction = new Vector3(Math.sin(around) * Math.cos(above), Math.sin(above), Math.cos(around) * Math.cos(above));
  const position = target.clone().addScaledVector(direction, focal / scale);
  return {
    position,
    rotation: lookFrom(position, target),
    focal,
    shiftX: text / 2,
    shiftY: tall ? -height * 0.2 : height * 0.02,
    scale,
  };
}
