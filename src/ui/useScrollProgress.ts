import { useMotionValue, type MotionValue } from "motion/react";
import { useEffect, useState } from "react";

/** How far through a section the page starts to move on to the next. Until then it rests. */
const REST = 0.3;
const FIRST_REST = 0.03;

function ease(x: number): number {
  return x * x * (3 - 2 * x);
}

/**
 * Tracks how far the page has scrolled, measured in sections: 0 is the first section, 1 the
 * second, and 1.5 is halfway from the second to the third. It rests on each section for a while
 * before easing to the next.
 *
 * @param ids The section element ids, in page order.
 * @returns The exact progress, and the index of the nearest section.
 */
export function useScrollProgress(ids: readonly string[]): { progress: MotionValue<number>; active: number } {
  const progress = useMotionValue(0);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const update = () => {
      const tops = ids.map((id) => document.getElementById(id)?.offsetTop ?? 0);
      const y = window.scrollY;
      const last = tops.length - 1;
      let index = 0;
      while (index < last && y >= tops[index + 1]) index++;
      const span = index < last ? tops[index + 1] - tops[index] : 1;
      const rest = index === 0 ? FIRST_REST : REST;
      const part = Math.min(1, Math.max(0, ((y - tops[index]) / span - rest) / (1 - rest)));
      progress.set(index < last ? index + ease(part) : last);
      setActive(Math.round(progress.get()));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    return () => {
      window.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [ids, progress]);
  return { progress, active };
}
