/** Builds a single-event iCalendar file (RFC 5545) that Apple, Google and Outlook all accept. */
export function buildIcs(event: {
  uid: string;
  title: string;
  description?: string;
  location: string;
  start: Date;
  end: Date;
  url?: string;
}): string {
  const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const escape = (s: string) => s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");
  // Lines longer than 75 octets must be folded.
  const fold = (line: string) => line.match(/.{1,73}/g)?.join("\r\n ") ?? line;

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//New Dragons Rising//Site//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${event.uid}`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(event.start)}`,
    `DTEND:${stamp(event.end)}`,
    fold(`SUMMARY:${escape(event.title)}`),
    event.description ? fold(`DESCRIPTION:${escape(event.description)}`) : null,
    fold(`LOCATION:${escape(event.location)}`),
    event.url ? fold(`URL:${event.url}`) : null,
    "END:VEVENT",
    "END:VCALENDAR",
  ]
    .filter(Boolean)
    .join("\r\n");
}

/**
 * The instant a wall-clock time happens in Los Angeles, as a UTC Date —
 * daylight saving included — without a timezone library.
 */
export function pacificTime(date: string, time: string): Date {
  const guess = new Date(`${date}T${time}:00Z`);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(guess);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const asIfUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
  return new Date(guess.getTime() - (asIfUtc - guess.getTime()));
}
