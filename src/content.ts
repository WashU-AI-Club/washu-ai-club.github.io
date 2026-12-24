/**
 * All the words on the site. Whatever isn't known yet is left empty, and the page hides it or
 * says it's coming until it's filled in.
 */

import type { Meeting } from "./meetings.ts";

export interface Member {
  name: string;
  role: string;
  /** Optional: put a square photo in public/people/ and write "/people/file.jpg" here. */
  photo?: string;
}

export interface SiteLink {
  label: string;
  /** Links without an address are hidden. */
  url: string;
}

/** Where the site lives. Link previews need the full address. */
export const SITE_URL = "https://washu-ai-club.github.io";

const INSTAGRAM_URL = "https://www.instagram.com/washuaiclub/";

export const content = {
  name: "WashU AI Club",
  /** Shown by search engines and in link previews, not on the page. */
  description: "WashU AI Club promotes AI literacy and responsible, impactful use at Washington University in St. Louis. Everyone is welcome, including complete beginners.",

  home: {
    tagline: "WashU's only club dedicated solely to AI.",
  },

  about: {
    heading: "About",
    paragraphs: [
      "We promote AI literacy and responsible, impactful use by teaching students and providing opportunities to prepare for the future.",
      "Everyone is welcome, including complete beginners.",
    ],
    bubbles: ["Hello!"],
  },

  activities: {
    heading: "What we do",
    items: [
      { title: "Workshops", text: "Learn to use AI well, from everyday tasks to building your own tools." },
      { title: "Projects", text: "Build something with other students, or for a researcher, business or nonprofit." },
      { title: "Speakers", text: "Hear from engineers and recruiters about what working in AI is really like." },
    ],
    bubbles: ["It works!"],
  },

  meetings: {
    heading: "Meetings",
    /**
     * The soonest one is shown large, with up to three more below. Each disappears once it's over.
     * Write them like this:
     * { start: "2027-01-22T18:00", minutes: 60, topic: "Intro to AI tools", place: "Building and room" }
     */
    list: [] as Meeting[],
    /** Optional: the regular time, such as "Every Friday at 6 PM". */
    schedule: "",
    calendarButton: "Add to calendar",
    /** Shown while no meeting is coming up. */
    none: {
      beforeFirst: "Our first meeting is coming soon. We'll post the date on Instagram.",
      afterwards: "Our next meeting is coming soon. We'll post the date on Instagram.",
      button: "Follow for the date",
      url: INSTAGRAM_URL,
    },
    bubbles: ["Save me a seat!"],
  },

  people: {
    heading: "People",
    /** Such as { name: "Full Name", role: "President" }. While this is empty, the note shows instead. */
    members: [] as Member[],
    membersNote: "We're still building our team. If you'd like to help run the club, send us an email.",
    /** The part of the note that opens a new email. It has to match the note's wording. */
    membersNoteLink: "send us an email",
    bubbles: ["Hi!"],
  },

  join: {
    heading: "Join",
    /** While this is empty, the copy button is hidden. */
    email: "washuaiclub@gmail.com",
    copyButton: "Copy email",
    /** These also appear on the opening screen. Here, the first one with an address is the big button. */
    links: [
      { label: "Mailing list", url: "" },
      { label: "Instagram", url: INSTAGRAM_URL },
      { label: "GitHub", url: "https://github.com/WashU-AI-Club" },
    ] satisfies SiteLink[],
    /** The newcomer says the first line and the group answers with the rest. */
    bubbles: ["Can I join?", "Yes!"],
  },
};

/** The page's sections in order, with the short names used in the navigation. */
export const sections: { id: string; nav: string; bubbles: string[] }[] = [
  { id: "home", nav: "Home", bubbles: [] },
  { id: "about", nav: "About", bubbles: content.about.bubbles },
  { id: "activities", nav: "Activities", bubbles: content.activities.bubbles },
  { id: "meetings", nav: "Meetings", bubbles: content.meetings.bubbles },
  { id: "people", nav: "People", bubbles: content.people.bubbles },
  { id: "join", nav: "Join", bubbles: content.join.bubbles },
];
