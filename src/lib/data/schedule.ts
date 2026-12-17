/**
 * The Stockton class schedule and the kids program.
 *
 * Both are EMPTY on purpose: the old site said only "contact us for the
 * current class schedule", and nothing here will guess at days, times or
 * ages. While they are empty, /train hides the timetable and the kids
 * block and offers "tell us when you're free" instead of a slot picker.
 *
 * TODO(client): one line per class —
 *   day · start–end · class name · who it's for · instructor
 * and three answers about kids: do you teach under-18s, from what age,
 * and are kids in their own classes or mixed in with adults?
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

export const classSchedule: ClassSlot[] = [];

export type KidsProgram = {
  minAge: number;
  maxAge?: number;
  format: "own-classes" | "mixed-with-adults";
  notes?: string;
};

/** null = not confirmed. Do not set this without the client's answer. */
export const kidsProgram: KidsProgram | null = null;

export const WEEKDAYS: Weekday[] = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export function getTrialSlots() {
  return classSchedule.filter((slot) => slot.openToTrial);
}

export function getSlotById(id: string) {
  return classSchedule.find((slot) => slot.id === id);
}
