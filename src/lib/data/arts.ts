/**
 * The arts New Dragons Rising teaches, and how they are grouped.
 *
 * From the client (the old site never spelled this out): the home school
 * is Torres Dojo T.E.K. and teaches Esgrima, Taekwondo and Kenpo. Kali
 * and Arnis are taught under Esgrima, not beside it. The Academy rows,
 * the art pages, the class pages, the menus and the sign-up form all
 * read this list, so the grouping lives in one place.
 *
 * `what` is one plain sentence of general knowledge about the art. It is
 * not a description of how the dojo teaches it: that is the dojo's to
 * give.
 *
 * TODO(client), for Taekwondo and for Kenpo:
 *   - a few sentences on the art as New Dragons Rising teaches it;
 *   - who teaches it, and whether Sacramento offers it;
 *   - the online course, if there is to be one (title, level, price);
 *   - a photo of it being taught (the pictures below are general dojo
 *     photos, not of that art).
 * TODO(client): confirm T.E.K. stands for Taekwondo, Esgrima, Kenpo. The
 * site says only that the dojo teaches the three.
 */
export const ART_SLUGS = ["esgrima", "taekwondo", "kenpo"] as const;
export type ArtSlug = (typeof ART_SLUGS)[number];

export type ArtBranch = {
  /** Anchor on the art's page. */
  slug: string;
  name: string;
  /** Slug of its entry in the glossary. */
  glossary: string;
  /** Its own Stockton class page. */
  classPage: string;
};

export type Art = {
  slug: ArtSlug;
  name: string;
  /** Other spellings people search for. */
  alsoSpelled: string[];
  /** Names taught under this art. */
  branches: ArtBranch[];
  /** One sentence on what the art is; for Esgrima the glossary carries it instead. */
  what: string | null;
  glossary: string | null;
  /** What the association's own material says that bears on this art. */
  fromTheAssociation: string;
  classPage: string;
  image: { src: string; alt: string };
  /** True when the picture is a general dojo photo rather than one of this art. */
  imageIsGeneral: boolean;
};

const rudyBackground =
  "From the association's history: Grand Master Rudy Torres's background includes mastery in Tae Kwon Do and Kenpo Karate, alongside the Filipino arts.";

export const arts: Art[] = [
  {
    slug: "esgrima",
    name: "Esgrima",
    alsoSpelled: ["Escrima", "Eskrima"],
    branches: [
      { slug: "kali", name: "Kali", glossary: "kali", classPage: "/classes/kali-stockton" },
      { slug: "arnis", name: "Arnis", glossary: "arnis", classPage: "/classes/arnis-stockton" },
    ],
    what: null,
    glossary: "esgrima",
    fromTheAssociation:
      "From the association: the Mestizo Method \"seamlessly integrates various martial arts disciplines, with a significant emphasis on Esgrima, Kali, and Arnis\".",
    classPage: "/classes/esgrima-stockton",
    image: {
      src: "/images/dojo/partner-drill-01.jpg",
      alt: "Two students drilling stick against padded stick on the mat.",
    },
    imageIsGeneral: false,
  },
  {
    slug: "taekwondo",
    name: "Taekwondo",
    alsoSpelled: ["Tae Kwon Do"],
    branches: [],
    what: "A Korean martial art built on kicking and footwork, practised around the world and an Olympic sport since 2000.",
    glossary: null,
    fromTheAssociation: rudyBackground,
    classPage: "/classes/taekwondo-stockton",
    image: {
      src: "/images/dojo/group-uniforms-mat.jpg",
      alt: "Members of the dojo in uniform, together on the mat.",
    },
    imageIsGeneral: true,
  },
  {
    slug: "kenpo",
    name: "Kenpo",
    alsoSpelled: ["Kempo", "Kenpo Karate"],
    branches: [],
    what: "A striking art. The name is the Japanese reading of the Chinese quanfa, \"fist method\", and in the United States it is often taught as Kenpo Karate.",
    glossary: null,
    fromTheAssociation: rudyBackground,
    classPage: "/classes/kenpo-stockton",
    image: {
      src: "/images/dojo/group-medals.jpg",
      alt: "Members of the dojo together, wearing medals.",
    },
    imageIsGeneral: true,
  },
];

export function getArts() {
  return arts;
}

export function getArt(slug: string) {
  return arts.find((a) => a.slug === slug);
}

const listOf = (names: string[]) =>
  names.length <= 1 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;

/** "Esgrima, Taekwondo and Kenpo" */
export function artNames() {
  return listOf(arts.map((a) => a.name));
}

/**
 * The arts taught somewhere, as a phrase: "Esgrima, Taekwondo and Kenpo",
 * or "Esgrima, with Kali and Arnis" where a single art stands alone.
 */
export function artsLine(slugs: readonly ArtSlug[] = ART_SLUGS) {
  const taught = arts.filter((a) => slugs.includes(a.slug));
  if (taught.length === 1 && taught[0].branches.length > 0) {
    return `${taught[0].name}, with ${listOf(taught[0].branches.map((b) => b.name))}`;
  }
  return listOf(taught.map((a) => a.name));
}

/** "Kali and Arnis are taught under Esgrima." — empty when no art has names under it. */
export function underLine() {
  return arts
    .filter((a) => a.branches.length > 0)
    .map((a) => `${listOf(a.branches.map((b) => b.name))} are taught under ${a.name}.`)
    .join(" ");
}

/** Every name an art answers to: its own, and those taught under it. */
export function namesUnder(art: Art) {
  return [art.name, ...art.branches.map((b) => b.name)];
}

const squash = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");

/**
 * Whether a person's listed disciplines include this art, under any of
 * its spellings or the names taught under it ("Tae Kwon Do", "Arnis Kali").
 */
export function listsArt(disciplines: string[], art: Art) {
  const names = [...namesUnder(art), ...art.alsoSpelled].map(squash);
  return disciplines.map(squash).some((d) => names.some((n) => d.includes(n)));
}
