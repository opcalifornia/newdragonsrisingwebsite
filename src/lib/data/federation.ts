/**
 * The United States Eskrima Kali Arnis Federation, of which Grandmaster
 * Rudy Torres is president. Everything here was supplied by the client:
 * the name and the founding year are as written on the federation's seal,
 * and the presidency is the client's statement. The federation spells its
 * own name "Eskrima"; that is a proper name and is left as it is.
 *
 * TODO(client): the federation's website, a sentence or two on what it
 * does, since when Grandmaster Torres has been president, and how New
 * Dragons Rising stands to it (member school? founding school?). Until
 * then the site says only what is below.
 */
export const federation = {
  name: "United States Eskrima Kali Arnis Federation",
  short: "USEKAF",
  established: 2024,
  president: "Grandmaster Rudy Torres",
  url: null as string | null,
  seal: {
    src: "/brand/usekaf-seal.png",
    alt: "The seal of the United States Eskrima Kali Arnis Federation: two crossed rattan sticks over a shield in the stars and stripes, marked “Est. 2024”.",
  },
} as const;
