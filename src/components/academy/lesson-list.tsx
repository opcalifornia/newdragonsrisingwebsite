import Link from "next/link";
import { Check, Lock, Play } from "lucide-react";
import { lessonHref } from "@/lib/academy-catalog";
import type { TrainingModule } from "@/lib/data/modules";
import { isFreePreviewLesson } from "@/lib/data/trial-offer";
import { Tag } from "./cards";
import { cn } from "@/lib/utils";

/**
 * A course's units and lessons, each lesson a link to its player page.
 * Shows what is free, what is locked for this viewer, what they have
 * finished, and which lesson is on screen or next for them.
 */
export function LessonList({
  course,
  entitled,
  completedIds = [],
  currentId,
  upNextId,
}: {
  course: TrainingModule;
  /** The viewer bought the course or holds all-access. */
  entitled: boolean;
  completedIds?: string[];
  /** The lesson on screen (player page). */
  currentId?: string;
  /** The first lesson the viewer hasn't finished (course page). */
  upNextId?: string;
}) {
  return (
    <ol className="space-y-5">
      {course.curriculum.map((unit, u) => {
        const unitFree = unit.lessons.every((l) => isFreePreviewLesson(course.slug, l.id));
        return (
          <li key={unit.title}>
            <p className="flex flex-wrap items-center gap-2 font-display text-[15.5px] font-semibold text-white">
              <span>
                Unit {u + 1}: {unit.title.replace(/^Module \d+\s*[—–-]\s*/, "")}
              </span>
              {unitFree && <Tag tone="free">Free</Tag>}
            </p>
            <ol className="mt-2 space-y-1.5">
              {unit.lessons.map((lesson, l) => {
                const open = entitled || isFreePreviewLesson(course.slug, lesson.id);
                const done = completedIds.includes(lesson.id);
                const current = lesson.id === currentId;
                const upNext = !current && lesson.id === upNextId;
                const state = current ? "Playing now" : done ? "Finished" : upNext ? "You are up to here" : null;
                return (
                  <li key={lesson.id}>
                    <Link
                      href={lessonHref(course.slug, lesson.id)}
                      aria-current={current ? "page" : undefined}
                      className={cn(
                        "flex min-h-14 items-center gap-3 rounded-md border px-2.5 py-2.5 transition-colors hover:border-gold-core focus-visible:border-gold-core motion-reduce:transition-none",
                        current || upNext ? "border-red-core bg-[#1f1211]" : "border-transparent bg-surface-raised",
                      )}
                    >
                      <span
                        className={cn(
                          "grid w-6 shrink-0 place-items-center text-sm tabular-nums",
                          done ? "text-[#8fd07f]" : "text-text-muted",
                        )}
                      >
                        {done ? <Check size={16} aria-hidden="true" /> : l + 1}
                      </span>
                      <span className="min-w-0 flex-1 text-[15px] leading-snug text-white">
                        {lesson.title}
                        {state && <span className="mt-0.5 block text-[12.5px] text-text-muted">{state}</span>}
                      </span>
                      <span className="shrink-0 text-text-muted">
                        {open ? (
                          <Play size={15} fill="currentColor" aria-hidden="true" />
                        ) : (
                          <Lock size={15} aria-hidden="true" />
                        )}
                        <span className="sr-only">{open ? "Play" : "Locked"}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </li>
        );
      })}
    </ol>
  );
}
