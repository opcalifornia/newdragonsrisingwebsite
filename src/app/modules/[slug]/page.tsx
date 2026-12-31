import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Play } from "lucide-react";
import { getCatalog, lessonHref } from "@/lib/academy-catalog";
import { getArt } from "@/lib/data/arts";
import { disciplineLabel, getAllModules, getModuleBySlug, isOutlineVisible } from "@/lib/data/modules";
import { isFreePreviewLesson, TRIAL_MODULE_SLUG } from "@/lib/data/trial-offer";
import { getInstructorBySlug } from "@/lib/content/instructors";
import { siteConfig } from "@/lib/site-config";
import { getOptionalSession } from "@/lib/auth/dal";
import { getEnrollment } from "@/lib/db/enrollments";
import { hasAllAccess } from "@/lib/db/subscriptions";
import { enrollInModule } from "@/app/actions/enrollment";
import { isStripeConfigured } from "@/lib/stripe";
import { SampleBadge } from "@/components/ui/sample-badge";
import { InstructorPortrait } from "@/components/ui/instructor-portrait";
import { CurriculumPath } from "@/components/modules/curriculum-path";
import { EnrollButton } from "@/components/modules/enroll-button";
import { LessonList } from "@/components/academy/lesson-list";
import { ListButton } from "@/components/academy/my-list";
import { JsonLd } from "@/components/json-ld";

export function generateStaticParams() {
  return getAllModules().map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const m = getModuleBySlug(slug);
  if (!m) return {};
  return { title: m.title, description: m.description ?? m.tagline };
}

const formatLabels: Record<string, string> = {
  video: "Video",
  "live-seminar": "Live Seminar",
  "in-person": "In-Person",
};

const primary =
  "inline-flex h-[46px] items-center justify-center gap-2 rounded-sm bg-red-fill px-4 text-[15px] font-semibold text-white transition-colors hover:bg-red-press motion-reduce:transition-none";
const secondary =
  "inline-flex h-[46px] items-center justify-center gap-2 rounded-sm border border-white/25 bg-white/10 px-4 text-[15px] font-semibold text-white transition-colors hover:bg-white/20 motion-reduce:transition-none";
const label = "text-xs font-semibold uppercase tracking-[0.16em] text-text-muted";

export default async function ModuleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const m = getModuleBySlug(slug);
  if (!m) notFound();
  const instructor = m.instructorSlug ? getInstructorBySlug(m.instructorSlug) : undefined;

  const session = await getOptionalSession();
  const enrollment = session ? await getEnrollment(session.userId, slug) : null;
  const allAccess = session ? await hasAllAccess(session.userId) : false;
  const entitled = Boolean(enrollment) || allAccess;

  const showOutline = isOutlineVisible(m);
  const lessons = showOutline ? m.curriculum.flatMap((u) => u.lessons) : [];
  const completedIds = enrollment?.completedLessonIds ?? [];
  const doneCount = lessons.filter((l) => completedIds.includes(l.id)).length;
  const progress = lessons.length ? Math.round((doneCount / lessons.length) * 100) : 0;
  const upNext = lessons.find((l) => !completedIds.includes(l.id));
  const firstFree = lessons.find((l) => isFreePreviewLesson(slug, l.id));
  const others = getCatalog().filter((c) => c.slug !== slug);

  async function enrollAction() {
    "use server";
    await enrollInModule(slug);
  }

  return (
    <div className="pb-24">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Course",
          name: m.title,
          description: m.description ?? m.tagline,
          provider: { "@type": "Organization", name: siteConfig.name, sameAs: siteConfig.url },
          offers: { "@type": "Offer", price: m.priceUsd, priceCurrency: "USD", category: "Paid" },
        }}
      />

      <section>
        <div className="relative aspect-[16/10] max-h-[460px] w-full overflow-hidden sm:aspect-[21/9]">
          <Image
            src={m.backdrop.src}
            alt={m.backdrop.alt}
            fill
            preload
            sizes="100vw"
            className="object-cover object-[50%_30%] [filter:contrast(1.08)_saturate(0.82)_brightness(0.92)]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-black/55 via-transparent via-35% to-black"
          />
          <div className="absolute inset-x-0 top-0 mx-auto max-w-6xl px-4 pt-4 sm:px-6 lg:px-8">
            <Link
              href="/academy"
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/30 bg-black/60 pl-2.5 pr-4 text-sm text-white hover:border-white"
            >
              <ChevronLeft size={16} aria-hidden="true" />
              The Academy
            </Link>
          </div>
        </div>

        <div className="relative mx-auto -mt-20 max-w-6xl px-4 sm:-mt-28 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-highlight">
              {disciplineLabel(m, getArt(m.art)?.name)}
            </p>
            {m.sample && <SampleBadge label="Sample course" />}
          </div>
          <h1 className="mt-2 max-w-3xl font-display text-[clamp(1.9rem,7.4vw,3.5rem)] font-bold leading-[1.05] text-white">
            {m.title}
          </h1>
          <p className="mt-2 font-display tracking-wide text-gold-highlight">{m.tagline}</p>

          <ul className="mt-4 flex flex-wrap gap-2 text-[13px] text-text-body">
            {[
              m.level,
              m.format.map((f) => formatLabels[f]).join(" · "),
              entitled ? (enrollment ? "Enrolled" : "Included in your all-access") : `$${m.priceUsd} one time`,
              ...(firstFree && !entitled ? ["First unit free"] : []),
            ].map((fact) => (
              <li key={fact} className="rounded-sm border border-white/20 px-2 py-0.5">
                {fact}
              </li>
            ))}
          </ul>

          <div className="mt-5 flex flex-wrap gap-2.5">
            {entitled ? (
              <>
                {(upNext ?? lessons[0]) && (
                  <Link href={lessonHref(slug, (upNext ?? lessons[0]).id)} className={primary}>
                    <Play size={16} fill="currentColor" aria-hidden="true" />
                    {doneCount === 0 ? "Start the course" : upNext ? "Resume" : "Watch again"}
                  </Link>
                )}
                {enrollment?.completedAt && (
                  <Link
                    href={`/account/certificates/${slug}`}
                    className="inline-flex h-[46px] items-center justify-center rounded-sm border border-gold-core px-4 text-[15px] font-semibold text-gold-highlight transition-colors hover:bg-gold-core hover:text-black motion-reduce:transition-none"
                  >
                    View your certificate
                  </Link>
                )}
                <Link href={`/academy/testing?course=${slug}`} className={secondary}>
                  Test for this course
                </Link>
              </>
            ) : (
              <>
                {firstFree ? (
                  <Link href={lessonHref(slug, firstFree.id)} className={primary}>
                    <Play size={16} fill="currentColor" aria-hidden="true" />
                    Watch the free unit
                  </Link>
                ) : (
                  slug === TRIAL_MODULE_SLUG && (
                    <Link href="/trial" className={primary}>
                      Start with free lessons
                    </Link>
                  )
                )}
                <a href="#enroll" className={firstFree || slug === TRIAL_MODULE_SLUG ? secondary : primary}>
                  Enroll · ${m.priceUsd}
                </a>
              </>
            )}
            <ListButton slug={slug} title={m.title} />
          </div>

          {entitled && lessons.length > 0 && (
            <div className="mt-5 max-w-md">
              <p className="text-[13px] text-text-muted">
                {doneCount} of {lessons.length} lessons finished
              </p>
              <div
                className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/15"
                role="progressbar"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Course progress"
              >
                <div className="h-full rounded-full bg-red-core" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}
        </div>
      </section>

      <div className="mx-auto mt-12 grid max-w-6xl grid-cols-1 gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_1.05fr] lg:gap-14 lg:px-8">
        <div>
          {m.description && (
            <section aria-labelledby="about-heading">
              <h2 id="about-heading" className={label}>
                About this course
              </h2>
              <p className="mt-2 max-w-prose text-lg leading-relaxed text-text-body">{m.description}</p>
            </section>
          )}

          {m.whatYouLearn.length > 0 && (
            <section aria-labelledby="learn-heading" className="mt-8">
              <h2 id="learn-heading" className={label}>
                What you will learn
              </h2>
              <ul className="mt-3 space-y-2 text-text-body">
                {m.whatYouLearn.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-gold-core" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="heritage-heading" className="mt-8">
            <h2 id="heritage-heading" className={label}>
              Where this comes from
            </h2>
            <p className="mt-3 max-w-prose border-l-2 border-gold-core py-0.5 pl-4 text-[17px] leading-relaxed text-white">
              {m.heritage}
            </p>
          </section>

          <section aria-labelledby="path-heading" className="mt-8">
            <h2 id="path-heading" className={label}>
              Where this sits on the path
            </h2>
            <CurriculumPath current={m.level} />
          </section>

          {m.prerequisites.length > 0 && (
            <section aria-labelledby="prereq-heading" className="mt-6">
              <h2 id="prereq-heading" className={label}>
                Before you start
              </h2>
              <ul className="mt-3 space-y-2 text-text-body">
                {m.prerequisites.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </section>
          )}

          {instructor && (
            <section aria-labelledby="instructor-heading" className="mt-6">
              <h2 id="instructor-heading" className={label}>
                Instructor
              </h2>
              <Link href={`/instructors/${instructor.slug}`} className="mt-3 inline-flex items-center gap-3 hover:opacity-80">
                <InstructorPortrait
                  name={instructor.name}
                  image={instructor.image}
                  aspect="aspect-square"
                  sizes="48px"
                  className="w-12 rounded-full [&>span]:text-base"
                />
                <span className="text-white">{instructor.name}</span>
              </Link>
            </section>
          )}
        </div>

        <div>
          {!entitled && (
            <section
              id="enroll"
              aria-labelledby="enroll-heading"
              className="mb-10 scroll-mt-24 rounded-md border border-white/10 bg-surface p-6"
            >
              <h2 id="enroll-heading" className={label}>
                Enroll
              </h2>
              <p className="mt-2 font-display text-3xl text-red-highlight">${m.priceUsd}</p>
              <p className="mt-1 text-sm text-text-muted">One-time enrollment</p>

              {session ? (
                isStripeConfigured() ? (
                  <div className="mt-5">
                    <EnrollButton moduleSlug={slug} />
                  </div>
                ) : (
                  <form action={enrollAction}>
                    <button
                      type="submit"
                      className="mt-5 w-full rounded-sm bg-red-fill px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-red-press"
                    >
                      Enroll Now
                    </button>
                    <p className="mt-3 text-center text-xs text-text-muted">
                      Preview mode: payments aren&rsquo;t connected, so this opens the course
                      without charging. With STRIPE_SECRET_KEY set it becomes real checkout.
                    </p>
                  </form>
                )
              ) : (
                <Link
                  href={`/login?from=/modules/${slug}`}
                  className="mt-5 block w-full rounded-sm bg-red-fill px-6 py-3 text-center text-sm font-medium text-white transition-colors hover:bg-red-press"
                >
                  Log In to Enroll
                </Link>
              )}

              {slug === TRIAL_MODULE_SLUG && (
                <Link
                  href="/trial"
                  className="mt-3 block w-full rounded-sm border border-gold-core/60 px-6 py-3 text-center text-sm text-white transition-colors hover:border-gold-highlight hover:text-gold-highlight"
                >
                  Try the first unit free
                </Link>
              )}
            </section>
          )}

          <section aria-labelledby="lessons-heading">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <h2 id="lessons-heading" className={label}>
                {entitled ? "Your lessons" : "Lessons"}
              </h2>
              {m.outlineIsSample && showOutline && <SampleBadge label="Sample outline" />}
            </div>

            {showOutline ? (
              <LessonList
                course={m}
                entitled={entitled}
                completedIds={completedIds}
                upNextId={entitled && doneCount > 0 ? upNext?.id : undefined}
              />
            ) : (
              <p className="rounded-md border border-dashed border-white/15 p-5 text-text-body">
                The full lesson list is being finalised with the instructors and will be
                published here.
              </p>
            )}
          </section>
        </div>
      </div>

      {others.length > 0 && (
        <section aria-labelledby="more-heading" className="mx-auto mt-16 max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 id="more-heading" className={label}>
            More on the path
          </h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-3">
            {others.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/modules/${c.slug}`}
                  className="relative block aspect-[16/10] overflow-hidden rounded-md border border-white/10 bg-surface transition-colors hover:border-gold-core focus-visible:border-gold-core motion-reduce:transition-none"
                >
                  <Image
                    src={c.backdrop.src}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 360px, 50vw"
                    className="object-cover"
                  />
                  <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-black/10 from-20% to-black/95 to-85%" />
                  <span className="absolute inset-x-0 bottom-0 p-3">
                    <span className="block font-display text-[15px] font-semibold leading-tight text-white">{c.title}</span>
                    <span className="mt-0.5 block text-xs text-text-body">
                      {c.level} · ${c.priceUsd}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
