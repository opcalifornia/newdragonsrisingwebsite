"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { getLocation } from "@/lib/data/locations";
import { useLocationChoice } from "@/lib/location-choice";
import { LocationSwitcher } from "@/components/location/location-switcher";

/** The card for training in person. Its place and link follow the location switcher above the cards. */
const IN_PERSON = {
  stockton: {
    title: "Train on the mat",
    body: "The home school: where we are, what a first class is like, and how to book one.",
  },
  sacramento: {
    title: "Train in Sacramento",
    body: "Our new location. See who it's for and request an intro class.",
  },
} as const;

const INTENTS = [
  {
    href: "/trial",
    kicker: "I'm new",
    title: "Start with free lessons",
    body: "The opening unit of the beginners course, free. No card.",
    image: "/images/dojo/student-crossed-sticks.jpg",
    alt: "A student in a cap holding two rattan sticks crossed, medals around his neck.",
    position: "object-[50%_22%]",
  },
  {
    href: "/train",
    inPerson: true,
    kicker: "I'm near Stockton",
    title: "Train on the mat",
    body: "Where we are, what a first class is like, and how to book one.",
    image: "/images/dojo/partner-drill-02.jpg",
    alt: "Two people drilling with sticks on the red mat at the dojo.",
    position: "object-center",
  },
  {
    href: "/academy",
    kicker: "I want the whole art",
    title: "Follow the Academy path",
    body: "Esgrima, with Kali and Arnis, course by course, from anywhere.",
    image: "/images/dojo/sparring-overhead.jpg",
    alt: "Two men sparring with rattan sticks, one striking from overhead.",
    position: "object-center",
  },
  {
    href: "/academy/testing",
    kicker: "I'm ready to be tested",
    title: "Earn your rank",
    body: "Submit a test on video or arrange one in person.",
    image: "/images/dojo/champion-belt.jpg",
    alt: "A student holding a championship belt and a padded stick, medals around her neck.",
    position: "object-[50%_18%]",
  },
  {
    href: "/affiliates",
    kicker: "I teach or run a school",
    title: "Bring the Method home",
    body: "Instructor certification and affiliation for outside schools.",
    image: "/images/dojo/group-uniforms-mat.jpg",
    alt: "Eight members in black uniforms posed together on the mat.",
    position: "object-center",
  },
  {
    href: "/seminars",
    kicker: "I want a weekend of it",
    title: "Attend or host a seminar",
    body: "Come to one in Stockton, or bring one to your own floor.",
    image: "/images/dojo/champions-belts.jpg",
    alt: "Two men wearing championship belts, crossing rattan sticks.",
    position: "object-[50%_30%]",
  },
] as const;

/** The homepage asks one question and sends each kind of visitor to their own front door. */
export function IntentRouter() {
  const location = getLocation(useLocationChoice());
  const intents = INTENTS.map((intent) =>
    "inPerson" in intent
      ? { ...intent, ...IN_PERSON[location.slug], href: location.href, kicker: `I'm near ${location.city}` }
      : intent,
  );

  return (
    <section aria-labelledby="intent-heading" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">Start here</p>
      <h2 id="intent-heading" className="mt-3 font-display text-3xl text-white sm:text-5xl">
        What would you like to do?
      </h2>
      <LocationSwitcher className="mt-8" label="Nearest to you" />

      <ul className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {intents.map((intent) => (
          <li key={intent.kicker}>
            <Link
              href={intent.href}
              className="group relative block overflow-hidden rounded-sm border border-white/10 transition-colors hover:border-gold-core/70"
            >
              <Photo
                src={intent.image}
                alt={intent.alt}
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="aspect-[4/3] rounded-none"
                imgClassName={`${intent.position} transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100`}
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/85 to-transparent p-5 pt-16">
                <p className="text-xs uppercase tracking-[0.2em] text-gold-highlight">{intent.kicker}</p>
                <p className="mt-1.5 flex items-center justify-between gap-3 font-display text-xl text-white">
                  {intent.title}
                  <ArrowUpRight
                    aria-hidden="true"
                    className="h-5 w-5 shrink-0 text-red-highlight transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </p>
                <p className="mt-1.5 text-sm text-text-body">{intent.body}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
