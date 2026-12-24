import { useMotionTemplate, useMotionValue } from "motion/react";
import * as m from "motion/react-m";
import type { PointerEvent, ReactNode } from "react";
import { revealGroup, revealLine } from "./motion";

interface PanelProps {
  id: string;
  heading: string;
  /** The panel's content. Wrap each line that should appear on its own in `Line`. */
  children: ReactNode;
}

/**
 * One section of the page, as a pane of glass beside the world. It catches the light under
 * the mouse.
 *
 * @param props The section's id, heading and content.
 * @returns The section.
 */
export function Panel({ id, heading, children }: PanelProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const glare = useMotionTemplate`radial-gradient(260px circle at ${x}px ${y}px, rgb(255 255 255 / 0.7), rgb(255 255 255 / 0.25) 45%, rgb(255 255 255 / 0))`;

  const moveLight = (event: PointerEvent<HTMLElement>) => {
    const { left, top } = event.currentTarget.getBoundingClientRect();
    x.set(event.clientX - left);
    y.set(event.clientY - top);
  };

  return (
    <section id={id} aria-labelledby={`${id}-heading`}>
      <div className="pin">
        <m.div
          className="panel"
          onPointerMove={moveLight}
          variants={revealGroup}
          initial="hidden"
          whileInView="shown"
          viewport={{ once: true, amount: 0.3 }}
        >
          <m.div className="glare" aria-hidden="true" style={{ background: glare }} />
          <m.h2 id={`${id}-heading`} variants={revealLine}>
            {heading}
          </m.h2>
          {children}
        </m.div>
      </div>
    </section>
  );
}

/** A block inside a panel that appears a moment after the one before it. */
export function Line({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <m.div className={className} variants={revealLine}>
      {children}
    </m.div>
  );
}
