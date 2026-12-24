import { useMotionValue, useSpring, type MotionStyle, type MotionValue } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef } from "react";
import { sections } from "../content";

interface TimelineProps {
  progress: MotionValue<number>;
  active: number;
  reducedMotion: boolean;
}

/**
 * Terrarium's timeline as navigation: a glass tube that fills as the page scrolls, with a bead
 * that lines up under the current section's name.
 *
 * @param props The scroll progress, the current section, and whether motion is reduced.
 * @returns The navigation bar.
 */
export function Timeline({ progress, active, reducedMotion }: TimelineProps) {
  const nav = useRef<HTMLElement>(null);
  const smooth = useSpring(progress, { stiffness: 380, damping: 40 });
  const source = reducedMotion ? progress : smooth;
  /* Off screen until the links have been measured. */
  const bead = useMotionValue("-100px");

  useEffect(() => {
    const links = [...(nav.current?.querySelectorAll("a") ?? [])];
    const place = () => {
      const centers = links.map((link) => link.offsetLeft + link.offsetWidth / 2);
      const index = Math.min(Math.max(Math.floor(source.get()), 0), centers.length - 2);
      const part = source.get() - index;
      bead.set(`${centers[index] + (centers[index + 1] - centers[index]) * part}px`);
    };
    const observer = new ResizeObserver(place);
    links.forEach((link) => observer.observe(link));
    const stop = source.on("change", place);
    return () => {
      observer.disconnect();
      stop();
    };
  }, [source, bead]);

  return (
    <m.nav
      ref={nav}
      className="timeline"
      aria-label="Sections"
      style={{ "--at": bead } as MotionStyle}
    >
      {sections.map((section, index) => (
        <a key={section.id} href={`#${section.id}`} aria-current={index === active ? "true" : undefined}>
          {section.nav}
        </a>
      ))}
      <div className="tube" aria-hidden="true" />
      <span className="bead" aria-hidden="true" />
    </m.nav>
  );
}
