"use client";

import { useState, useTransition } from "react";
import { toggleLessonComplete } from "@/app/actions/enrollment";
import { LessonPlayer, type LessonVideoState } from "./lesson-player";
import type { TrainingModule } from "@/lib/data/modules";
import type { VideoGrant } from "@/lib/video";

export function CurriculumChecklist({
  moduleSlug,
  curriculum,
  initialCompletedLessonIds,
  grants,
  videoConnected,
}: {
  moduleSlug: string;
  curriculum: TrainingModule["curriculum"];
  initialCompletedLessonIds: string[];
  /** Signed playback per lesson id, minted on the server for this viewer. */
  grants: Record<string, VideoGrant>;
  videoConnected: boolean;
}) {
  const [completed, setCompleted] = useState(new Set(initialCompletedLessonIds));
  const allLessons = curriculum.flatMap((unit) => unit.lessons);
  const [selectedId, setSelectedId] = useState(
    () => (allLessons.find((l) => !initialCompletedLessonIds.includes(l.id)) ?? allLessons[0])?.id,
  );
  const [, startTransition] = useTransition();

  const current = allLessons.find((l) => l.id === selectedId) ?? allLessons[0];

  function toggle(lessonId: string, checked: boolean) {
    setCompleted((prev) => {
      const next = new Set(prev);
      if (checked) next.add(lessonId);
      else next.delete(lessonId);
      return next;
    });
    startTransition(async () => {
      await toggleLessonComplete(moduleSlug, lessonId, checked);
    });
  }

  function stateFor(lessonId: string): LessonVideoState {
    if (grants[lessonId]) return "ready";
    return videoConnected ? "not-filmed" : "not-connected";
  }

  return (
    <div>
      {current && (
        <div className="mb-8">
          <LessonPlayer
            key={current.id}
            lessonTitle={current.title}
            grant={grants[current.id]}
            state={stateFor(current.id)}
          />
        </div>
      )}

      <div className="space-y-4">
        {curriculum.map((unit) => (
          <div key={unit.title} className="rounded-sm border border-surface-border p-5">
            <p className="font-medium text-white">{unit.title}</p>
            <ul className="mt-3 space-y-2">
              {unit.lessons.map((lesson) => (
                <li key={lesson.id} className="flex items-center gap-3 text-sm">
                  <input
                    id={`done-${lesson.id}`}
                    type="checkbox"
                    checked={completed.has(lesson.id)}
                    onChange={(e) => toggle(lesson.id, e.target.checked)}
                    aria-label={`Mark "${lesson.title}" complete`}
                    className="h-4 w-4 rounded-sm border-surface-border bg-surface accent-red-core"
                  />
                  <button
                    type="button"
                    onClick={() => setSelectedId(lesson.id)}
                    aria-current={lesson.id === current?.id ? "true" : undefined}
                    className={
                      lesson.id === current?.id
                        ? "text-left text-white underline decoration-gold-core underline-offset-4"
                        : completed.has(lesson.id)
                          ? "text-left text-text-muted line-through hover:text-white"
                          : "text-left text-text-body hover:text-white"
                    }
                  >
                    {lesson.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
