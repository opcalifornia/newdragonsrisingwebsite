import Image from "next/image";
import Link from "next/link";
import { Lock, Play } from "lucide-react";
import type { CatalogCourse, CatalogLesson } from "@/lib/academy-catalog";
import { SampleBadge } from "@/components/ui/sample-badge";
import { cn } from "@/lib/utils";

const lift =
  "transition duration-200 hover:border-gold-core focus-visible:border-gold-core motion-reduce:transition-none lg:hover:scale-[1.035] motion-reduce:lg:hover:scale-100";

/** A small solid tag: gold for free, green for something the visitor owns. */
export function Tag({ tone, className, children }: { tone: "free" | "own"; className?: string; children: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm px-1.5 py-0.5 text-[10.5px] font-semibold uppercase leading-snug tracking-[0.12em]",
        tone === "free" ? "bg-gold-core text-black" : "bg-[#1f3a1f] text-[#b9e3b0]",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** An upright course poster. With `numbered`, its place on the path stands beside it. */
export function CoursePoster({
  course,
  owned,
  numbered,
}: {
  course: CatalogCourse;
  owned?: boolean;
  numbered?: boolean;
}) {
  return (
    <li data-discipline={course.discipline} className="flex items-end">
      {numbered && (
        <span
          aria-hidden="true"
          className="-mr-2.5 select-none pb-1 font-display text-[7rem] font-bold leading-[0.74] text-transparent [-webkit-text-stroke:2px_var(--gold-core)] lg:text-[9.5rem]"
        >
          {course.order}
        </span>
      )}
      <Link
        href={`/modules/${course.slug}`}
        className={cn(
          "relative block aspect-[2/3] w-[46vw] max-w-[200px] overflow-hidden rounded-md border border-white/10 bg-surface lg:w-[214px] lg:max-w-none",
          lift,
        )}
      >
        <Image
          src={course.poster.src}
          alt=""
          fill
          sizes="(min-width: 1024px) 214px, 46vw"
          className="object-cover object-[50%_20%]"
        />
        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-transparent from-35% to-black/90" />
        <span className="absolute left-2 top-2 flex flex-col items-start gap-1">
          {owned ? <Tag tone="own">Yours</Tag> : course.freeHref && <Tag tone="free">First unit free</Tag>}
          {course.sample && <SampleBadge label="Sample course" />}
        </span>
        <span className="absolute inset-x-0 bottom-0 p-3">
          <span className="block font-display text-base font-semibold leading-tight text-white">{course.title}</span>
          <span className="mt-1 block text-xs text-text-body">
            {course.level} · {owned ? "Owned" : `$${course.priceUsd}`}
          </span>
        </span>
      </Link>
    </li>
  );
}

/** A lesson, as a 16:9 card. `progress` (0–100) draws the course's progress bar under the picture. */
export function LessonCard({
  lesson,
  playable,
  progress,
  progressLabel,
}: {
  lesson: CatalogLesson;
  playable: boolean;
  progress?: number;
  progressLabel?: string;
}) {
  return (
    <li data-discipline={lesson.discipline}>
      <Link
        href={lesson.href}
        className={cn(
          "block w-[72vw] max-w-[300px] overflow-hidden rounded-md border border-white/10 bg-surface lg:w-[318px] lg:max-w-none",
          lift,
        )}
      >
        <span className="relative block aspect-video overflow-hidden bg-black">
          <Image
            src={lesson.thumb}
            alt=""
            fill
            sizes="(min-width: 1024px) 318px, 72vw"
            className="object-cover brightness-[0.72] saturate-[0.85]"
          />
          {lesson.free && (
            <Tag tone="free" className="absolute left-2 top-2">
              Free
            </Tag>
          )}
          <span className="absolute inset-0 grid place-items-center">
            <span className="grid h-11 w-11 place-items-center rounded-full border border-white/50 bg-black/60 text-white">
              {playable ? (
                <Play size={18} className="ml-0.5" fill="currentColor" aria-hidden="true" />
              ) : (
                <Lock size={17} aria-hidden="true" />
              )}
            </span>
          </span>
        </span>
        {progress !== undefined && (
          <span
            role="progressbar"
            aria-label={progressLabel ?? "Course progress"}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            className="block h-[3px] bg-white/15"
          >
            <span className="block h-full bg-red-core" style={{ width: `${progress}%` }} />
          </span>
        )}
        <span className="block px-3 pb-3 pt-2.5">
          <span className="block text-[15px] font-semibold leading-snug text-white">
            {!playable && <span className="sr-only">Locked: </span>}
            {lesson.title}
          </span>
          <span className="mt-0.5 block text-[12.5px] text-text-muted">
            {lesson.courseTitle} · Unit {lesson.unit}, lesson {lesson.number}
            {progressLabel && ` · ${progressLabel}`}
          </span>
        </span>
      </Link>
    </li>
  );
}
