import * as m from "motion/react-m";
import { chevron } from "./motion";

/* Motion turns SVG shapes around their own center by default; these turn around the arrow's tip. */
const TIP = { transformBox: "view-box", transformOrigin: "10px 8px" } as const;

/**
 * The page's main button: a glossy link whose arrow opens up on hover and focus.
 *
 * @param props Where the link goes and what it says.
 * @returns The link.
 */
export function ArrowLink({ href, label }: { href: string; label: string }) {
  return (
    <m.a className="gel" href={href} initial="rest" animate="rest" whileHover="open" whileFocus="open" whileTap={{ scale: 0.97 }}>
      {label}
      <m.svg viewBox="0 0 16 16" aria-hidden="true" variants={{ rest: { x: 0 }, open: { x: 2 } }} transition={chevron}>
        <m.path d="M6 4 10 8" style={TIP} variants={{ rest: { rotate: 0 }, open: { rotate: 8 } }} transition={chevron} />
        <m.path d="M10 8 6 12" style={TIP} variants={{ rest: { rotate: 0 }, open: { rotate: -8 } }} transition={chevron} />
      </m.svg>
    </m.a>
  );
}
