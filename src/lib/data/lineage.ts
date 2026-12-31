/**
 * The lineage archive: what the association has put on record, each entry
 * with where it comes from. Nothing here is inferred. There are no dates
 * because the sources give none, and no account of who Grandmaster Torres
 * himself trained under because no source says.
 *
 * TODO(client): this is the page that most needs the family. Dates, GM
 * Torres' own teachers and ranks, the story of the Torres Dojo and the
 * Menehune system, the founding of the association, photographs with
 * names and years. Add an entry for each; a `year` makes it sortable.
 */
export type ArchiveEntry = {
  id: string;
  chapter: string;
  title: string;
  body: string;
  source: { label: string; href: string };
  year?: number;
  image?: { src: string; alt: string; contain?: boolean };
};

export const lineageArchive: ArchiveEntry[] = [
  {
    id: "founder",
    chapter: "The founder",
    title: "Grandmaster Rudy Torres",
    body: "New Dragons Rising was created by Grand Master Rudy Torres. Alongside Esgrima, Kali and Arnis, his background includes mastery in Tae Kwon Do and Kenpo Karate.",
    source: { label: "David Aviles, “Discovering the Legacy of Grand Master Rudy Torres”", href: "/blog/discovering-the-legacy-of-grand-master-rudy-torres" },
    image: { src: "/images/people/rudy-torres.jpg", alt: "Grandmaster Rudy Torres standing in a black uniform with red trim." },
  },
  {
    id: "torres-dojo",
    chapter: "Before the Method",
    title: "Torres Dojo T.E.K. and the Menehune system",
    body: "The patch reads “Torres Dojo T.E.K. — Fear None, Respect All — Menehune Karate-Do”, under the flags of the Philippines and Mexico. David A. Aviles earned his 4th degree under the Menehune system with GM Torres.",
    source: { label: "The patch itself, and David A. Aviles' biography", href: "/instructors/david-aviles" },
    image: { src: "/images/heritage/torres-dojo-tek-patch.png", alt: "The Torres Dojo T.E.K. patch.", contain: true },
  },
  {
    id: "method",
    chapter: "The Method",
    title: "The Mestizo Method takes shape",
    body: "The vision of GM Torres, alongside friends, family, and fellow martial artists, led to a unique method that seamlessly integrates various martial arts disciplines, with a significant emphasis on Esgrima, Kali, and Arnis.",
    source: { label: "“Journey through the Mestizo Method”", href: "/about/mestizo-method" },
  },
  {
    id: "rudy-jr",
    chapter: "The Method",
    title: "Rudy Torres Jr.",
    body: "The Mestizo Method serves as an invitation to martial artists and schools inspired by GM Torres' son, Rudy Torres Jr., who embraced the philosophy of learning from everyone and everything. He was taken from us in a devastating accident; his spirit and contribution live on in the association.",
    source: { label: "In Memoriam: Rudy Torres Jr.", href: "/about/in-memoriam" },
  },
  {
    id: "association",
    chapter: "The association",
    title: "The American Filipino Martial Arts Association",
    body: "New Dragons Rising works in collaboration with the American Filipino Martial Arts Association, whose name the crest carries around its ring.",
    source: { label: "The association's mission statement", href: "/about" },
  },
  {
    id: "federation",
    chapter: "The association",
    title: "President of the United States Eskrima Kali Arnis Federation",
    body: "Grandmaster Rudy Torres is president of the United States Eskrima Kali Arnis Federation (USEKAF). The federation's seal gives its founding year as 2024.",
    source: { label: "The association, and the federation's seal", href: "/instructors/rudy-torres" },
    image: { src: "/brand/usekaf-seal.png", alt: "The seal of the United States Eskrima Kali Arnis Federation: two crossed rattan sticks over a shield in the stars and stripes, marked “Est. 2024”.", contain: true },
  },
  {
    id: "crest",
    chapter: "The association",
    title: "The crest",
    body: "Gold dragons coiled around a red sun and a black eagle, ringed in red. The logo and visual identity of New Dragons Rising were created by Jordan Corralejo, a green belt under Grandmaster Torres.",
    source: { label: "Jordan Corralejo's biography", href: "/instructors/jordan-corralejo" },
    image: { src: "/brand/crest-512.png", alt: "The New Dragons Rising crest.", contain: true },
  },
  {
    id: "competition",
    chapter: "On the floor",
    title: "Las Vegas grand champions",
    body: "A New Dragons Rising team achieved the “Las Vegas grand champion” title in team padded-stick competition.",
    source: { label: "Jordan Corralejo's biography", href: "/instructors/jordan-corralejo" },
    image: { src: "/images/dojo/champions-belts.jpg", alt: "Two men wearing championship belts and medals, crossing rattan sticks." },
  },
];
