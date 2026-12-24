export interface Pose {
  lift: number;
  stretch: number;
}

/** When a hop's landing wobble has settled, in hop lengths. */
export const HOP_SETTLE = 1.8;

/**
 * Returns the pose of a hop, with squash and stretch: a crouch before take-off, a stretched
 * leap, a squash on landing, then a jelly wobble that settles.
 *
 * @param hop Progress through the hop: 0 to 1 is the move, 1 to HOP_SETTLE is the settle.
 * @returns How high the figure is and how much it is stretched vertically.
 */
export function hopPose(hop: number): Pose {
  if (hop <= 0 || hop >= HOP_SETTLE) return { lift: 0, stretch: 1 };
  if (hop < 0.15) return { lift: 0, stretch: 1 - 0.32 * Math.sin((Math.PI * hop) / 0.15) };
  if (hop < 0.9) {
    const k = (hop - 0.15) / 0.75;
    return { lift: 0.75 * Math.sin(Math.PI * k), stretch: 1 + 0.3 * Math.abs(Math.cos(Math.PI * k)) };
  }
  if (hop < 1) return { lift: 0, stretch: 1 - 0.36 * Math.sin((Math.PI * (hop - 0.9)) / 0.2) };
  const k = (hop - 1) / (HOP_SETTLE - 1);
  return { lift: 0, stretch: 1 - 0.36 * Math.exp(-3.8 * k) * Math.cos(4.2 * Math.PI * k) };
}

/**
 * Returns how far along the ground a hop has carried the figure. It only moves while airborne.
 *
 * @param hop Progress through the hop.
 * @returns The distance covered, from 0 to 1.
 */
export function hopTravel(hop: number): number {
  return Math.min(1, Math.max(0, (hop - 0.15) / 0.75));
}

/**
 * Returns the bounce of a figure that is speaking: quick little hops with a squash each time
 * it touches down.
 *
 * @param speaking How strongly the figure is speaking, from 0 to 1.
 * @param seconds The time in seconds.
 * @returns The extra height and vertical stretch.
 */
export function speakPose(speaking: number, seconds: number): Pose {
  if (speaking <= 0.01) return { lift: 0, stretch: 1 };
  const beat = Math.abs(Math.sin(seconds * Math.PI * 2.2));
  return { lift: speaking * 0.16 * beat, stretch: 1 + speaking * (0.14 * beat - 0.18 * Math.pow(1 - beat, 6)) };
}

/**
 * Returns a springy scale for a speech bubble: it pops in past full size, settles, then
 * squishes away.
 *
 * @param age Seconds since the bubble appeared.
 * @param life How long the bubble lasts, in seconds.
 * @returns The scale.
 */
export function popScale(age: number, life: number): number {
  const leaving = life - age;
  if (leaving < 0.18) return Math.max(0, leaving / 0.18);
  if (age > 0.6) return 1;
  const k = age / 0.6;
  return 1 - Math.exp(-6 * k) * Math.cos(2.6 * Math.PI * k) * (1 - k * 0.2);
}

/**
 * Returns the share of the remaining distance to cover this frame, so easing looks the same
 * at any frame rate.
 *
 * @param rate How fast to approach the target, per second.
 * @param delta Seconds since the last frame.
 * @returns The share, from 0 to 1.
 */
export function damp(rate: number, delta: number): number {
  return 1 - Math.exp(-rate * delta);
}
