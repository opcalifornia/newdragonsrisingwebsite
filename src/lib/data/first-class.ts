import { withoutHiddenSamples } from "@/lib/sample-data";
import type { LocationSlug } from "./locations";

/**
 * The first-class guide: the questions a nervous beginner actually has.
 *
 * "What do I bring?", "When should I arrive?" and "Will I have to spar?"
 * are in the dojo's own words, supplied by the client. The other two are
 * still SENSIBLE DEFAULTS, not something the dojo has told us — so each
 * is marked `sample` and is withheld from a production deploy until an
 * instructor confirms or rewrites it.
 *
 * TODO(client): confirm or correct "What do I wear?" (is a uniform
 * needed to try a class?) and "Do I need to be in shape first?", then
 * remove `sample: true`. Also: where to park.
 *
 * The same answers are shown for every location until someone says a
 * city differs. To give one city its own answer, add `only: ["sacramento"]`
 * to an item (and `only: ["stockton"]` to the one it replaces).
 * TODO(client): anything about a first class that is different in
 * Sacramento (where to park, which door, what to bring).
 */
export type FirstClassItem = {
  question: string;
  answer: string;
  sample?: boolean;
  /** Leave out for an answer that holds everywhere. */
  only?: LocationSlug[];
};

const items: FirstClassItem[] = [
  {
    question: "What do I wear?",
    answer: "Clothes you can move in — a T-shirt and athletic pants are fine. You don't need a uniform to try a class.",
    sample: true,
  },
  {
    question: "What do I bring?",
    answer: "Water, yourself and the willingness to be a better you.",
  },
  {
    question: "When should I arrive?",
    answer: "Fifteen minutes early, so there's time to meet the instructor and for a brief orientation.",
  },
  {
    question: "Will I have to spar?",
    answer: "Not on your first day. Your first class will consist of the basics and fundamentals of our system.",
  },
  {
    question: "Do I need to be in shape first?",
    answer: "No. You get in shape by training, not before it. Go at your own pace and say so if you need a breather.",
    sample: true,
  },
];

export function getFirstClassGuide(location: LocationSlug) {
  return withoutHiddenSamples(items).filter((item) => !item.only || item.only.includes(location));
}
