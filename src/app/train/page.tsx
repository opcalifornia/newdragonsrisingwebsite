import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/lib/site-config";
import { classSchedule, getTrialSlots, kidsProgram, WEEKDAYS } from "@/lib/data/schedule";
import { getFirstClassGuide } from "@/lib/data/first-class";
import { getInstructorBySlug } from "@/lib/content/instructors";
import { Photo } from "@/components/ui/photo";
import { SampleBadge } from "@/components/ui/sample-badge";
import { TrialClassForm } from "@/components/train/trial-class-form";

export const metadata: Metadata = {
  title: "Train in Stockton",
  description:
    "Train Escrima, Arnis and Kali in person at New Dragons Rising, 2614 East Poplar Street, Stockton, CA. Book a trial class and see what a first class is like.",
};

const time12 = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
};

export default function TrainPage() {
  const { contact } = siteConfig;
  const fullAddress = `${contact.address.line1}, ${contact.address.city}, ${contact.address.state} ${contact.address.zip}`;
  const guide = getFirstClassGuide();
  const days = WEEKDAYS.map((day) => ({
    day,
    slots: classSchedule.filter((s) => s.day === day).sort((a, b) => a.start.localeCompare(b.start)),
  })).filter((d) => d.slots.length > 0);

  return (
    <div>
      <section className="relative isolate overflow-hidden border-b border-white/10">
        <Photo
          src="/images/dojo/sparring-overhead.jpg"
          alt=""
          sizes="100vw"
          priority
          className="absolute inset-0 -z-10 rounded-none opacity-45"
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-black via-black/75 to-black/10" />
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-36 lg:px-8">
          <p className="text-sm uppercase tracking-[0.3em] text-gold-core">
            {contact.address.line1} · {contact.address.city}, {contact.address.state}
          </p>
          <h1 className="mt-4 max-w-4xl font-display text-5xl leading-[1.02] text-white sm:text-7xl">
            Train in <span className="text-gold-foil">Stockton</span>
          </h1>
          <p className="mt-6 max-w-2xl text-xl leading-relaxed text-text-body">
            Red mats, rattan, and the people who built the Mestizo Method. Come and try a
            class before you decide anything.
          </p>
          <a
            href="#book"
            className="mt-9 inline-block rounded-sm bg-red-fill px-8 py-3.5 text-sm font-medium text-white shadow-[0_0_40px_-8px_rgb(228_18_9/0.8)] transition-colors hover:bg-red-press"
          >
            Book a trial class
          </a>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-[1fr_440px]">
          <div className="space-y-20">
            {days.length > 0 && (
              <section aria-labelledby="schedule-heading">
                <h2 id="schedule-heading" className="font-display text-3xl text-white">Class schedule</h2>
                <div className="mt-8 space-y-6">
                  {days.map(({ day, slots }) => (
                    <div key={day} className="grid grid-cols-1 gap-3 border-t border-white/10 pt-5 sm:grid-cols-[9rem_1fr]">
                      <h3 className="font-display text-lg text-gold-core">{day}</h3>
                      <ul className="space-y-3">
                        {slots.map((slot) => {
                          const instructor = slot.instructorSlug ? getInstructorBySlug(slot.instructorSlug) : undefined;
                          return (
                            <li key={slot.id} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                              <span className="text-white">
                                {slot.name} <span className="text-sm text-text-muted">· {slot.audience}</span>
                              </span>
                              <span className="text-sm text-text-body">
                                {time12(slot.start)} – {time12(slot.end)}
                                {instructor && <span className="text-text-muted"> · {instructor.name}</span>}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {kidsProgram && (
              <section aria-labelledby="kids-heading" className="rounded-sm border border-gold-core/40 bg-surface p-8">
                <h2 id="kids-heading" className="font-display text-3xl text-white">Kids train here too</h2>
                <p className="mt-4 text-lg text-text-body">
                  We teach students from age {kidsProgram.minAge}
                  {kidsProgram.maxAge ? ` to ${kidsProgram.maxAge}` : " up"},{" "}
                  {kidsProgram.format === "own-classes"
                    ? "in their own classes."
                    : "on the mat alongside the adults."}
                </p>
                {kidsProgram.notes && <p className="mt-3 text-text-body">{kidsProgram.notes}</p>}
              </section>
            )}

            {guide.length > 0 && (
              <section aria-labelledby="first-class-heading">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 id="first-class-heading" className="font-display text-3xl text-white">
                    Your first class
                  </h2>
                  {guide.some((g) => g.sample) && <SampleBadge label="Answers to confirm" />}
                </div>
                <p className="mt-3 text-text-muted">Everyone on the mat had a first day. Here&rsquo;s what yours looks like.</p>
                <dl className="mt-8 space-y-6">
                  {guide.map((item) => (
                    <div key={item.question} className="border-l-2 border-red-core pl-5">
                      <dt className="font-display text-lg text-white">{item.question}</dt>
                      <dd className="mt-1.5 text-text-body">{item.answer}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            <section aria-labelledby="find-heading">
              <h2 id="find-heading" className="font-display text-3xl text-white">Find us</h2>
              <address className="mt-5 space-y-1 text-lg not-italic text-text-body">
                <p className="text-white">{siteConfig.name}</p>
                <p>{fullAddress}</p>
                <p>
                  <a href={contact.phoneHref} className="hover:text-white">{contact.phone}</a>
                </p>
              </address>
              <div className="mt-6 aspect-video overflow-hidden rounded-sm border border-white/10">
                <iframe
                  title="Map to New Dragons Rising"
                  className="h-full w-full grayscale invert-[0.9]"
                  loading="lazy"
                  src={`https://www.google.com/maps?q=${encodeURIComponent(fullAddress)}&output=embed`}
                />
              </div>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(fullAddress)}`}
                className="mt-4 inline-block border-b border-gold-core pb-1 text-sm text-white hover:text-gold-highlight"
              >
                Get directions →
              </a>
            </section>

            <div className="grid grid-cols-2 gap-3">
              <Photo
                src="/images/dojo/group-uniforms-mat.jpg"
                alt="Eight members in black uniforms posed together on the red mat."
                sizes="(min-width: 1024px) 30vw, 50vw"
                className="aspect-[4/3]"
              />
              <Photo
                src="/images/dojo/partner-drill-01.jpg"
                alt="Two students drilling with sticks at the dojo."
                sizes="(min-width: 1024px) 30vw, 50vw"
                className="aspect-[4/3]"
              />
            </div>
          </div>

          <aside id="book" className="h-fit scroll-mt-24 rounded-sm border border-gold-core/40 bg-surface p-6 lg:sticky lg:top-24">
            <h2 className="font-display text-2xl text-white">Book a trial class</h2>
            <p className="mt-2 text-sm text-text-muted">
              {days.length > 0
                ? "Pick a class and we'll confirm by email."
                : "Tell us when you're free and an instructor will reply with a class time."}
            </p>
            <div className="mt-6">
              <TrialClassForm slots={getTrialSlots()} askForWhom={kidsProgram !== null} />
            </div>
            <p className="mt-5 text-center text-sm text-text-muted">
              Not near Stockton?{" "}
              <Link href="/academy" className="text-white underline hover:text-gold-highlight">
                Learn online
              </Link>
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
