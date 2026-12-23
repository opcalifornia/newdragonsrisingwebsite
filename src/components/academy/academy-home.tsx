"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Play } from "lucide-react";
import {
  NO_PROGRESS,
  type AcademyProgress,
  type CatalogCourse,
  type CatalogLesson,
} from "@/lib/academy-catalog";
import { SampleBadge } from "@/components/ui/sample-badge";
import { cn } from "@/lib/utils";
import { Billboard, type BillboardResume } from "./billboard";
import { CoursePoster, LessonCard } from "./cards";
import { useMyList } from "./my-list";
import { Shelf } from "./shelf";

/**
 * The browsing half of the Academy: the billboard, the discipline
 * filter and every row built from the courses. The page itself is
 * prerendered; what a signed-in student owns and has finished arrives
 * afterwards from /api/academy/progress and adds the "Continue
 * training" row and the "Yours" tags.
 */
export function AcademyHome({ courses }: { courses: CatalogCourse[] }) {
  const [progress, setProgress] = useState<AcademyProgress>(NO_PROGRESS);
  const [discipline, setDiscipline] = useState("All");
  const { list } = useMyList();

  useEffect(() => {
    let cancelled = false;
    fetch("/api/academy/progress")
      .then((res) => res.json())
      .then((data: AcademyProgress) => {
        if (!cancelled && data.authenticated) setProgress(data);
      })
      .catch(() => {
        // Offline or the request failed: the page stays in its signed-out state.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const owns = (slug: string) => progress.allAccess || slug in progress.courses;
  const finished = (course: CatalogCourse) => progress.courses[course.slug]?.completedLessonIds ?? [];
  const nextLesson = (course: CatalogCourse): CatalogLesson | undefined =>
    course.lessons.find((l) => !finished(course).includes(l.id));

  function resumeFor(course: CatalogCourse): BillboardResume | null {
    if (!owns(course.slug)) return null;
    const first = course.lessons[0];
    if (!first) return { href: `/modules/${course.slug}`, label: "Open the course" };
    const next = nextLesson(course);
    if (!next) return { href: first.href, label: "Watch again" };
    return { href: next.href, label: finished(course).length > 0 ? "Resume" : "Start the course" };
  }

  const disciplines = [...new Set(courses.map((c) => c.discipline))];
  const shown = courses.filter((c) => discipline === "All" || c.discipline === discipline);

  // Courses the student has started (has a row for) and not finished, with the lesson they are up to.
  const inProgress = courses.flatMap((course) => {
    const next = course.slug in progress.courses ? nextLesson(course) : undefined;
    if (!next) return [];
    const done = finished(course).filter((id) => course.lessons.some((l) => l.id === id)).length;
    return [{ course, next, done }];
  });

  const listed = courses.filter((c) => list.includes(c.slug));
  const freeLessons = shown.flatMap((c) => c.lessons.filter((l) => l.free));
  const freeCourse = shown.find((c) => c.freeHref);
  const otherLessons = shown.flatMap((c) => c.lessons.filter((l) => !l.free));
  const sampleTitles = shown.some((c) => c.outlineIsSample && c.lessons.length > 0) && (
    <SampleBadge label="Sample titles" />
  );

  return (
    <>
      <Billboard courses={courses} resumeFor={resumeFor} />

      {disciplines.length > 1 && (
        <div
          role="group"
          aria-label="Show one discipline"
          className="shelf-pad shelf-scroll relative mt-6 flex gap-2 overflow-x-auto"
        >
          {["All", ...disciplines].map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={discipline === d}
              onClick={() => setDiscipline(d)}
              className={cn(
                "h-9 shrink-0 rounded-full border px-3.5 text-[13px] transition-colors motion-reduce:transition-none",
                discipline === d
                  ? "border-gold-core bg-gold-core/10 text-gold-highlight"
                  : "border-white/15 text-text-body hover:border-white/40",
              )}
            >
              {d}
            </button>
          ))}
        </div>
      )}

      {inProgress.length > 0 && (
        <Shelf id="continue" title="Continue training">
          {inProgress.map(({ course, next, done }) => (
            <LessonCard
              key={course.slug}
              lesson={next}
              playable
              progress={Math.round((done / course.lessons.length) * 100)}
              progressLabel={`${done} of ${course.lessons.length} finished`}
            />
          ))}
        </Shelf>
      )}

      {listed.length > 0 && (
        <Shelf id="my-list" title="My list">
          {listed.map((course) => (
            <CoursePoster key={course.slug} course={course} owned={owns(course.slug)} />
          ))}
        </Shelf>
      )}

      <Shelf
        id="path"
        anchorId="path"
        title="The path, in order"
        note={<p className="text-[13px] text-text-muted">Start at one.</p>}
      >
        {shown.map((course) => (
          <CoursePoster key={course.slug} course={course} owned={owns(course.slug)} numbered />
        ))}
      </Shelf>

      {freeCourse && freeLessons.length > 0 && (
        <Shelf id="free" title="Free to watch" note={sampleTitles}>
          {freeLessons.map((lesson) => (
            <LessonCard key={`${lesson.courseSlug}:${lesson.id}`} lesson={lesson} playable />
          ))}
          <li
            data-discipline={freeCourse.discipline}
            className="flex w-[72vw] max-w-[300px] flex-col justify-between gap-4 rounded-md border border-gold-core bg-gradient-to-br from-gold-core/15 to-transparent to-60% p-4 lg:w-[318px] lg:max-w-none"
          >
            <div>
              <p className="font-display text-lg leading-tight text-white">
                The opening lessons of {freeCourse.title} are free
              </p>
              <p className="mt-2 text-[13.5px] leading-relaxed text-text-body">
                Watch them now, or have five short emails walk you through them over five days.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <Link
                href={freeCourse.freeHref!}
                className="inline-flex h-11 items-center gap-2 rounded-sm bg-gold-core px-4 text-sm font-semibold text-black transition-colors hover:bg-gold-highlight motion-reduce:transition-none"
              >
                <Play size={15} fill="currentColor" aria-hidden="true" />
                Start watching
              </Link>
              <Link href="/trial" className="text-sm text-white underline decoration-gold-core underline-offset-4 hover:text-gold-highlight">
                Get the emails
              </Link>
            </div>
          </li>
        </Shelf>
      )}

      {otherLessons.length > 0 && (
        <Shelf id="lessons" title={progress.authenticated ? "More lessons" : "Inside the courses"} note={sampleTitles}>
          {otherLessons.map((lesson) => (
            <LessonCard key={`${lesson.courseSlug}:${lesson.id}`} lesson={lesson} playable={owns(lesson.courseSlug)} />
          ))}
        </Shelf>
      )}
    </>
  );
}
