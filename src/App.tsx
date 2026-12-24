import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { content, sections, type SiteLink } from "./content";
import { calendarFile, longDate, shortDate, upcomingMeetings } from "./meetings";
import { ArrowLink } from "./ui/ArrowLink";
import { CopyButton } from "./ui/CopyButton";
import { Members } from "./ui/Members";
import { Line, Panel } from "./ui/Panel";
import { Timeline } from "./ui/Timeline";
import { usePrefersReducedMotion } from "./ui/usePrefersReducedMotion";
import { useScrollProgress } from "./ui/useScrollProgress";

const loadScene = () => import("./scene/Scene");
const Scene = lazy(loadScene);
const readyLinks: SiteLink[] = content.join.links.filter((link) => link.url);
const SECTION_IDS = sections.map((section) => section.id);
const FIRST_DAY_SECTION = SECTION_IDS.indexOf("meetings");

/** Hides the 3D scene if it can't run, such as without WebGL, leaving the page on a plain sky. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * The site: it opens on islands above a sea of clouds at night, and scrolling flies to each island
 * in turn while the sun comes up. Each section's text sits beside its island.
 *
 * @returns The page.
 */
export function App() {
  const { progress, active } = useScrollProgress(SECTION_IDS);
  const reducedMotion = usePrefersReducedMotion();
  /* Starting the world is heavy enough to make the title's entrance stutter, so it waits. */
  const [introDone, setIntroDone] = useState(false);

  /* The browser looks for a link's section before React has drawn it. */
  useEffect(() => {
    if (window.location.hash && window.scrollY === 0) {
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
    }
  }, []);

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <div className={`app${active < FIRST_DAY_SECTION ? " night" : ""}`}>
          <div className="stage" aria-hidden="true">
            <picture>
              <source media="(max-aspect-ratio: 1/1)" srcSet="/opening-tall.avif" />
              <img className="opening" src="/opening.avif" alt="" fetchPriority="high" />
            </picture>
            <SceneBoundary>
              <Suspense fallback={null}>
                {introDone && <Scene progress={progress} active={active} reducedMotion={reducedMotion} />}
              </Suspense>
            </SceneBoundary>
          </div>
          <Timeline progress={progress} active={active} reducedMotion={reducedMotion} />
          <main>
            <Home onShown={() => setIntroDone(true)} />
            <About />
            <Activities />
            <Meetings />
            <People />
            <Join />
          </main>
        </div>
      </MotionConfig>
    </LazyMotion>
  );
}

/** A row of underlined links. */
function LinkRow({ links }: { links: SiteLink[] }) {
  return (
    <ul className="link-row">
      {links.map((link) => (
        <li key={link.label}>
          <a href={link.url}>{link.label}</a>
        </li>
      ))}
    </ul>
  );
}

/**
 * The opening screen. Its text appears through CSS, so it doesn't wait for this script. Calls
 * `onShown` once all of it is showing.
 */
function Home({ onShown }: { onShown: () => void }) {
  const intro = useRef<HTMLDivElement>(null);
  useEffect(() => {
    void loadScene().catch(() => {});
    const entrances = intro.current?.getAnimations({ subtree: true }) ?? [];
    void Promise.allSettled(entrances.map((entrance) => entrance.finished)).then(onShown);
  }, []);

  return (
    <section id="home">
      <div className="intro" ref={intro}>
        <h1>{content.name}</h1>
        <p>{content.home.tagline}</p>
        <LinkRow links={readyLinks} />
      </div>
    </section>
  );
}

function About() {
  const { heading, paragraphs } = content.about;
  return (
    <Panel id="about" heading={heading}>
      {paragraphs.map((text) => (
        <Line key={text} className="paragraph">
          <p>{text}</p>
        </Line>
      ))}
    </Panel>
  );
}

function Activities() {
  const { heading, items } = content.activities;
  return (
    <Panel id="activities" heading={heading}>
      {items.map((item) => (
        <Line key={item.title} className="activity">
          <h3>{item.title}</h3>
          <p>{item.text}</p>
        </Line>
      ))}
    </Panel>
  );
}

/** The next meeting, then a few later ones. With none planned, it points to where dates are posted. */
function Meetings() {
  const { heading, list, schedule, calendarButton, none } = content.meetings;
  /* Starts from when the site was built, to match its HTML, then moves on to the current time. */
  const [now, setNow] = useState(() => new Date(BUILT_AT));
  useEffect(() => setNow(new Date()), []);
  const [next, ...later] = upcomingMeetings(list, now);
  return (
    <Panel id="meetings" heading={heading}>
      {schedule && (
        <Line>
          <p>{schedule}</p>
        </Line>
      )}
      {next ? (
        <Line className="next-meeting">
          {/* Browsers differ in which kind of space they put before "PM". */}
          <h3 suppressHydrationWarning>{longDate(next)}</h3>
          <p>{next.topic}</p>
          <p className="place">{next.place}</p>
        </Line>
      ) : (
        <Line>
          <p>{list.length > 0 ? none.afterwards : none.beforeFirst}</p>
        </Line>
      )}
      <Line className="buttons">
        {next ? (
          <ArrowLink href={`/${calendarFile(next)}`} label={calendarButton} />
        ) : (
          <ArrowLink href={none.url} label={none.button} />
        )}
      </Line>
      {later.length > 0 && (
        <Line>
          <ul className="later-meetings">
            {later.slice(0, 3).map((meeting) => (
              <li key={meeting.start}>
                <span>{shortDate(meeting)}</span>
                <span>{meeting.topic}</span>
              </li>
            ))}
          </ul>
        </Line>
      )}
    </Panel>
  );
}

function People() {
  const { heading, members, membersNote, membersNoteLink } = content.people;
  const { email } = content.join;
  const [before, after] = membersNote.split(membersNoteLink);
  return (
    <Panel id="people" heading={heading}>
      {members.length > 0 ? (
        <Members members={members} />
      ) : (
        <Line>
          {email && after !== undefined ? (
            <p>
              {before}
              <a href={`mailto:${email}`}>{membersNoteLink}</a>
              {after}
            </p>
          ) : (
            <p>{membersNote}</p>
          )}
        </Line>
      )}
    </Panel>
  );
}

function Join() {
  const { heading, email, copyButton } = content.join;
  const [main, ...others] = readyLinks as [SiteLink?, ...SiteLink[]];
  return (
    <Panel id="join" heading={heading}>
      <Line className="buttons">
        {main && <ArrowLink href={main.url} label={main.label} />}
        {email && <CopyButton email={email} label={copyButton} />}
      </Line>
      {others.length > 0 && (
        <Line>
          <LinkRow links={others} />
        </Line>
      )}
    </Panel>
  );
}
