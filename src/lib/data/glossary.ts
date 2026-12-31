/**
 * A working glossary of Filipino martial arts terms.
 *
 * These are general terms of the art as they are commonly used across
 * systems — not claims about how New Dragons Rising teaches any of them.
 * Spellings and meanings shift from island to island and school to
 * school; where usage genuinely varies the entry says so. The one entry
 * specific to NDR ("Mestizo Method") quotes the association's own words.
 *
 * TODO(client): have an instructor read these through and correct
 * anything the Mestizo Method uses differently.
 */
export type GlossaryTerm = {
  slug: string;
  term: string;
  also?: string[];
  definition: string;
  related?: string[];
};

export const glossary: GlossaryTerm[] = [
  {
    slug: "abecedario",
    term: "Abecedario",
    definition:
      "Literally \"the ABCs\": a system's basic strikes, practised in a fixed, numbered order so they can be drilled, called out and tested. Many systems count twelve; the angles and their numbering differ from one system to the next.",
    related: ["baston", "largo-mano"],
  },
  {
    slug: "arnis",
    term: "Arnis",
    definition:
      "One of the three names most often used for the Filipino martial arts, alongside Esgrima and Kali. It is the name written into Philippine law: Republic Act 9850, signed in 2009, declared Arnis the national martial art and sport of the Philippines.",
    related: ["esgrima", "kali"],
  },
  {
    slug: "baston",
    term: "Baston",
    also: ["olisi", "yantok"],
    definition:
      "The stick. Usually a length of rattan somewhere around 26 to 30 inches, though the preferred length depends on the system and the person holding it. It stands in for a blade in training, and is a weapon in its own right.",
    related: ["rattan", "doble-baston", "punyo"],
  },
  {
    slug: "corto",
    term: "Corto",
    also: ["corto mano"],
    definition:
      "Close range: near enough that the butt of the stick, the empty hand, elbows and grappling all come into play.",
    related: ["medio", "largo-mano", "punyo"],
  },
  {
    slug: "daga",
    term: "Daga",
    definition: "The dagger or knife, trained on its own and paired with a longer weapon.",
    related: ["espada-y-daga"],
  },
  {
    slug: "datu",
    term: "Datu",
    definition:
      "A traditional Filipino title for a chief or leader. Some martial arts organisations use it as a title of respect.",
    related: ["guro"],
  },
  {
    slug: "disarm",
    term: "Disarm",
    definition:
      "Taking the weapon out of an opponent's hand — by leverage against the thumb, by striking the hand, or by trapping the weapon against the body.",
  },
  {
    slug: "doble-baston",
    term: "Doble baston",
    definition: "Double stick: a stick in each hand.",
    related: ["sinawali", "redonda", "baston"],
  },
  {
    slug: "dumog",
    term: "Dumog",
    definition: "Filipino wrestling and grappling: off-balancing, controlling and taking an opponent down.",
    related: ["corto"],
  },
  {
    slug: "esgrima",
    term: "Esgrima",
    also: ["Escrima", "Eskrima"],
    definition:
      "Spanish for \"fencing\", and one of the three names most often used for the Filipino martial arts. New Dragons Rising uses this spelling, and teaches Kali and Arnis under it. A practitioner is an esgrimador, escrimador or eskrimador.",
    related: ["arnis", "kali"],
  },
  {
    slug: "espada-y-daga",
    term: "Espada y daga",
    definition:
      "\"Sword and dagger\": a long weapon in one hand and a short one in the other, each covering what the other leaves open.",
    related: ["daga", "doble-baston"],
  },
  {
    slug: "guro",
    term: "Guro",
    definition: "Teacher.",
    related: ["datu"],
  },
  {
    slug: "hubud-lubud",
    term: "Hubud-lubud",
    also: ["hubad-lubad"],
    definition:
      "Roughly \"tie and untie\": a close-range partner drill that cycles the same exchange over and over, building sensitivity to pressure and timing.",
    related: ["corto", "sumbrada"],
  },
  {
    slug: "kali",
    term: "Kali",
    definition:
      "One of the three names most often used for the Filipino martial arts, and the one heard most in the United States. It is often associated with blade-first systems. Where the word comes from is genuinely debated.",
    related: ["arnis", "esgrima"],
  },
  {
    slug: "largo-mano",
    term: "Largo mano",
    definition:
      "\"Long hand\": long range, where only the tip of the weapon reaches and the nearest target is usually the opponent's weapon hand.",
    related: ["medio", "corto"],
  },
  {
    slug: "medio",
    term: "Medio",
    definition:
      "Middle range: close enough for the stick to reach the body and for the free hand to check the opponent's weapon.",
    related: ["largo-mano", "corto"],
  },
  {
    slug: "mestizo-method",
    term: "Mestizo Method",
    definition:
      "New Dragons Rising's own method. In the association's words: a unique method \"which seamlessly integrates various martial arts disciplines, with a significant emphasis on Esgrima, Kali, and Arnis.\"",
    related: ["esgrima", "kali", "arnis"],
  },
  {
    slug: "padded-stick",
    term: "Padded stick",
    definition:
      "A foam-covered stick used for contact sparring and for padded-stick competition, where full-speed exchanges can be scored without rattan's consequences.",
    related: ["baston"],
  },
  {
    slug: "panantukan",
    term: "Panantukan",
    definition: "The empty-hand striking side of the Filipino arts, sometimes called Filipino boxing.",
    related: ["dumog"],
  },
  {
    slug: "punyo",
    term: "Punyo",
    definition: "The butt end of the stick, below the grip. A close-range striking surface and a hook for traps and disarms.",
    related: ["corto", "disarm"],
  },
  {
    slug: "rattan",
    term: "Rattan",
    definition:
      "A climbing palm whose cane is light, dense and fibrous. It frays rather than splintering when it fails, which is why it is the standard training stick.",
    related: ["baston"],
  },
  {
    slug: "redonda",
    term: "Redonda",
    definition:
      "\"Round\": a continuous, circular double-stick pattern in which both sticks strike along the same side before the pattern turns over.",
    related: ["doble-baston", "sinawali"],
  },
  {
    slug: "sinawali",
    term: "Sinawali",
    definition:
      "Double-stick weaving patterns. The name comes from sawali, woven split-bamboo matting, after the crossing lines the two sticks draw.",
    related: ["doble-baston", "redonda"],
  },
  {
    slug: "solo-baston",
    term: "Solo baston",
    definition: "Single stick, with the other hand free to check, trap and strike.",
    related: ["baston", "doble-baston"],
  },
  {
    slug: "sumbrada",
    term: "Sumbrada",
    definition:
      "A counter-for-counter partner drill: each side blocks and answers in turn, in a repeating cycle that can be sped up, broken and varied.",
    related: ["hubud-lubud"],
  },
];

export function getGlossaryTerm(slug: string) {
  return glossary.find((t) => t.slug === slug);
}
