import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Lock } from "lucide-react";
import { lessonHref } from "@/lib/academy-catalog";
import { getModuleBySlug, isOutlineVisible } from "@/lib/data/modules";
import { isFreePreviewLesson } from "@/lib/data/trial-offer";
import { getOptionalSession } from "@/lib/auth/dal";
import { getEnrollment } from "@/lib/db/enrollments";
import { hasAllAccess } from "@/lib/db/subscriptions";
import { grantPlayback, isVideoConfigured } from "@/lib/video";
import { SampleBadge } from "@/components/ui/sample-badge";
import { LessonPlayer } from "@/components/modules/lesson-player";
import { FinishButton } from "@/components/academy/finish-button";
import { LessonList } from "@/components/academy/lesson-list";

type Params = Promise<{ slug: string; lesson: string }>;

/** The lesson and where it sits, or null when the course, its public outline or the lesson doesn't exist. */
function findLesson(slug: string, lessonId: string) {
  const course = getModuleBySlug(slug);
  if (!course || !isOutlineVisible(course)) return null;
  const flat = course.curriculum.flatMap((unit, u) =>
    unit.lessons.map((lesson, l) => ({ lesson, unit: u + 1, number: l + 1 })),
  );
  const at = flat.findIndex((entry) => entry.lesson.id === lessonId);
  if (at === -1) return null;
  return { course, ...flat[at], next: flat[at + 1]?.lesson, firstFree: flat.find((e) => isFreePreviewLesson(slug, e.lesson.id))?.lesson };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug, lesson: lessonId } = await params;
  const found = findLesson(slug, lessonId);
  if (!found) return {};
  return {
    title: `${found.lesson.title} · ${found.course.title}`,
    description: `Unit ${found.unit}, lesson ${found.number} of ${found.course.title}.`,
    // A lesson page is a player, and most are behind enrollment: the course page is the one to index.
    robots: { index: false },
  };
}

const primary =
  "inline-flex h-[46px] items-center justify-center gap-2 rounded-sm bg-red-fill px-4 text-[15px] font-semibold text-white transition-colors hover:bg-red-press motion-reduce:transition-none";
const secondary =
  "inline-flex h-[46px] items-center justify-center gap-2 rounded-sm border border-white/25 bg-white/10 px-4 text-[15px] font-semibold text-white transition-colors hover:bg-white/20 motion-reduce:transition-none";

export default async function LessonPage({ params }: { params: Params }) {
  const { slug, lesson: lessonId } = await params;
  const found = findLesson(slug, lessonId);
  if (!found) notFound();
  const { course, lesson, unit, number, next, firstFree } = found;

  const session = await getOptionalSession();
  const enrollment = session ? await getEnrollment(session.userId, slug) : null;
  const allAccess = session ? await hasAllAccess(session.userId) : false;
  const entitled = Boolean(enrollment) || allAccess;
  const free = isFreePreviewLesson(slug, lessonId);
  const canWatch = entitled || free;

  // Playback is minted only for a lesson this viewer may watch.
  const grant = canWatch && lesson.playbackId ? await grantPlayback(lesson.playbackId) : null;
  // TODO(client): the lesson's own still, once it is filmed.
  const poster = (unit + number) % 2 === 0 ? course.backdrop.src : course.image.src;
  const completedIds = enrollment?.completedLessonIds ?? [];

  return (
    <div className="pb-24">
      <div className="mx-auto max-w-7xl px-4 pt-3 sm:px-6 lg:px-8">
        <Link
          href={`/modules/${slug}`}
          className="inline-flex h-11 items-center gap-1.5 text-sm text-white hover:text-gold-highlight"
        >
          <ChevronLeft size={16} aria-hidden="true" />
          {course.title}
        </Link>
      </div>

      <div className="mx-auto mt-1 grid max-w-7xl grid-cols-1 gap-x-8 gap-y-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:px-8">
        <div className="lg:col-start-1">
          {canWatch ? (
            <LessonPlayer
              lessonTitle={lesson.title}
              grant={grant}
              state={grant ? "ready" : !lesson.playbackId || isVideoConfigured() ? "not-filmed" : "not-connected"}
              poster={poster}
            />
          ) : (
            <div className="relative aspect-video overflow-hidden rounded-sm border border-surface-border bg-surface">
              <Image
                src={poster}
                alt=""
                fill
                preload
                sizes="(min-width: 1024px) 60vw, 100vw"
                className="object-cover brightness-[0.22] saturate-[0.6]"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
                <Lock size={24} className="text-gold-highlight" aria-hidden="true" />
                <p className="max-w-xs text-[15px] text-white">This lesson is part of {course.title}.</p>
                <Link href={`/modules/${slug}#enroll`} className={primary}>
                  Enroll · ${course.priceUsd}
                </Link>
                {firstFree && (
                  <Link
                    href={lessonHref(slug, firstFree.id)}
                    className="text-sm text-white underline decoration-gold-core underline-offset-4 hover:text-gold-highlight"
                  >
                    Or watch the free unit first
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="px-4 sm:px-0 lg:col-start-1">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">
            {course.title} · Unit {unit}, lesson {number}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="font-display text-[clamp(1.5rem,6.4vw,2.25rem)] font-semibold leading-[1.1] text-white">
              {lesson.title}
            </h1>
            {course.outlineIsSample && <SampleBadge label="Sample title" />}
          </div>

          {free && !entitled && (
            <p className="mt-3 max-w-prose text-sm text-text-body">
              This lesson is free. Five short emails can walk you through the free unit over five
              days:{" "}
              <Link href="/trial" className="text-white underline decoration-gold-core underline-offset-4 hover:text-gold-highlight">
                get the emails
              </Link>
              .
            </p>
          )}

          <div className="mt-5 flex flex-wrap gap-2.5">
            {entitled && (
              <FinishButton
                key={lessonId}
                moduleSlug={slug}
                lessonId={lessonId}
                initialDone={completedIds.includes(lessonId)}
              />
            )}
            {next && (
              <Link href={lessonHref(slug, next.id)} className={canWatch ? primary : secondary}>
                Next lesson
                <ChevronRight size={17} aria-hidden="true" />
              </Link>
            )}
            <Link href={`/modules/${slug}`} className={secondary}>
              Course details
            </Link>
          </div>
        </div>

        <section
          aria-labelledby="in-course-heading"
          className="px-4 sm:px-0 lg:col-start-2 lg:row-span-2 lg:row-start-1"
        >
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <h2 id="in-course-heading" className="font-display text-[17px] font-semibold text-white">
              In this course
            </h2>
            {course.outlineIsSample && <SampleBadge label="Sample outline" />}
          </div>
          <LessonList course={course} entitled={entitled} completedIds={completedIds} currentId={lessonId} />
        </section>
      </div>
    </div>
  );
}
