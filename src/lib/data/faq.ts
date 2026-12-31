import { showSampleData } from "@/lib/sample-data";
import { artNames, underLine } from "./arts";
import { getFirstClassGuide } from "./first-class";
import { DEFAULT_LOCATION, formatAddress, getAllLocations } from "./locations";
import { getAllModules } from "./modules";
import { getTrialOffer } from "./trial-offer";

/**
 * Questions people ask before they sign up, in one place.
 *
 * Every answer is assembled from facts the site already holds (course
 * names and prices, addresses, how the free unit, certificates and
 * testing work) so it cannot drift from them. Nothing here describes
 * what a class is like in person: those answers are the dojo's to give,
 * live in the first-class guide (`first-class.ts`), and stay marked
 * `sample` there, hidden on the live site, until an instructor
 * confirms them.
 *
 * TODO(client): the questions students really ask (age limits, kids,
 * what gear to buy, how often to train), with your answers.
 */
export type FaqItem = {
  question: string;
  answer: string;
  /** An optional place to read more. */
  link?: { label: string; href: string };
  sample?: boolean;
};

export type FaqGroup = { id: string; title: string; items: FaqItem[] };

function listOf(parts: string[]) {
  if (parts.length <= 1) return parts.join("");
  return `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}

export function getFaq(): FaqGroup[] {
  const offer = getTrialOffer();
  const courses = getAllModules().filter((m) => !m.sample);
  const locations = getAllLocations();
  const cities = listOf(locations.map((l) => l.city));
  const [home, ...others] = locations;
  const homeAddress = formatAddress(home);

  const start: FaqItem[] = offer
    ? [
        ...(offer.module.level === "Beginner"
          ? [
              {
                question: "Do I need any experience?",
                answer: `No. ${offer.module.title} is a beginners course, and its opening unit is free.`,
                link: { label: "Start free", href: "/trial" },
              },
            ]
          : []),
        {
          question: "Is the free unit really free?",
          answer:
            "Yes. No card, and it does not expire. You leave a name and an email, and the lessons open on the page straight away.",
        },
        {
          question: "What happens after the free lessons?",
          answer: `Nothing you didn't ask for. If you tick the box, five short emails arrive over five days, and each one has a link to stop them. After that you can buy the rest of ${offer.module.title} ($${offer.module.priceUsd}, one time), or come and train in person in ${cities}.`,
        },
        {
          question: "Which course should I start with?",
          answer: `${offer.module.title}. It is the one with the free unit, and the Academy lists the rest in order after it.`,
          link: { label: "See the path", href: `/academy#${offer.module.art}` },
        },
      ]
    : [];

  const academy: FaqItem[] = [
    {
      question: "How much do the courses cost?",
      answer: `${listOf(courses.map((m) => `${m.title} is $${m.priceUsd}`))}. Each is a one-time payment for that course.`,
      link: { label: "Browse the Academy", href: "/academy" },
    },
    {
      question: "Can I get a refund?",
      answer:
        "No. All sales are final, which is why the opening unit is free: try it before you pay. The one exception is a physical item that arrives damaged, defective or different from what you ordered.",
      link: { label: "Refund Policy", href: "/legal/refund-policy" },
    },
    {
      question: "Can I watch on my phone?",
      answer:
        "Yes. Lessons play in the browser on a phone, tablet or computer. There is no app to install.",
    },
    {
      question: "Do I get a certificate?",
      answer:
        "Yes. Finish every lesson in a course and a certificate with your name, the course and the date appears in your account, ready to print.",
    },
    {
      question: "How does rank testing work?",
      answer: `Film your test and send in the link, or arrange to test in person in ${home.city}. An instructor reviews every submission and writes back.`,
      link: { label: "How testing works", href: "/academy/testing" },
    },
  ];

  const inPerson: FaqItem[] = [
    {
      question: "Where do you train?",
      answer: [
        homeAddress
          ? `The home school is at ${homeAddress}.`
          : `The home school is in ${home.city}; its address is to be announced.`,
        ...others.map((l) => {
          const address = formatAddress(l);
          return address
            ? `There is also a school in ${l.city}, at ${address}.`
            : `${l.city} is the newest location; its address is to be announced.`;
        }),
      ].join(" "),
    },
    {
      question: "How do I book a first class?",
      answer:
        "Use the form on your city's page and say when you are free. You will get a reply with a class that fits.",
      link: { label: `Train in ${home.city}`, href: home.href },
    },
    ...getFirstClassGuide(DEFAULT_LOCATION).map((item) => ({
      question: item.question,
      answer: item.answer,
      sample: item.sample,
    })),
  ];

  const art: FaqItem[] = [
    {
      question: "What do you teach?",
      answer:
        `${artNames()}. ${underLine()} Esgrima is the dojo's Filipino martial art, taught through the Mestizo Method founded by Grandmaster Rudy Torres.`,
      link: { label: "The arts", href: "/arts" },
    },
    {
      question: "What do the words mean?",
      answer:
        "The glossary explains the terms you will hear in class and in the lessons, in plain language.",
      link: { label: "Glossary", href: "/glossary" },
    },
  ];

  return [
    { id: "starting", title: "Starting out", items: start },
    { id: "academy", title: "The Academy online", items: academy },
    { id: "in-person", title: "Training in person", items: inPerson },
    { id: "the-art", title: "The art", items: art },
  ]
    .map((group) => ({ ...group, items: group.items.filter((item) => showSampleData || !item.sample) }))
    .filter((group) => group.items.length > 0);
}
