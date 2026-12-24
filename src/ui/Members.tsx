import * as m from "motion/react-m";
import { useId, useState } from "react";
import type { Member } from "../content";
import { avatarLift } from "./motion";
import { Line } from "./Panel";

const JELLY = ["#8FD3FF", "#A8E063", "#B39DFF", "#FF7FA8", "#FFD54F"];

/** A stand-in portrait: one of the world's jelly figures, from the shoulders up. */
function JellyPortrait({ color }: { color: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#fff" />
          <stop offset="0.7" stopColor={color} />
        </linearGradient>
      </defs>
      <rect width="48" height="48" fill="#d4eafe" />
      <circle cx="24" cy="18" r="9" fill={`url(#${id})`} />
      <rect x="11" y="28" width="26" height="34" rx="13" fill={`url(#${id})`} />
    </svg>
  );
}

/**
 * The club's people, as a row of portraits above a list of names. Pointing at a portrait lifts it
 * with its neighbors and marks that person in the list, and the other way around.
 *
 * @param props The people to show.
 * @returns The portraits and the list.
 */
export function Members({ members }: { members: Member[] }) {
  const [hovered, setHovered] = useState<number | null>(null);
  return (
    <>
      <Line>
        <div className="avatars" onPointerLeave={() => setHovered(null)}>
          {members.map((member, index) => (
            <span key={index} onPointerEnter={() => setHovered(index)}>
              <m.span className="avatar" initial={false} animate={avatarLift(index, hovered)}>
                {member.photo ? <img src={member.photo} alt="" /> : <JellyPortrait color={JELLY[index % JELLY.length]} />}
              </m.span>
            </span>
          ))}
        </div>
      </Line>
      <Line>
        <ul className="members" onPointerLeave={() => setHovered(null)}>
          {members.map((member, index) => (
            <li key={index} className={index === hovered ? "marked" : undefined} onPointerEnter={() => setHovered(index)}>
              <h3>{member.name}</h3>
              <p>{member.role}</p>
            </li>
          ))}
        </ul>
      </Line>
    </>
  );
}
