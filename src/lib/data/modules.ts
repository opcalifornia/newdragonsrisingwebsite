/**
 * Academy course catalog.
 *
 * REAL, carried over from the old site's booking pages
 * (/service-page/{esgrima-basics,kali-advanced-techniques,arnis-mastery-course}):
 * each course's title, tagline, price and description, and that Esgrima
 * Basics is a beginners course, Kali Advanced Techniques an advanced
 * class, and the Arnis course is taught "under the guidance of Grand
 * Master Rudy Torres".
 *
 * SAMPLE, for the client to replace:
 *  - every lesson outline (`outlineIsSample`) — unit and lesson titles are
 *    stand-ins shaped like a curriculum, not the real one;
 *  - `whatYouLearn` and `prerequisites` where marked;
 *  - the whole "Mestizo Method Foundations" course (`sample: true`), which
 *    the old site never listed.
 *
 * Every course so far belongs to Esgrima, which is where Kali and Arnis
 * are taught. Taekwondo and Kenpo have no online course yet: nothing is
 * listed for them and the Academy says so.
 *
 * TODO(client): real unit/lesson titles per course, who teaches each, the
 * level of the Arnis course, and which formats each is offered in.
 *
 * `poster` and `backdrop` are the client's own dojo photos, chosen for how
 * they crop. TODO(client): a still from each course's own footage, and one
 * per lesson, once it is filmed.
 */

import { showSampleData, withoutHiddenSamples } from "@/lib/sample-data";
import type { ArtSlug } from "./arts";

export type ModuleLevel = "Beginner" | "Intermediate" | "Advanced" | "Instructor";
export type ModuleFormat = "video" | "live-seminar" | "in-person";
/** The name the course is filed under within its art: Kali and Arnis sit under Esgrima. */
export type ModuleDiscipline = "Esgrima" | "Arnis" | "Kali" | "Mestizo Method" | "Taekwondo" | "Kenpo";

export type TrainingModule = {
  slug: string;
  title: string;
  tagline: string;
  /** The old site's own description of the course. */
  description?: string;
  /** Which of the dojo's arts this course belongs to (src/lib/data/arts.ts). */
  art: ArtSlug;
  discipline: ModuleDiscipline;
  level: ModuleLevel;
  format: ModuleFormat[];
  priceUsd: number;
  /** null until the client confirms who teaches it. */
  instructorSlug: string | null;
  image: { src: string; alt: string };
  /** Upright photo for the Academy's course posters and the phone billboard. */
  poster: { src: string; alt: string };
  /** Wide photo for the desktop billboard and the top of the course page. */
  backdrop: { src: string; alt: string };
  prerequisites: string[];
  whatYouLearn: string[];
  /**
   * A couple of sentences on where this discipline comes from — tone, not
   * genealogy. Grounded in publicly documented Filipino martial arts
   * history and in what the client's own site says about Grandmaster Rudy
   * Torres and the Mestizo Method. No invented names, dates or places.
   */
  heritage: string;
  /** `playbackId` is the lesson's Mux playback id (signed policy); absent until it is filmed. */
  curriculum: { title: string; lessons: { id: string; title: string; playbackId?: string }[] }[];
  /** True while the outline above is a stand-in. */
  outlineIsSample: boolean;
  /** True when the whole course is a stand-in (hidden on production). */
  sample?: boolean;
};

/**
 * The passage the client chose as the site's hook: it stands on the
 * homepage and is the heritage passage of the Kali course. Two sentences,
 * kept apart so the homepage can set the first one large.
 */
export const livingInheritance = [
  "Martial arts are older than any dojo they've ever been taught in — refined hand to hand, blade to blade, by generations who needed them to work before they ever needed to be written down.",
  "Nothing here is a technique lifted from a book; it's a living inheritance, and every practitioner who has carried it before you trusted it to you the same way it was trusted to them.",
] as const;

export const trainingModules: TrainingModule[] = [
  {
    slug: "esgrima-basics",
    title: "Esgrima Basics",
    tagline: "Master the Art of Esgrima",
    description:
      "Dive into the fundamentals of Esgrima with our comprehensive beginners course. Learn striking, blocking, and footwork techniques essential for self-defense and sports. Expertise grounded in the legacy of Grand Master Rudy Torres.",
    art: "esgrima",
    discipline: "Esgrima",
    level: "Beginner",
    format: ["video", "in-person"],
    priceUsd: 100,
    instructorSlug: null,
    image: {
      src: "/images/dojo/group-outdoor-sticks.jpg",
      alt: "New Dragons Rising students and instructors standing outdoors with rattan sticks.",
    },
    poster: {
      src: "/images/dojo/student-crossed-sticks.jpg",
      alt: "A student in a black cap and New Dragons Rising shirt holding two rattan sticks crossed, medals around his neck.",
    },
    backdrop: {
      src: "/images/dojo/partner-drill-01.jpg",
      alt: "Two students drilling with rattan sticks on the red mat.",
    },
    heritage:
      "These strikes were never confined to a training hall — they were shaped over centuries in backyards and barrios by Filipino families who needed them to survive, then handed down because survival is worth passing on. The basics you learn here are the same ones every generation of this art has started with, taught the same way: hand to hand, not page to page.",
    prerequisites: [],
    whatYouLearn: ["Striking", "Blocking", "Footwork"],
    curriculum: [
      {
        title: "Module 1 — Foundations",
        lessons: [
          { id: "stance-and-grip", title: "Stance and grip" },
          { id: "the-12-strikes", title: "The 12 strikes" },
        ],
      },
      {
        title: "Module 2 — Partner Drills",
        lessons: [
          { id: "sinawali-basics", title: "Sinawali basics" },
          { id: "controlled-sparring-intro", title: "Controlled sparring intro" },
        ],
      },
    ],
    outlineIsSample: true,
  },
  {
    slug: "arnis-mastery-course",
    title: "Arnis Mastery Course",
    tagline: "Comprehensive Foundation in Arnis",
    description:
      "Achieve mastery in Arnis through this extensive course, which covers a wide range of techniques and styles. Delve into the rich history and lineage under the guidance of Grand Master Rudy Torres.",
    art: "esgrima",
    discipline: "Arnis",
    level: "Intermediate",
    format: ["video", "live-seminar"],
    priceUsd: 200,
    instructorSlug: "rudy-torres",
    image: {
      src: "/images/dojo/group-medals.jpg",
      alt: "Five New Dragons Rising members in uniform holding up medals.",
    },
    poster: {
      src: "/images/dojo/champion-belt.jpg",
      alt: "A New Dragons Rising member holding a championship belt and a padded stick, wearing medals.",
    },
    backdrop: {
      src: "/images/dojo/sparring-overhead.jpg",
      alt: "Two members sparring with sticks on the red mat.",
    },
    heritage:
      "Arnis carries the weight of a nation behind it — declared the Philippines' official national martial art and sport by law, built on centuries of exchange between masters who had far more on the line than a rank test. Every pattern in this course descends from that lineage. You're not studying a system; you're being entrusted with one.",
    prerequisites: [],
    whatYouLearn: ["A wide range of Arnis techniques and styles", "The history and lineage of the art"],
    curriculum: [
      {
        title: "Module 1 — Footwork & Patterns",
        lessons: [
          { id: "triangle-footwork", title: "Triangle footwork" },
          { id: "pattern-combinations", title: "Pattern combinations" },
        ],
      },
      {
        title: "Module 2 — Stick & Dagger",
        lessons: [
          { id: "dagger-retention", title: "Dagger retention" },
          { id: "combined-weapon-flow", title: "Combined weapon flow" },
        ],
      },
    ],
    outlineIsSample: true,
  },
  {
    slug: "kali-advanced-techniques",
    title: "Kali Advanced Techniques",
    tagline: "Experience Kali Like Never Before",
    description:
      "Elevate your Kali skills in this advanced class, focusing on intricate weapon handling and defensive strategies. Gain insight into the global impact and cultural significance of Filipino Martial Arts.",
    art: "esgrima",
    discipline: "Kali",
    level: "Advanced",
    format: ["live-seminar", "in-person"],
    priceUsd: 150,
    instructorSlug: null,
    image: {
      src: "/images/dojo/group-uniforms-mat.jpg",
      alt: "Eight New Dragons Rising members in black uniforms posed on the red mat with sticks.",
    },
    poster: {
      src: "/images/dojo/group-blades.jpg",
      alt: "Five New Dragons Rising members in black uniforms holding training blades.",
    },
    backdrop: {
      src: "/images/dojo/partner-drill-02.jpg",
      alt: "Two students drilling, their sticks crossed high.",
    },
    heritage: livingInheritance.join(" "),
    prerequisites: [],
    whatYouLearn: ["Intricate weapon handling", "Defensive strategies"],
    curriculum: [
      {
        title: "Module 1 — Advanced Angles",
        lessons: [
          { id: "angle-combinations", title: "Angle combinations" },
          { id: "broken-rhythm-timing", title: "Broken rhythm timing" },
        ],
      },
      {
        title: "Module 2 — Disarms & Retention",
        lessons: [
          { id: "live-disarm-drills", title: "Live disarm drills" },
          { id: "retention-against-resistance", title: "Retention against resistance" },
        ],
      },
    ],
    outlineIsSample: true,
  },
  {
    slug: "mestizo-method-foundations",
    title: "Mestizo Method Foundations",
    tagline: "Where Esgrima, Kali, and Arnis converge",
    art: "esgrima",
    discipline: "Mestizo Method",
    level: "Beginner",
    format: ["in-person"],
    priceUsd: 120,
    instructorSlug: "rudy-torres",
    image: {
      src: "/images/dojo/group-blades.jpg",
      alt: "Five New Dragons Rising members in black uniforms holding training blades.",
    },
    poster: {
      src: "/images/dojo/instructor-rattan.jpg",
      alt: "An instructor in a black uniform holding rattan sticks.",
    },
    backdrop: {
      src: "/images/dojo/champions-belts.jpg",
      alt: "Two members standing with championship belts.",
    },
    heritage:
      "The Mestizo Method isn't a style someone invented — it's a lifetime Grandmaster Rudy Torres spent drawing Esgrima, Kali, and Arnis together into one coherent art, then handing it to the instructors who trained under him to carry forward. What you learn in this module descends directly from that lineage. You're not learning about it — you're joining it.",
    prerequisites: [],
    whatYouLearn: [
      "The core principles behind the Mestizo Method",
      "How Esgrima, Kali, and Arnis inform one another",
    ],
    curriculum: [
      {
        title: "Module 1 — Principles",
        lessons: [
          { id: "origins-of-the-mestizo-method", title: "Origins of the Mestizo Method" },
          { id: "cross-discipline-drilling", title: "Cross-discipline drilling" },
        ],
      },
    ],
    outlineIsSample: true,
    sample: true,
  },
];



export function getAllModules() {
  return withoutHiddenSamples(trainingModules);
}

export function getModuleBySlug(slug: string) {
  return getAllModules().find((m) => m.slug === slug);
}

/** "Esgrima" for a course filed under its art's own name, "Esgrima · Kali" for one filed under a name within it. */
export function disciplineLabel(m: Pick<TrainingModule, "discipline">, artName?: string) {
  return artName && artName !== m.discipline ? `${artName} · ${m.discipline}` : m.discipline;
}

/** A stand-in outline shows (badged) in previews and is withheld on the live site. */
export function isOutlineVisible(m: TrainingModule) {
  return !m.outlineIsSample || showSampleData;
}

export const LEVEL_ORDER: ModuleLevel[] = ["Beginner", "Intermediate", "Advanced", "Instructor"];
