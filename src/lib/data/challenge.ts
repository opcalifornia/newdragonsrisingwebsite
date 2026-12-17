import { siteConfig } from "@/lib/site-config";
import { showSampleData } from "@/lib/sample-data";
import { getTrialOffer } from "./trial-offer";

/**
 * The five-day email challenge that follows a free-lessons signup.
 *
 * It teaches nothing by email — it has no technique to invent. Each day
 * is a short note that sends the reader to something that already exists
 * on the site: the two free lessons, the glossary, the lineage, and then
 * the choice of what to do next.
 *
 * TODO(client): once the free lessons are filmed, an instructor should
 * rewrite each note in their own voice.
 */
export type ChallengeDay = {
  day: number;
  subject: string;
  heading: string;
  body: string[];
  cta: { label: string; path: string };
};

export function getChallengeDays(): ChallengeDay[] {
  const offer = getTrialOffer();
  const moduleTitle = offer?.module.title ?? "the Academy";
  const modulePath = offer ? `/modules/${offer.module.slug}` : "/academy";
  // Lesson names are part of the sample outline until the real curriculum is in.
  const named = offer && (showSampleData || !offer.module.outlineIsSample);
  const [first, second] = named ? offer.freeLessons : [];

  return [
    {
      day: 1,
      subject: "Day 1 — your first lesson is open",
      heading: first ? `Start here: ${first.title}` : "Start here",
      body: [
        `Welcome to ${siteConfig.name}. Your free lessons from ${moduleTitle} are unlocked.`,
        "Today is only the first one. Watch it once straight through, then again with a stick — or a rolled-up magazine — in your hand.",
      ],
      cta: { label: "Open the first lesson", path: modulePath },
    },
    {
      day: 2,
      subject: "Day 2 — the second lesson",
      heading: second ? second.title : "The second lesson",
      body: [
        "Yesterday's lesson is the ground this one stands on. Run through it once more before you start.",
        "Ten minutes today is worth more than an hour on Sunday.",
      ],
      cta: { label: "Open the second lesson", path: modulePath },
    },
    {
      day: 3,
      subject: "Day 3 — the words of the art",
      heading: "Learn the names",
      body: [
        "Escrima, Arnis, Kali. Baston, punyo, sinawali. The arts carry their history in their vocabulary — Spanish, Tagalog, Cebuano and more, layered on top of each other.",
        "Today, read through the glossary. You'll hear every one of these words on the mat.",
      ],
      cta: { label: "Read the glossary", path: "/glossary" },
    },
    {
      day: 4,
      subject: "Day 4 — where this comes from",
      heading: "The Mestizo Method",
      body: [
        "What you've been practising has a lineage: Grandmaster Rudy Torres, his son Rudy Torres Jr., and the friends, family and fellow martial artists who built the Mestizo Method with them.",
        "Today, read their story.",
      ],
      cta: { label: "Read the story", path: "/about/mestizo-method" },
    },
    {
      day: 5,
      subject: "Day 5 — what comes next",
      heading: "Keep going",
      body: [
        "Five days in. You've done both free lessons, you know the vocabulary, and you know whose art this is.",
        `From here there are two ways forward: carry on through the rest of ${moduleTitle} online, or come and train with us in Stockton or Sacramento.`,
      ],
      cta: { label: "See the Academy", path: "/academy" },
    },
  ];
}

export const CHALLENGE_LENGTH = 5;
