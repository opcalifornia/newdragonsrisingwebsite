import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getFaq } from "@/lib/data/faq";
import { getAllLocations } from "@/lib/data/locations";
import { getTrialOffer } from "@/lib/data/trial-offer";
import { getInstructorBySlug } from "@/lib/content/instructors";
import { showSampleData } from "@/lib/sample-data";
import { Photo } from "@/components/ui/photo";
import { SampleBadge } from "@/components/ui/sample-badge";
import { RattanDivider } from "@/components/ui/rattan-divider";
import { TrialForm } from "@/components/trial/trial-form";
import { FaqList } from "@/components/faq-list";

export const metadata: Metadata = {
  title: "Start Free",
  description:
    "Begin the Mestizo Method with a free unit of Esgrima Basics and a five-day email challenge — real lessons from the New Dragons Rising curriculum, no card required.",
};

export default function TrialPage() {
  const offer = getTrialOffer();
  if (!offer) notFound();

  const { module: m, freeUnit, freeLessons, lockedUnits, lockedLessonCount } = offer;
  const instructor = m.instructorSlug ? getInstructorBySlug(m.instructorSlug) : undefined;
  // Lesson names belong to the sample outline until the real curriculum is supplied.
  const named = showSampleData || !m.outlineIsSample;
  const unitName = named ? freeUnit.title : "the opening unit";
  const places = [
    { value: "online", label: "Online, from anywhere", city: null },
    ...getAllLocations().map((l) => ({ value: l.slug, label: `In person in ${l.city}`, city: l.city })),
  ];
  const questions = getFaq().find((g) => g.id === "starting")?.items ?? [];
  // Each of these is true of how the offer works; none is a promise about a class.
  const reassurances = [
    "Free. No card, and it does not expire.",
    ...(m.level === "Beginner" ? ["Starts from zero: it is the opening unit of the beginners course."] : []),
    "Opens on this page the moment you sign up.",
  ];

  return (
    <div>
      <section className="relative isolate overflow-hidden border-b border-white/10">
        <Photo
          src="/images/dojo/student-crossed-sticks.jpg"
          alt=""
          sizes="100vw"
          priority
          className="absolute inset-0 -z-10 rounded-none opacity-30"
          imgClassName="object-[50%_20%]"
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-black via-black/75 to-black/10" />
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <p className="text-sm uppercase tracking-[0.3em] text-gold-core">Start free</p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl leading-[1.05] text-white sm:text-6xl">
            Your first lessons, <span className="text-gold-foil">on the house</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-text-body">
            Take <span className="text-white">{unitName}</span> of{" "}
            <span className="text-white">{m.title}</span> — free, in full. Not a preview reel or a
            sales pitch: the same opening unit every New Dragons Rising student works through.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-[1fr_420px]">
          <div>
            <RattanDivider className="ml-0 max-w-[6rem]" />
            <p className="mt-6 max-w-xl font-display text-lg italic leading-relaxed text-white/90">
              &ldquo;{m.heritage}&rdquo;
            </p>

            <section className="mt-14">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-2xl text-white">What you get, free</h2>
                {named && m.outlineIsSample && <SampleBadge label="Sample lesson names" />}
              </div>

              {named ? (
                <ul className="mt-5 space-y-3">
                  {freeLessons.map((lesson, i) => (
                    <li key={lesson.id} className="flex items-center gap-4 rounded-sm border border-surface-border p-4">
                      <span className="font-display text-lg text-gold-core">{String(i + 1).padStart(2, "0")}</span>
                      <span className="text-white">{lesson.title}</span>
                      <span className="ml-auto rounded-full border border-gold-core px-3 py-1 text-xs text-gold-highlight">
                        Free
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-5 text-text-body">
                  The {freeLessons.length} lessons that open {m.title}: striking, blocking and
                  footwork from the ground up.
                </p>
              )}

              <div className="mt-6 rounded-sm border border-white/10 bg-surface p-5">
                <p className="text-white">Plus the five-day challenge</p>
                <p className="mt-1 text-sm text-text-muted">
                  One short email a day for five days: your two lessons, the words of the art,
                  where it comes from, and what to do next. Unsubscribe from any of them.
                </p>
              </div>

              {named && lockedUnits.length > 0 && (
                <>
                  <p className="mt-8 text-sm text-text-muted">
                    Then, if you want the rest of {m.title} (${m.priceUsd}, one-time —{" "}
                    {lockedLessonCount} more {lockedLessonCount === 1 ? "lesson" : "lessons"}):
                  </p>
                  <ul className="mt-4 space-y-2">
                    {lockedUnits.flatMap((unit) =>
                      unit.lessons.map((lesson) => (
                        <li
                          key={lesson.id}
                          className="flex items-center gap-4 rounded-sm border border-dashed border-surface-border p-4 text-text-muted"
                        >
                          <span className="font-display text-lg">—</span>
                          <span>{lesson.title}</span>
                        </li>
                      )),
                    )}
                  </ul>
                </>
              )}
            </section>

            <section className="mt-14">
              <h2 className="font-display text-2xl text-white">What happens after you sign up</h2>
              <ol className="mt-5 space-y-4 text-text-body">
                <li className="flex gap-4">
                  <span className="font-display text-lg text-gold-core">01</span>
                  <span>Your lessons unlock on this page straight away — nothing to wait for.</span>
                </li>
                <li className="flex gap-4">
                  <span className="font-display text-lg text-gold-core">02</span>
                  <span>Day one of the challenge lands in your inbox. Work at your own pace; there&rsquo;s no clock and no card on file.</span>
                </li>
                <li className="flex gap-4">
                  <span className="font-display text-lg text-gold-core">03</span>
                  <span>If it lands, carry on into the full course — or come put it to work on the floor with us in Stockton or Sacramento.</span>
                </li>
              </ol>
            </section>

            {questions.length > 0 && (
              <section aria-labelledby="trial-questions" className="mt-14">
                <h2 id="trial-questions" className="mb-4 font-display text-2xl text-white">
                  Questions people ask first
                </h2>
                <FaqList items={questions} />
                <Link
                  href="/faq"
                  className="mt-5 inline-block border-b border-gold-core pb-0.5 text-sm text-white hover:text-gold-highlight"
                >
                  All questions →
                </Link>
              </section>
            )}
          </div>

          <aside className="h-fit lg:sticky lg:top-24">
            <div className="rounded-sm border border-gold-core/40 bg-surface p-6">
              <p className="font-display text-2xl text-white">{named ? freeUnit.title : "The opening unit"}</p>
              <p className="mt-1 text-sm text-text-muted">
                {freeLessons.length} {freeLessons.length === 1 ? "lesson" : "lessons"} from {m.title} · {m.level}
              </p>

              <ul className="mt-5 space-y-2 text-sm text-text-body">
                {reassurances.map((line) => (
                  <li key={line} className="flex gap-3">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-gold-core" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 border-t border-surface-border pt-6">
                <TrialForm
                  moduleSlug={m.slug}
                  moduleTitle={m.title}
                  unitTitle={named ? freeUnit.title : "the opening unit"}
                  lessons={named ? freeLessons : []}
                  places={places}
                />
              </div>

              {instructor && (
                <div className="mt-6 border-t border-surface-border pt-6">
                  <p className="text-sm text-text-muted">Taught by</p>
                  <Link href={`/instructors/${instructor.slug}`} className="mt-1 block text-sm text-white hover:text-gold-highlight">
                    {instructor.name}
                  </Link>
                </div>
              )}
            </div>

            <p className="mt-6 text-center text-sm text-text-muted">
              Rather start in person?{" "}
              <Link href="/train" className="text-white underline hover:text-gold-highlight">
                Book a trial class in Stockton
              </Link>{" "}
              or{" "}
              <Link href="/sacramento" className="text-white underline hover:text-gold-highlight">
                request an intro class in Sacramento
              </Link>
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
