import { getAllLocations, getLocation, type LocationSlug, type TrainingLocation } from "./locations";

/**
 * Class schedules and kids programs live on each location in
 * ./locations.ts; this file holds their shapes and the helpers that read
 * them. Slot ids must be unique across every location, because a
 * calendar link carries only the id.
 */

export type Weekday =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";

export type ClassSlot = {
  id: string;
  day: Weekday;
  /** 24-hour "HH:MM", Pacific time. */
  start: string;
  end: string;
  name: string;
  audience: string;
  instructorSlug?: string;
  /** Whether a first-timer can book this class as their trial. */
  openToTrial: boolean;
};

export type KidsProgram = {
  minAge: number;
  maxAge?: number;
  format: "own-classes" | "mixed-with-adults";
  notes?: string;
};

export const WEEKDAYS: Weekday[] = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

/** A location's week, grouped by day in order, with empty days left out. */
export function getWeek(location: LocationSlug) {
  const { schedule } = getLocation(location);
  return WEEKDAYS.map((day) => ({
    day,
    slots: schedule.filter((s) => s.day === day).sort((a, b) => a.start.localeCompare(b.start)),
  })).filter((d) => d.slots.length > 0);
}

export function getTrialSlots(location: LocationSlug) {
  return getLocation(location).schedule.filter((slot) => slot.openToTrial);
}

export function getSlotById(id: string): { slot: ClassSlot; location: TrainingLocation } | undefined {
  for (const location of getAllLocations()) {
    const slot = location.schedule.find((s) => s.id === id);
    if (slot) return { slot, location };
  }
  return undefined;
}

export const time12 = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
};
