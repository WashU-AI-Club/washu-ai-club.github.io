import type { Transition, Variants } from "motion/react";

/*
 * Timings for the page's transitions, from Jakub Antalik's transitions.dev. The full table and
 * sources are in docs/research/transitions.md.
 */

export const SMOOTH_OUT = [0.22, 1, 0.36, 1] as const;
const OVERSHOOT = [0.34, 3.85, 0.64, 1] as const;

/** Reveals its children's lines one after another, so each line trails the one before. */
export const revealGroup: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.07 } },
};

export const revealLine: Variants = {
  hidden: { opacity: 0, y: 12, filter: "blur(4px)" },
  shown: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.5, ease: SMOOTH_OUT } },
};

/** The page title's version of `revealLine`, with movement in proportion to its size. */
export const revealTitle: Variants = {
  hidden: { opacity: 0, y: 28, filter: "blur(10px)" },
  shown: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.7, ease: SMOOTH_OUT } },
};

export const textSwap = {
  initial: { opacity: 0, y: 4, filter: "blur(2px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  exit: { opacity: 0, y: -4, filter: "blur(2px)" },
  transition: { duration: 0.15, ease: "easeInOut" } satisfies Transition,
};

export const iconSwap = {
  variants: {
    off: { opacity: 0, scale: 0.25, filter: "blur(2px)" },
    on: { opacity: 1, scale: 1, filter: "blur(0px)" },
  } satisfies Variants,
  transition: { duration: 0.25, ease: "easeInOut" } satisfies Transition,
};

export const chevron: Transition = { duration: 0.35, ease: SMOOTH_OUT };

const LIFT = -5;
const FALLOFF = 0.45;

/**
 * Returns how an avatar moves while another in its group is hovered: the hovered one lifts, and
 * its neighbors follow by less the further away they are.
 *
 * @param index The avatar's place in the group.
 * @param hovered The hovered avatar's place, or null.
 * @returns The animation target, with a bouncier transition for settling back.
 */
export function avatarLift(index: number, hovered: number | null) {
  if (hovered === null) return { y: 0, scale: 1, transition: { duration: 0.32, ease: OVERSHOOT } };
  return {
    y: LIFT * FALLOFF ** Math.abs(index - hovered),
    scale: index === hovered ? 1.05 : 1,
    transition: { duration: 0.32, ease: SMOOTH_OUT },
  };
}
