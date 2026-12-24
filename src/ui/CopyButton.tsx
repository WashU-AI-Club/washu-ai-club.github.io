import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { iconSwap, textSwap } from "./motion";

const COPIED = "Copied";
const COPIED_MS = 2000;

/**
 * A button that copies an email address and says so. If the browser won't allow copying, it
 * opens a new email instead.
 *
 * @param props The address and the button's label.
 * @returns The button.
 */
export function CopyButton({ email, label }: { email: string; label: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), COPIED_MS);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  /* The button keeps room for the longer text, so the shorter one is nudged over to stay centered. */
  const labelSize = useRef<HTMLSpanElement>(null);
  const copiedSize = useRef<HTMLSpanElement>(null);
  const [nudge, setNudge] = useState(0);
  useLayoutEffect(() => {
    const before = labelSize.current?.offsetWidth ?? 0;
    const after = copiedSize.current?.offsetWidth ?? 0;
    setNudge((Math.max(before, after) - (copied ? after : before)) / 2);
  }, [copied, label]);

  const text = copied ? COPIED : label;
  return (
    <button type="button" className="chip copy" onClick={copy}>
      <m.span className="copy-content" initial={false} animate={{ x: nudge }} transition={iconSwap.transition}>
        <span className="swap" aria-hidden="true">
          <m.svg viewBox="0 0 16 16" {...iconSwap} initial={false} animate={copied ? "off" : "on"}>
            <rect x="5.5" y="5.5" width="8" height="8" rx="2" />
            <path d="M10.5 3.5v-.2a.8.8 0 0 0-.8-.8H3.3a.8.8 0 0 0-.8.8v6.4c0 .4.4.8.8.8h.2" />
          </m.svg>
          <m.svg viewBox="0 0 16 16" {...iconSwap} initial={false} animate={copied ? "on" : "off"}>
            <path d="M3 8.5 6.5 12 13 4.5" />
          </m.svg>
        </span>
        <span className="swap" aria-live="polite">
          <span ref={labelSize} className="sizer" aria-hidden="true">
            {label}
          </span>
          <span ref={copiedSize} className="sizer" aria-hidden="true">
            {COPIED}
          </span>
          <AnimatePresence mode="wait" initial={false}>
            <m.span key={text} {...textSwap}>
              {text}
            </m.span>
          </AnimatePresence>
        </span>
      </m.span>
    </button>
  );
}
