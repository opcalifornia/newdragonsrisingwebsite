import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getAllModules, getModuleBySlug } from "@/lib/data/modules";
import { isFreePreviewLesson } from "@/lib/data/trial-offer";
import { getInstructorBySlug } from "@/lib/content/instructors";
import { showSampleData } from "@/lib/sample-data";
import { siteConfig } from "@/lib/site-config";
import { getOptionalSession } from "@/lib/auth/dal";
import { getEnrollment, computeProgress } from "@/lib/db/enrollments";
import { hasAllAccess } from "@/lib/db/subscriptions";
import { enrollInModule } from "@/app/actions/enrollment";
import { isStripeConfigured } from "@/lib/stripe";
import { grantPlayback, isVideoConfigured, type VideoGrant } from "@/lib/video";
import { Photo } from "@/components/ui/photo";
import { SampleBadge } from "@/components/ui/sample-badge";
import { InstructorPortrait } from "@/components/ui/instructor-portrait";
import { RattanDivider } from "@/components/ui/rattan-divider";
import { CurriculumPath } from "@/components/modules/curriculum-path";
import { CurriculumChecklist } from "@/components/modules/curriculum-checklist";
import { LessonPlayer } from "@/components/modules/lesson-player";
import { EnrollButton } from "@/components/modules/enroll-button";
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

  const lessons = m.curriculum.flatMap((u) => u.lessons);
  const progress = enrollment ? computeProgress(enrollment, lessons.length) : 0;
  // A stand-in outline is shown in previews (badged) and withheld on the live site.
  const showOutline = !m.outlineIsSample || showSampleData;

  // Mint playback only for what this viewer may watch: everything if
  // entitled, otherwise just the free-preview lessons.
  const grants: Record<string, VideoGrant> = {};
  for (const lesson of lessons) {
    if (!lesson.playbackId) continue;
    if (!entitled && !isFreePreviewLesson(slug, lesson.id)) continue;
    const grant = await grantPlayback(lesson.playbackId);
    if (grant) grants[lesson.id] = grant;
  }
  const videoConnected = isVideoConfigured();
  const freeLessons = lessons.filter((l) => isFreePreviewLesson(slug, l.id));

  async function enrollAction() {
    "use server";
    await enrollInModule(slug);
  }

  return (
    <div>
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

      <section className="relative isolate overflow-hidden border-b border-white/10">
        <Photo
          src={m.image.src}
          alt=""
          sizes="100vw"
          priority
          className="absolute inset-0 -z-10 rounded-none opacity-35"
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-black via-black/75 to-black/10" />
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">
              {m.discipline} · <span className="text-gold-core">{m.level}</span>
            </p>
            {m.sample && <SampleBadge label="Sample course" />}
          </div>
          <h1 className="mt-3 max-w-3xl font-display text-4xl text-white sm:text-6xl">{m.title}</h1>
          <p className="mt-4 text-xl text-text-body">{m.tagline}</p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-[1fr_380px]">
          <div>
            {m.description && (
              <p className="text-lg leading-relaxed text-text-body">{m.description}</p>
            )}

            <div className="mt-10">
              <RattanDivider className="ml-0 max-w-[6rem]" />
              <p className="mt-6 max-w-xl font-display text-lg italic leading-relaxed text-white/90 sm:text-xl">
                &ldquo;{m.heritage}&rdquo;
              </p>
            </div>

            <div className="mt-12">
              <p className="text-xs uppercase tracking-wider text-text-muted">Where this sits on the path</p>
              <CurriculumPath current={m.level} />
            </div>

            {m.whatYouLearn.length > 0 && (
              <section className="mt-10">
                <h2 className="font-display text-2xl text-white">What you&rsquo;ll learn</h2>
                <ul className="mt-5 space-y-3 text-text-body">
                  {m.whatYouLearn.map((item) => (
                    <li key={item} className="flex gap-3">
                      <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-red-fill" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="mt-12">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-2xl text-white">
                  {entitled ? "Your lessons" : "Course outline"}
                </h2>
                {m.outlineIsSample && showOutline && <SampleBadge label="Sample outline" />}
              </div>

              {!showOutline ? (
                <p className="mt-5 rounded-sm border border-dashed border-white/15 p-5 text-text-body">
                  The full lesson list is being finalised with the instructors and will be
                  published here.
                </p>
              ) : entitled ? (
                <div className="mt-5">
                  <CurriculumChecklist
                    moduleSlug={slug}
                    curriculum={m.curriculum}
                    initialCompletedLessonIds={enrollment?.completedLessonIds ?? []}
                    grants={grants}
                    videoConnected={videoConnected}
                  />
                </div>
              ) : (
                <>
                  {freeLessons[0] && (
                    <div className="mt-5">
                      <p className="mb-3 text-sm text-gold-core">Free preview</p>
                      <LessonPlayer
                        lessonTitle={freeLessons[0].title}
                        grant={grants[freeLessons[0].id]}
                        state={
                          grants[freeLessons[0].id]
                            ? "ready"
                            : videoConnected
                              ? "not-filmed"
                              : "not-connected"
                        }
                      />
                    </div>
                  )}
                  <div className="mt-5 space-y-4">
                    {m.curriculum.map((unit) => (
                      <div key={unit.title} className="rounded-sm border border-surface-border p-5">
                        <p className="font-medium text-white">{unit.title}</p>
                        <ul className="mt-2 space-y-1.5 text-sm text-text-muted">
                          {unit.lessons.map((lesson) => (
                            <li key={lesson.id} className="flex items-center gap-3">
                              <span>{lesson.title}</span>
                              {isFreePreviewLesson(slug, lesson.id) && (
                                <Link
                                  href="/trial"
                                  className="rounded-full border border-gold-core px-2 py-0.5 text-xs text-gold-highlight transition-colors hover:bg-gold-core hover:text-black"
                                >
                                  Free
                                </Link>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </section>

            {m.prerequisites.length > 0 && (
              <section className="mt-12">
                <h2 className="font-display text-2xl text-white">Prerequisites</h2>
                <ul className="mt-4 space-y-2 text-text-body">
                  {m.prerequisites.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          <aside className="h-fit rounded-sm border border-white/10 bg-surface p-6 lg:sticky lg:top-24">
            {entitled ? (
              <div>
                <p className="text-xs uppercase tracking-wider text-gold-core">
                  {enrollment ? "Enrolled" : "Included in your all-access"}
                </p>
                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className="text-white">Your progress</span>
                  <span className="text-text-muted">{progress}%</span>
                </div>
                <div
                  className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-border"
                  role="progressbar"
                  aria-valuenow={progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Course progress"
                >
                  <div className="h-full rounded-full bg-red-fill" style={{ width: `${progress}%` }} />
                </div>
                {enrollment?.completedAt && (
                  <Link
                    href={`/account/certificates/${slug}`}
                    className="mt-5 block rounded-sm border border-gold-core px-4 py-2.5 text-center text-sm text-gold-highlight transition-colors hover:bg-gold-core hover:text-black"
                  >
                    View your certificate
                  </Link>
                )}
                <Link
                  href={`/academy/testing?course=${slug}`}
                  className="mt-3 block rounded-sm border border-white/20 px-4 py-2.5 text-center text-sm text-white transition-colors hover:border-white"
                >
                  Test for this course
                </Link>
              </div>
            ) : (
              <>
                <p className="font-display text-3xl text-red-highlight">${m.priceUsd}</p>
                <p className="mt-1 text-sm text-text-muted">One-time enrollment</p>

                {session ? (
                  isStripeConfigured() ? (
                    <div className="mt-6">
                      <EnrollButton moduleSlug={slug} />
                    </div>
                  ) : (
                    <form action={enrollAction}>
                      <button
                        type="submit"
                        className="mt-6 w-full rounded-sm bg-red-fill px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-red-press"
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
                    className="mt-6 block w-full rounded-sm bg-red-fill px-6 py-3 text-center text-sm font-medium text-white transition-colors hover:bg-red-press"
                  >
                    Log In to Enroll
                  </Link>
                )}

                {freeLessons.length > 0 && (
                  <Link
                    href="/trial"
                    className="mt-3 block w-full rounded-sm border border-gold-core/60 px-6 py-3 text-center text-sm text-white transition-colors hover:border-gold-highlight hover:text-gold-highlight"
                  >
                    Try the first unit free
                  </Link>
                )}
              </>
            )}

            <dl className="mt-6 space-y-5 border-t border-white/10 pt-6 text-sm">
              <div>
                <dt className="text-text-muted">Format</dt>
                <dd className="mt-1 text-white">{m.format.map((f) => formatLabels[f]).join(" · ")}</dd>
              </div>
              {instructor && (
                <div>
                  <dt className="text-text-muted">Instructor</dt>
                  <dd>
                    <Link
                      href={`/instructors/${instructor.slug}`}
                      className="mt-3 flex items-center gap-3 hover:opacity-80"
                    >
                      <InstructorPortrait
                        name={instructor.name}
                        image={instructor.image}
                        aspect="aspect-square"
                        sizes="48px"
                        className="w-12"
                      />
                      <span className="text-white">{instructor.name}</span>
                    </Link>
                  </dd>
                </div>
              )}
            </dl>
          </aside>
        </div>
      </div>
    </div>
  );
}
