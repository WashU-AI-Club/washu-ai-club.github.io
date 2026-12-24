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

/** The size of the canvas, and how much of its height is in view while a phone's toolbar is showing. */
export interface Screen {
  width: number;
  height: number;
  visible: number;
}

/**
 * Measures the screen. A phone's toolbar covers the bottom of the canvas until it hides, so shots
 * are composed for the part above it.
 *
 * @param width The canvas's width in pixels.
 * @param height The canvas's height in pixels.
 * @returns The screen.
 */
export function measureScreen(width: number, height: number): Screen {
  const probe = document.createElement("div");
  probe.style.cssText = "position:fixed;height:100svh;visibility:hidden";
  document.body.append(probe);
  const visible = Math.min(probe.offsetHeight, height);
  probe.remove();
  return { width, height, visible };
}

/*
 * The wide opening shot was composed as a picture this many pixels wide, reaching this far above
 * and below its center.
 */
const PICTURE = { width: 2560, above: 550, below: 460, focal: 2588 };

/**
 * Frames every island at once, below or beside the title.
 *
 * @param screen The screen.
 * @returns The opening shot.
 */
export function openingShot(screen: Screen): Shot {
  // Any change here has to be made to the pictures in styles.css too: see README.md.
  return screen.width <= screen.height ? tallOpeningShot(screen) : wideOpeningShot(screen);
}

function wideOpeningShot({ width, height, visible }: Screen): Shot {
  const zoom = width / PICTURE.width;
  // On short screens the picture moves down, out of the text's way, but not all the way out of view.
  const top = Math.max(visible - (PICTURE.above + PICTURE.below) * zoom, visible <= 480 ? visible * 0.2 : Math.min(200, visible * 0.44));
  const position = new Vector3(0, 4.6, 34);
  const focal = PICTURE.focal * zoom;
  return {
    position,
    rotation: lookFrom(position, new Vector3(0, -0.6, 0)),
    focal,
    shiftX: 0,
    shiftY: top + PICTURE.above * zoom - height / 2,
    scale: focal / position.z,
  };
}

/** Looks across the loop of islands from a corner, which stacks them down a tall screen. */
function tallOpeningShot({ width, height, visible }: Screen): Shot {
  const position = new Vector3(24.7, 11.7, 23.5);
  const target = new Vector3(1, 0, -1);
  // The islands reach from 0.187 above the target to 0.213 below it, times the focal length.
  const room = visible - 326;
  const focal = Math.min(width * 2, room / 0.4);
  const spare = Math.max(0, room - focal * 0.4);
  return {
    position,
    rotation: lookFrom(position, target),
    focal,
    shiftX: 0,
    shiftY: visible - 96 - focal * 0.213 - spare * 0.3 - height / 2,
    scale: focal / position.distanceTo(target),
  };
}

/**
 * Frames one island in the part of the screen the text leaves free: beside it on wide screens,
 * above it on tall ones.
 *
 * @param island The island.
 * @param screen The screen.
 * @returns The shot.
 */
export function islandShot(island: IslandSpec, { width, height, visible }: Screen): Shot {
  // Matches the max-aspect-ratio query in styles.css.
  const tall = width <= height;
  const text = tall ? 0 : Math.min(TEXT_WIDTH + Math.min(width * 0.05, 80), width * 0.6);
  const scale = Math.min((width - text) / (island.radius * 2 + 1.6), (tall ? visible * 0.45 : visible * 0.8) / (island.radius + 2.4));
  const focal = visible / 2 / Math.tan(MathUtils.degToRad(FIELD_OF_VIEW / 2));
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
    shiftY: visible * (tall ? 0.3 : 0.52) - height / 2,
    scale,
  };
}
