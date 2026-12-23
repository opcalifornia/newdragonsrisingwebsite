"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { toggleLessonComplete } from "@/app/actions/enrollment";
import { cn } from "@/lib/utils";

/** Marks the lesson on screen finished (or not) for the signed-in student. */
export function FinishButton({
  moduleSlug,
  lessonId,
  initialDone,
}: {
  moduleSlug: string;
  lessonId: string;
  initialDone: boolean;
}) {
  const router = useRouter();
  const [done, setDone] = useState(initialDone);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();

  function toggle() {
    const next = !done;
    setDone(next);
    setFailed(false);
    startTransition(async () => {
      try {
        await toggleLessonComplete(moduleSlug, lessonId, next);
        router.refresh();
      } catch {
        setDone(!next);
        setFailed(true);
      }
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={toggle}
        aria-pressed={done}
        disabled={pending}
        className={cn(
          "inline-flex h-[46px] items-center justify-center gap-2 rounded-sm border px-4 text-[15px] font-semibold transition-colors disabled:opacity-70 motion-reduce:transition-none",
          done
            ? "border-[#3f6b3a] bg-[#1f3a1f] text-[#b9e3b0]"
            : "border-white/25 bg-white/10 text-white hover:bg-white/20",
        )}
      >
        <Check size={17} aria-hidden="true" />
        {done ? "Finished" : "Mark as finished"}
      </button>
      {failed && (
        <p role="alert" className="basis-full text-sm text-red-highlight">
          That didn&rsquo;t save. Check your connection and try again.
        </p>
      )}
    </>
  );
}
