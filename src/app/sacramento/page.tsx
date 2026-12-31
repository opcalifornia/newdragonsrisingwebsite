import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/lib/site-config";
import { artsLine } from "@/lib/data/arts";
import { getLocation } from "@/lib/data/locations";
import { getTrialSlots } from "@/lib/data/schedule";
import { locationBreadcrumb } from "@/lib/structured-data";
import { Photo } from "@/components/ui/photo";
import { TodoBadge } from "@/components/ui/todo-badge";
import { JsonLd } from "@/components/json-ld";
import { TrialClassForm } from "@/components/train/trial-class-form";
import { LocationSwitcher } from "@/components/location/location-switcher";
import { ClassSchedule, FindUs, FirstClassGuide, KidsBlock } from "@/components/location/location-sections";

const sacramento = getLocation("sacramento");
const intro = sacramento.introClassFree ? "free intro class" : "intro class";

export const metadata: Metadata = {
  title: "Filipino Martial Arts in Sacramento, CA",
  description: `${siteConfig.name} is expanding from its home school in Stockton to Sacramento: ${artsLine(sacramento.arts)} taught through the Mestizo Method founded by Grandmaster Rudy Torres. Request a ${intro}.`,
  alternates: { canonical: "/sacramento" },
  openGraph: {
    title: `${siteConfig.name} in Sacramento`,
    description: `${artsLine(sacramento.arts)} in Sacramento, through the Mestizo Method. Request a ${intro}.`,
    url: "/sacramento",
  },
};

/**
 * The recruiting page for the second location. It sells the school and
 * its lineage, not a person: the Sacramento enrollment contact is named
 * once, beside the form, as who the request goes to.
 *
 * The four "who it's for" cards describe kinds of visitor. They promise
 * nothing about ages, prices or class levels, none of which is known yet.
 */
const AUDIENCES = [
  {
    title: "You've never trained",
    body: "The path starts with the fundamentals of Esgrima, the beginner course in the Academy. That is where a new student begins.",
  },
  {
    title: "You've trained before",
    body: "The Mestizo Method integrates Esgrima, Kali and Arnis with other disciplines. What you already know has a place in it.",
  },
  {
    title: "You're learning online",
    body: "Working through the Academy from the Sacramento area? This is where you put it to work with a partner in front of you.",
  },
  {
    title: "Stockton is too far",
    body: "The same school and the same method, without the drive to Stockton.",
  },
];

export default function SacramentoPage() {
  const trialSlots = getTrialSlots("sacramento");
  const contact = sacramento.enrollmentContact;

  return (
    <div>
      <JsonLd data={locationBreadcrumb(sacramento)} />

      <section className="relative isolate overflow-hidden border-b border-white/10">
        <Photo
          src="/images/dojo/partner-drill-01.jpg"
          alt=""
          sizes="100vw"
          priority
          className="absolute inset-0 -z-10 rounded-none opacity-45"
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-black via-black/75 to-black/10" />
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-36 lg:px-8">
          <p className="text-sm uppercase tracking-[0.3em] text-gold-core">
            New location · {sacramento.city}, California
          </p>
          <h1 className="mt-4 max-w-4xl font-display text-5xl leading-[1.02] text-white sm:text-7xl">
            Train in <span className="text-gold-foil">Sacramento</span>
          </h1>
          <p className="mt-6 max-w-2xl text-xl leading-relaxed text-text-body">
            {siteConfig.name} is expanding from its home school in Stockton to Sacramento.
            {artsLine(sacramento.arts)}, taught through the Mestizo Method founded by
            Grandmaster Rudy Torres.
          </p>
          <div className="mt-9 flex flex-col gap-4 sm:flex-row">
            <a
              href="#intro"
              className="rounded-sm bg-red-fill px-8 py-3.5 text-center text-sm font-medium text-white shadow-[0_0_40px_-8px_rgb(228_18_9/0.8)] transition-colors hover:bg-red-press"
            >
              Request a {intro}
            </a>
            <Link
              href="/about/lineage"
              className="rounded-sm border border-gold-core/60 px-8 py-3.5 text-center text-sm font-medium text-white transition-colors hover:border-gold-highlight hover:text-gold-highlight"
            >
              See the lineage
            </Link>
          </div>
        </div>
      </section>

      <div className="border-b border-white/10 bg-surface/60">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <LocationSwitcher page="sacramento" />
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-[1fr_440px]">
          <div className="min-w-0 space-y-20">
            <section aria-labelledby="who-heading">
              <h2 id="who-heading" className="font-display text-3xl text-white">Who it&rsquo;s for</h2>
              <ul className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
                {AUDIENCES.map((audience) => (
                  <li key={audience.title} className="rounded-sm border border-white/10 bg-surface p-6">
                    <h3 className="font-display text-xl text-white">{audience.title}</h3>
                    <p className="mt-2 text-text-body">{audience.body}</p>
                  </li>
                ))}
              </ul>
            </section>

            <FirstClassGuide location={sacramento} heading="What a first class looks like" />

            <ClassSchedule location={sacramento} />
            <KidsBlock location={sacramento} />

            <section aria-labelledby="lineage-heading">
              <h2 id="lineage-heading" className="font-display text-3xl text-white">
                One school, one lineage
              </h2>
              <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-[11rem_1fr] sm:items-start">
                <figure>
                  <Photo
                    src="/images/people/rudy-torres.jpg"
                    alt="Grandmaster Rudy Torres standing in a black uniform with red trim."
                    sizes="(min-width: 640px) 11rem, 60vw"
                    className="aspect-[3/4] max-w-[14rem]"
                    imgClassName="object-top"
                    plain
                  />
                  <figcaption className="mt-3 text-sm text-text-muted">
                    Grandmaster Rudy Torres, founder
                  </figcaption>
                </figure>
                <div className="space-y-4 text-lg leading-relaxed text-text-body">
                  <p>
                    {siteConfig.name} was created by Grandmaster Rudy Torres. With friends,
                    family and fellow martial artists he shaped the Mestizo Method, which
                    integrates Esgrima, Kali and Arnis into one practice.
                  </p>
                  <p>
                    Stockton is the home school, under the Grandmaster. Sacramento is the
                    same dojo in a second city: one association, one method, one lineage.
                  </p>
                  <p className="flex flex-wrap items-center gap-3 text-base text-text-muted">
                    Who teaches in Sacramento will be announced with the schedule.
                    <TodoBadge what="Sacramento instructors" />
                  </p>
                  <p className="flex flex-wrap gap-x-8 gap-y-3 pt-2 text-sm">
                    <Link href="/about/lineage" className="border-b border-gold-core pb-1 text-white hover:text-gold-highlight">
                      Read the lineage →
                    </Link>
                    <Link href="/about/mestizo-method" className="border-b border-gold-core pb-1 text-white hover:text-gold-highlight">
                      The Mestizo Method →
                    </Link>
                    <Link href="/instructors" className="border-b border-gold-core pb-1 text-white hover:text-gold-highlight">
                      The instructors →
                    </Link>
                  </p>
                </div>
              </div>
            </section>

            <FindUs location={sacramento} />

            <figure>
              <div className="grid grid-cols-2 gap-3">
                <Photo
                  src="/images/dojo/group-blades.jpg"
                  alt="Five members in black uniforms holding training blades."
                  sizes="(min-width: 1024px) 30vw, 50vw"
                  className="aspect-[4/3]"
                  imgClassName="object-[50%_20%]"
                />
                <Photo
                  src="/images/dojo/champions-belts.jpg"
                  alt="Two men wearing championship belts, crossing rattan sticks."
                  sizes="(min-width: 1024px) 30vw, 50vw"
                  className="aspect-[4/3]"
                  imgClassName="object-[50%_30%]"
                />
              </div>
              <figcaption className="mt-3 flex flex-wrap items-center gap-3 text-sm text-text-muted">
                Photographed at the home school in Stockton.
                <TodoBadge what="Sacramento photos" />
              </figcaption>
            </figure>
          </div>

          <aside id="intro" className="h-fit scroll-mt-24 rounded-sm border border-gold-core/40 bg-surface p-6 lg:sticky lg:top-24">
            <h2 className="font-display text-2xl text-white">Request a {intro}</h2>
            <p className="mt-2 text-sm text-text-muted">
              {trialSlots.length > 0
                ? "Pick a class and we'll confirm by email."
                : "Leave your details and say when you're usually free. You'll hear back with the first class that fits."}
            </p>
            {contact && (
              <p className="mt-3 text-sm text-text-body">
                Your request goes straight to {contact.name}, who handles enrollment for
                Sacramento.
              </p>
            )}
            <div className="mt-6">
              <TrialClassForm
                location="sacramento"
                slots={trialSlots}
                askForWhom={sacramento.kidsProgram !== null}
                submitLabel={sacramento.introClassFree ? "Request My Free Intro Class" : "Request My Intro Class"}
                replyFrom={contact ? contact.name.split(" ")[0] : "We"}
              />
            </div>
            <p className="mt-5 text-center text-sm text-text-muted">
              Closer to Stockton?{" "}
              <Link href="/train" className="text-white underline hover:text-gold-highlight">
                Train at the home school
              </Link>
              . Not near either?{" "}
              <Link href="/academy" className="text-white underline hover:text-gold-highlight">
                Learn online
              </Link>
              .
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
