import type { Metadata } from "next";
import Link from "next/link";
import { getAllEvents, isPast, type SeminarEvent } from "@/lib/data/events";
import { getRecordingForEvent } from "@/lib/data/products";
import { Reveal } from "@/components/motion/reveal";
import { CardTilt } from "@/components/motion/card-tilt";
import { Photo } from "@/components/ui/photo";
import { SampleBadge } from "@/components/ui/sample-badge";
import { LeadForm } from "@/components/forms/lead-form";

export const metadata: Metadata = {
  title: "Seminars & Events",
  description:
    "Seminars and open houses at New Dragons Rising in Stockton, recordings of past seminars, and how to host one at your own school.",
};

const dateParts = (iso: string) => {
  const d = new Date(iso);
  const opts = { timeZone: "America/Los_Angeles" } as const;
  return {
    month: d.toLocaleDateString("en-US", { ...opts, month: "short" }),
    day: d.toLocaleDateString("en-US", { ...opts, day: "numeric" }),
    year: d.toLocaleDateString("en-US", { ...opts, year: "numeric" }),
  };
};

function DateBlock({ event }: { event: SeminarEvent }) {
  const { month, day, year } = dateParts(event.startsAt);
  return (
    <div className="flex w-16 shrink-0 flex-col items-center border border-gold-core/50 py-2 text-center">
      <span className="text-[11px] uppercase tracking-widest text-gold-core">{month}</span>
      <span className="font-display text-2xl leading-none text-white">{day}</span>
      <span className="text-[11px] text-text-muted">{year}</span>
    </div>
  );
}

export default function SeminarsPage() {
  const events = getAllEvents();
  const upcoming = events.filter((e) => !isPast(e)).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const past = events.filter((e) => isPast(e)).sort((a, b) => b.startsAt.localeCompare(a.startsAt));

  return (
    <div>
      <section className="relative isolate overflow-hidden border-b border-white/10">
        <Photo
          src="/images/dojo/group-uniforms-mat.jpg"
          alt=""
          sizes="100vw"
          priority
          className="absolute inset-0 -z-10 rounded-none opacity-40"
          imgClassName="object-[50%_30%]"
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-black via-black/75 to-black/10" />
        <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
          <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">Seminars &amp; Events</p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl text-white sm:text-6xl">
            A whole weekend of <span className="text-gold-foil">the art</span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-text-body">
            Come to one in Stockton, watch one afterwards, or bring one to your own floor.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <section aria-labelledby="upcoming-heading">
          <h2 id="upcoming-heading" className="font-display text-2xl text-white sm:text-3xl">
            Upcoming
          </h2>
          {upcoming.length === 0 ? (
            <p className="mt-6 max-w-xl rounded-sm border border-dashed border-white/15 p-6 text-text-body">
              No dates are announced right now. The next seminar will be posted here first —
              or{" "}
              <a href="#host" className="text-white underline hover:text-gold-highlight">
                host one yourself
              </a>
              .
            </p>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              {upcoming.map((event, i) => (
                <Reveal key={event.slug} delay={i * 0.05}>
                  <Link href={`/seminars/${event.slug}`} className="block h-full">
                    <CardTilt className="flex h-full gap-5 p-6">
                      <DateBlock event={event} />
                      <div>
                        {event.sample && <SampleBadge className="mb-2" />}
                        <h3 className="font-display text-xl text-white">{event.title}</h3>
                        <p className="mt-1 text-sm text-text-muted">{event.location}</p>
                        <p className="mt-3 text-sm text-text-body">{event.description}</p>
                        <p className="mt-4 font-display text-lg text-red-highlight">
                          {event.priceUsd === 0 ? "Free" : `$${event.priceUsd}`}
                        </p>
                      </div>
                    </CardTilt>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </section>

        {past.length > 0 && (
          <section aria-labelledby="past-heading" className="mt-20">
            <h2 id="past-heading" className="font-display text-2xl text-white sm:text-3xl">
              Past events &amp; recordings
            </h2>
            <ul className="mt-8 divide-y divide-white/10 border-y border-white/10">
              {past.map((event) => {
                const recording = getRecordingForEvent(event.slug);
                return (
                  <li key={event.slug} className="flex flex-wrap items-center justify-between gap-4 py-5">
                    <div className="flex items-center gap-5">
                      <DateBlock event={event} />
                      <div>
                        {event.sample && <SampleBadge className="mb-1" />}
                        <p className="text-white">{event.title}</p>
                        <p className="text-sm text-text-muted">{event.location}</p>
                      </div>
                    </div>
                    {recording ? (
                      <Link
                        href={`/shop/${recording.slug}`}
                        className="rounded-sm border border-gold-core/60 px-4 py-2 text-sm text-white hover:border-gold-highlight hover:text-gold-highlight"
                      >
                        Watch the recording — ${recording.priceUsd}
                      </Link>
                    ) : (
                      <span className="text-sm text-text-muted">Concluded</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <section id="host" aria-labelledby="host-heading" className="mt-24 scroll-mt-24">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">For schools</p>
              <h2 id="host-heading" className="mt-3 font-display text-3xl text-white sm:text-4xl">
                Host a seminar
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-text-body">
                New Dragons Rising extends a heartfelt invitation to martial artists and
                schools worldwide to join this movement of growth and diversity. If you&rsquo;d
                like the Mestizo Method taught on your own floor, tell us about your school and
                when you have in mind.
              </p>
              <p className="mt-4 text-sm text-text-muted">
                We&rsquo;ll reply with who can come and what it involves. Sending this
                doesn&rsquo;t commit you to anything.
              </p>
            </div>
            <div className="rounded-sm border border-white/10 bg-surface p-6">
              <LeadForm
                formType="host-seminar"
                idPrefix="host"
                submitLabel="Ask About Hosting"
                successText="Thank you — we have your inquiry and will be in touch."
                fields={[
                  { name: "name", label: "Your name", required: true, autoComplete: "name" },
                  { name: "email", label: "Email", type: "email", required: true, autoComplete: "email" },
                  { name: "organization", label: "School or organization", required: true, autoComplete: "organization" },
                  { name: "location", label: "City and state / country", required: true },
                  { name: "dates", label: "Dates you have in mind" },
                  { name: "message", label: "Anything else", type: "textarea" },
                ]}
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
