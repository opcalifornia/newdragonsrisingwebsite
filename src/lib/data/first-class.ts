import { withoutHiddenSamples } from "@/lib/sample-data";

/**
 * The first-class guide: the questions a nervous beginner actually has.
 *
 * Every answer below is a SENSIBLE DEFAULT, not something the dojo has
 * told us — so each is marked `sample` and is withheld from a production
 * deploy until an instructor confirms or rewrites it.
 *
 * TODO(client): confirm or correct each answer (uniform? loaner sticks?
 * sparring on day one? where to park?), then remove `sample: true`.
 */
export type FirstClassItem = { question: string; answer: string; sample?: boolean };

const items: FirstClassItem[] = [
  {
    question: "What do I wear?",
    answer: "Clothes you can move in — a T-shirt and athletic pants are fine. You don't need a uniform to try a class.",
    sample: true,
  },
  {
    question: "What do I bring?",
    answer: "Water. If you have your own sticks, bring them; if you don't, we'll lend you a pair.",
    sample: true,
  },
  {
    question: "When should I arrive?",
    answer: "Ten minutes early, so there's time to meet the instructor and tell them about any injuries.",
    sample: true,
  },
  {
    question: "Will I have to spar?",
    answer: "Not on your first day. A first class is basics — how to stand, how to hold the stick, how to move.",
    sample: true,
  },
  {
    question: "Do I need to be in shape first?",
    answer: "No. You get in shape by training, not before it. Go at your own pace and say so if you need a breather.",
    sample: true,
  },
];

export function getFirstClassGuide() {
  return withoutHiddenSamples(items);
}
