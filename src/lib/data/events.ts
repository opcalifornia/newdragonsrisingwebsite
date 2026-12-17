import { withoutHiddenSamples } from "@/lib/sample-data";

/**
 * Seminars and events. The old site had no events calendar, so every
 * event here is sample data (`sample: true`) — titles, dates and prices
 * are stand-ins and are filtered out of a production deploy.
 *
 * TODO(client): real events — title, start and end time, where, price,
 * who is teaching.
 */

export type SeminarEvent = {
  slug: string;
  title: string;
  /** ISO date-time with offset; drives the Event structured data and the calendar file. */
  startsAt: string;
  endsAt: string;
  location: string;
  priceUsd: number;
  description: string;
  sample?: boolean;
};

export const events: SeminarEvent[] = [
  {
    slug: "kali-advanced-seminar-spring",
    title: "Kali Advanced Techniques Seminar",
    startsAt: "2027-04-17T10:00:00-07:00",
    endsAt: "2027-04-17T14:00:00-07:00",
    location: "New Dragons Rising, Stockton, CA",
    priceUsd: 150,
    description: "A live seminar on advanced Kali.",
    sample: true,
  },
  {
    slug: "mestizo-method-open-house",
    title: "Mestizo Method Open House",
    startsAt: "2027-05-08T11:00:00-07:00",
    endsAt: "2027-05-08T13:00:00-07:00",
    location: "New Dragons Rising, Stockton, CA",
    priceUsd: 0,
    description: "An open house introducing the Mestizo Method to new and prospective students.",
    sample: true,
  },
  {
    slug: "arnis-mastery-cohort",
    title: "Arnis Mastery Course — Winter Cohort",
    startsAt: "2025-11-14T10:00:00-08:00",
    endsAt: "2025-11-14T14:00:00-08:00",
    location: "New Dragons Rising, Stockton, CA",
    priceUsd: 200,
    description: "Foundation course in Arnis.",
    sample: true,
  },
];

export function isPast(event: SeminarEvent, now = new Date()) {
  return new Date(event.endsAt).getTime() < now.getTime();
}

export function getAllEvents() {
  return withoutHiddenSamples(events);
}

export function getEventBySlug(slug: string) {
  return getAllEvents().find((e) => e.slug === slug);
}
