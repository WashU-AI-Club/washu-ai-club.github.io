/** One club meeting. Times are St. Louis time, whatever time zone the visitor is in. */
export interface Meeting {
  /** Year-month-day, then a 24-hour time: "2027-01-22T18:00" is 6 PM on January 22. */
  start: string;
  minutes: number;
  topic: string;
  place: string;
}

const TIME_ZONE = "America/Chicago";

/* Meeting times are handled as if they were UTC, so no visitor's own time zone can shift them. */
const asDate = (time: string) => new Date(`${time}Z`);
const asTime = (date: Date) => date.toISOString().slice(0, 16);
const endOf = ({ start, minutes }: Meeting) => asTime(new Date(asDate(start).getTime() + minutes * 60_000));

/**
 * Returns the meetings that haven't ended yet, soonest first.
 *
 * @param meetings The meetings, in any order.
 * @param now The current moment.
 * @returns The meetings still to come.
 */
export function upcomingMeetings(meetings: Meeting[], now = new Date()): Meeting[] {
  // Swedish dates are written like ISO ones, so they compare correctly as text.
  const local = now.toLocaleString("sv-SE", { timeZone: TIME_ZONE }).replace(" ", "T").slice(0, 16);
  return meetings.filter((meeting) => endOf(meeting) > local).sort((a, b) => a.start.localeCompare(b.start));
}

/** Writes a meeting's date and time, such as "Friday, Jan 22, 6:00 PM". */
export function longDate({ start }: Meeting): string {
  return asDate(start).toLocaleString("en-US", {
    timeZone: "UTC",
    weekday: "long",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** Writes a meeting's date, such as "Jan 22". */
export function shortDate({ start }: Meeting): string {
  return asDate(start).toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "numeric" });
}

/** Names the calendar file for a meeting, such as "meeting-2027-01-22-1800.ics". */
export function calendarFile({ start }: Meeting): string {
  return `meeting-${start.replace("T", "-").replace(":", "")}.ics`;
}

const escapeText = (text: string) => text.replace(/[\\;,]/g, "\\$&").replace(/\n/g, "\\n");
const stamp = (time: string) => `${time.replace(/[-:]/g, "")}00`;

/**
 * Writes the calendar file for a meeting, in the iCalendar format that calendar apps open.
 *
 * @param meeting The meeting.
 * @param club The club's name.
 * @param url The club's website.
 * @returns The file's contents.
 */
export function calendarEvent(meeting: Meeting, club: string, url: string): string {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//${club}//Website//EN`,
    "BEGIN:VTIMEZONE",
    `TZID:${TIME_ZONE}`,
    "BEGIN:STANDARD",
    "DTSTART:20071104T020000",
    "RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU",
    "TZOFFSETFROM:-0500",
    "TZOFFSETTO:-0600",
    "END:STANDARD",
    "BEGIN:DAYLIGHT",
    "DTSTART:20070311T020000",
    "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU",
    "TZOFFSETFROM:-0600",
    "TZOFFSETTO:-0500",
    "END:DAYLIGHT",
    "END:VTIMEZONE",
    "BEGIN:VEVENT",
    `UID:${calendarFile(meeting)}@${new URL(url).host}`,
    `DTSTAMP:${stamp(meeting.start)}Z`,
    `DTSTART;TZID=${TIME_ZONE}:${stamp(meeting.start)}`,
    `DTEND;TZID=${TIME_ZONE}:${stamp(endOf(meeting))}`,
    `SUMMARY:${escapeText(`${club}: ${meeting.topic}`)}`,
    `LOCATION:${escapeText(meeting.place)}`,
    `URL:${url}/#meetings`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
