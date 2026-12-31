import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/motion/reveal";

export const metadata: Metadata = {
  title: "Join",
  description:
    "Three ways to join New Dragons Rising: train in person in Stockton or Sacramento, learn online through the Academy, or affiliate your school.",
};

/**
 * Three doors, not three priced tiers. Membership prices and what each
 * level includes were never on the old site and haven't been supplied,
 * so this page routes people to the right place instead of listing
 * features nobody has confirmed.
 *
 * TODO(client): membership options and prices for Stockton and for
 * Sacramento — they belong on /train and /sacramento once known.
 */
const WAYS = [
  {
    href: "/train",
    kicker: "In person",
    title: "Train in Stockton or Sacramento",
    body: "Join the classes at the home school on East Poplar Street in Stockton, or at the new Sacramento location. Start with a trial class.",
    cta: "Book a trial class",
    image: "/images/dojo/partner-drill-02.jpg",
    alt: "Two people drilling with sticks on the red mat at the dojo.",
  },
  {
    href: "/academy",
    kicker: "From anywhere",
    title: "Join the Academy",
    body: "Study Esgrima, with Kali and Arnis, course by course online. The first unit is free.",
    cta: "See the Academy",
    image: "/images/dojo/student-crossed-sticks.jpg",
    alt: "A student holding two rattan sticks crossed, medals around his neck.",
  },
  {
    href: "/affiliates",
    kicker: "Schools and instructors",
    title: "Affiliate or certify",
    body: "Bring the Mestizo Method to your own school, or be certified to teach it.",
    cta: "See the program",
    image: "/images/dojo/group-uniforms-mat.jpg",
    alt: "Eight members in black uniforms posed together on the mat.",
  },
] as const;

export default function JoinPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <Reveal>
        <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">Join</p>
        <h1 className="mt-3 font-display text-4xl text-white sm:text-6xl">
          Join <span className="text-gold-foil">New Dragons Rising</span>
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-text-body">
          Explore the rich heritage of Filipino martial arts. Join us to learn, practice, and
          master Esgrima, Arnis, and Kali.
        </p>
      </Reveal>

      <ul className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {WAYS.map((way, i) => (
          <li key={way.href}>
            <Reveal delay={i * 0.06}>
              <Link
                href={way.href}
                className="group block overflow-hidden rounded-sm border border-white/10 bg-surface transition-colors hover:border-gold-core/70"
              >
                <Photo
                  src={way.image}
                  alt={way.alt}
                  sizes="(min-width: 1024px) 33vw, 100vw"
                  className="aspect-[4/3] rounded-none"
                  imgClassName="object-[50%_25%] transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
                <div className="p-7">
                  <p className="text-xs uppercase tracking-[0.2em] text-gold-core">{way.kicker}</p>
                  <h2 className="mt-2 font-display text-2xl text-white">{way.title}</h2>
                  <p className="mt-3 text-text-body">{way.body}</p>
                  <span className="mt-6 inline-flex items-center gap-2 border-b border-gold-core pb-1 text-sm text-white group-hover:text-gold-highlight">
                    {way.cta}
                    <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            </Reveal>
          </li>
        ))}
      </ul>

      <p className="mt-14 text-center text-text-muted">
        Not sure which is you?{" "}
        <Link href="/contact" className="text-white underline hover:text-gold-highlight">
          Ask us
        </Link>{" "}
        or{" "}
        <Link href="/trial" className="text-white underline hover:text-gold-highlight">
          start with the free lessons
        </Link>
        .
      </p>
    </div>
  );
}
