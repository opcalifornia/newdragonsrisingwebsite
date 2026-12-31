import { siteConfig } from "@/lib/site-config";
import type { ArtSlug } from "./arts";
import type { ClassSlot, KidsProgram } from "./schedule";

/**
 * Where New Dragons Rising trains in person. One record per city; the
 * schedule, first-class guide, contact page, structured data, footer and
 * lead routing all read from here.
 *
 * Stockton is the home school under Grandmaster Rudy Torres. Sacramento
 * is the dojo's second location, an expansion of the same school — not
 * a separate brand and not marketed around any one person.
 *
 * Anything not yet supplied is `null` or an empty list with a
 * TODO(client). The pages show an honest "to be announced" in its place
 * (badged TODO in previews) and nothing here is guessed.
 */
export const LOCATION_SLUGS = ["stockton", "sacramento"] as const;
export type LocationSlug = (typeof LOCATION_SLUGS)[number];
export const DEFAULT_LOCATION: LocationSlug = "stockton";

export function isLocationSlug(value: unknown): value is LocationSlug {
  return typeof value === "string" && (LOCATION_SLUGS as readonly string[]).includes(value);
}

export type TrainingLocation = {
  slug: LocationSlug;
  city: string;
  region: string;
  /** The page for training here. */
  href: string;
  /** How the location is described next to its name. */
  descriptor: string;
  /** Who heads the school here, as named on the site. */
  head: { name: string; title: string; instructorSlug: string } | null;
  /** Which of the dojo's arts are taught here (src/lib/data/arts.ts). */
  arts: ArtSlug[];
  /** Slugs from content/instructors of the people who teach here. */
  instructorSlugs: string[];
  /**
   * Who receives this location's signups. A point of contact for
   * enrollment, shown as that and never presented as an instructor.
   */
  enrollmentContact: { name: string; role: string } | null;
  address: { venue?: string; line1: string; zip: string } | null;
  geo: { latitude: number; longitude: number } | null;
  phone: { display: string; href: string } | null;
  /** An address the public can write to. Lead notifications are routed separately (src/lib/lead-routing.ts). */
  publicEmail: string | null;
  schedule: ClassSlot[];
  kidsProgram: KidsProgram | null;
  /** The first class here is free. Only set true when the dojo has said so. */
  introClassFree: boolean;
};

const locations: Record<LocationSlug, TrainingLocation> = {
  stockton: {
    slug: "stockton",
    city: "Stockton",
    region: "CA",
    href: "/train",
    descriptor: "Home school",
    head: { name: "Rudy Torres", title: "Grandmaster", instructorSlug: "rudy-torres" },
    // From the client: Torres Dojo T.E.K. teaches Esgrima, Taekwondo and Kenpo.
    arts: ["esgrima", "taekwondo", "kenpo"],
    // TODO(client): which instructors teach in Stockton, once the Sacramento roster is known.
    instructorSlugs: [],
    enrollmentContact: null,
    // The association's own contact details (site-config) are the home school's.
    address: { line1: siteConfig.contact.address.line1, zip: siteConfig.contact.address.zip },
    // TODO(client): confirm the map pin for the Stockton dojo (latitude, longitude).
    geo: null,
    phone: { display: siteConfig.contact.phone, href: siteConfig.contact.phoneHref },
    publicEmail: siteConfig.contact.email,
    /**
     * EMPTY on purpose: the old site said only "contact us for the current
     * class schedule". While it is empty the timetable is hidden and the
     * booking form asks "when are you free?" instead of offering slots.
     * TODO(client): one line per Stockton class —
     *   day · start–end · class name · who it's for · instructor · open to first-timers?
     */
    schedule: [],
    // TODO(client): does Stockton teach under-18s, from what age, own classes or mixed?
    kidsProgram: null,
    // TODO(client): is a first class in Stockton free? Until confirmed the page says "trial class" and no price.
    introClassFree: false,
  },
  sacramento: {
    slug: "sacramento",
    city: "Sacramento",
    region: "CA",
    href: "/sacramento",
    descriptor: "New location",
    // TODO(client): who heads and who teaches the Sacramento classes (names, ranks, and a bio and photo for each).
    head: null,
    // TODO(client): does Sacramento also teach Taekwondo and Kenpo? Until confirmed, only Esgrima is named there.
    arts: ["esgrima"],
    instructorSlugs: [],
    enrollmentContact: { name: "O.P. Scurrah", role: "Sacramento enrollment" },
    // TODO(client): Sacramento training address — venue name, street address and ZIP.
    address: null,
    // TODO(client): map pin for the Sacramento address (latitude, longitude).
    geo: null,
    // TODO(client): a public phone number for Sacramento, if there should be one.
    phone: null,
    // TODO(client): a public email for Sacramento, if there should be one. (Signups already reach O.P. through SACRAMENTO_LEADS_EMAIL.)
    publicEmail: null,
    // TODO(client): Sacramento class days and times —
    //   day · start–end · class name · who it's for · instructor · open to first-timers?
    schedule: [],
    // TODO(client): does Sacramento teach under-18s, from what age, own classes or mixed?
    kidsProgram: null,
    // Stated by the client when the location was added: the Sacramento intro class is free.
    introClassFree: true,
  },
};

export function getLocation(slug: LocationSlug): TrainingLocation {
  return locations[slug];
}

export function getAllLocations(): TrainingLocation[] {
  return LOCATION_SLUGS.map((slug) => locations[slug]);
}

/** "2614 East Poplar Street, Stockton, CA 95205", or null while the address is unknown. */
export function formatAddress(location: TrainingLocation): string | null {
  if (!location.address) return null;
  return `${location.address.line1}, ${location.city}, ${location.region} ${location.address.zip}`;
}

/** "Stockton, CA" */
export function cityLine(location: TrainingLocation): string {
  return `${location.city}, ${location.region}`;
}
