import type { Vec3 } from "./theme";

type Spot = [x: number, z: number];

export interface IslandSpec {
  position: Vec3;
  radius: number;
  /** Where each figure stands, measured from the island's center. */
  members: Spot[];
  /** Who says each line in turn, as member indexes. People at the back keep bubbles off their neighbors. */
  speakers: number[];
  /** Where the newcomer stands while visiting. */
  guest: Spot;
  /** How far around the island the camera sits, in degrees. */
  around: number;
}

/** Stands for the newcomer in a list of speakers. */
export const NEWCOMER = -1;

/**
 * The islands the page visits, one per section after the opening screen and in the same order as
 * `sections` in content.ts. They form a loop: near left, far left, middle, far right, near right.
 */
export const islands: IslandSpec[] = [
  {
    // About: a small group getting to know each other.
    position: [-9.5, -0.9, -4],
    radius: 2.5,
    members: [[-1.1, 0.1], [-0.3, -0.9], [0.8, -0.7]],
    speakers: [1, 2],
    guest: [0.7, 0.8],
    around: 8,
  },
  {
    // Activities: pairs, each working on something.
    position: [-21, -0.2, -26],
    radius: 3,
    members: [[-1.9, -0.3], [-1.2, -0.9], [1.2, -1.1], [1.9, -0.5]],
    speakers: [1, 2],
    guest: [-0.1, 1.1],
    around: -8,
  },
  {
    // Meetings: an audience on a curve, facing one speaker.
    position: [1.4, -0.4, -17],
    radius: 2.8,
    members: [[0, -1.7], [-1.8, 0], [-1.3, 0.8], [-0.5, 1.3], [1.3, 0.8], [1.8, 0]],
    speakers: [0],
    guest: [0.5, 1.3],
    around: 6,
  },
  {
    // People: lined up for a group photo.
    position: [23, 0, -24],
    radius: 3,
    members: [[-1.6, 0.1], [-0.6, 0.3], [0.5, 0.3], [-1.1, -0.9], [0, -1], [1.1, -0.9]],
    speakers: [4, 3],
    guest: [1.6, 0.1],
    around: -6,
  },
  {
    // Join: a ring with one space at the front, which the newcomer fills.
    position: [9.5, -0.6, 4],
    radius: 3,
    members: [[1.5, 0.9], [2, -0.2], [1.2, -1.3], [-1.2, -1.3], [-2, -0.2], [-1.5, 0.9]],
    speakers: [NEWCOMER, 3, 2],
    guest: [0, 1.5],
    around: 0,
  },
];

/** The tile where the newcomer waits at the start, alone. */
export const lonelyTile = { position: [4.2, -1.3, 9] as Vec3, radius: 0.85 };

/**
 * Returns where the newcomer stands while a section is on screen.
 *
 * @param section The section's index, with 0 for the opening screen.
 * @returns The position in the world.
 */
export function newcomerSpot(section: number): Vec3 {
  if (section === 0) return lonelyTile.position;
  const { position, guest } = islands[section - 1];
  return [position[0] + guest[0], position[1], position[2] + guest[1]];
}
