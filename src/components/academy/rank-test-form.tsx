"use client";

import { useActionState, useState } from "react";
import { submitRankTestAction, type RankTestFormState } from "@/app/actions/rank-test";

export function RankTestForm({
  courses,
  defaultCourse,
}: {
  courses: { slug: string; title: string }[];
  defaultCourse?: string;
}) {
  const [state, action, pending] = useActionState<RankTestFormState, FormData>(
    submitRankTestAction,
    undefined,
  );
  const [mode, setMode] = useState<"video" | "in-person">("video");

  if (state?.ok) {
    return (
      <div className="rounded-sm border border-gold-core/50 bg-gold-core/5 p-5 text-white" role="status">
        Your test is in. An instructor will review it and you&rsquo;ll see their notes on this
        page.
      </div>
    );
  }

  const inputClass =
    "mt-1 w-full rounded-sm border border-surface-border bg-black px-4 py-3 text-white focus-visible:border-red-core";

  return (
    <form action={action} className="space-y-5">
      <div>
        <label htmlFor="test-course" className="text-sm text-text-muted">
          Course
        </label>
        <select
          id="test-course"
          name="moduleSlug"
          required
          defaultValue={defaultCourse ?? courses[0]?.slug}
          className={inputClass}
        >
          {courses.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.title}
            </option>
          ))}
        </select>
      </div>

      <fieldset>
        <legend className="text-sm text-text-muted">How do you want to test?</legend>
        <div className="mt-2 grid grid-cols-2 gap-3">
          {(
            [
              ["video", "By video"],
              ["in-person", "In person"],
            ] as const
          ).map(([value, label]) => (
            <label
              key={value}
              className={`cursor-pointer rounded-sm border px-4 py-3 text-center text-sm transition-colors ${
                mode === value ? "border-red-core bg-red-core/10 text-white" : "border-surface-border text-text-body"
              }`}
            >
              <input
                type="radio"
                name="mode"
                value={value}
                checked={mode === value}
                onChange={() => setMode(value)}
                className="sr-only"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      {mode === "video" && (
        <div>
          <label htmlFor="test-video" className="text-sm text-text-muted">
            Link to your video
          </label>
          <input
            id="test-video"
            name="videoUrl"
            type="url"
            required
            placeholder="https://"
            aria-describedby="test-video-help"
            className={inputClass}
          />
          <p id="test-video-help" className="mt-1 text-xs text-text-muted">
            An unlisted YouTube or Vimeo link, or a shared Drive or iCloud link. One continuous
            take, your whole body in frame.
          </p>
        </div>
      )}

      <div>
        <label htmlFor="test-notes" className="text-sm text-text-muted">
          {mode === "video" ? "Anything the reviewer should know" : "When could you come to Stockton?"}
          <span className="text-text-muted/60"> (optional)</span>
        </label>
        <textarea id="test-notes" name="notes" rows={3} className={inputClass} />
      </div>

      {state?.message && (
        <p role="alert" className="text-sm text-red-highlight">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-sm bg-red-core px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-red-press disabled:opacity-60"
      >
        {pending ? "Submitting…" : mode === "video" ? "Submit My Test" : "Request an In-Person Test"}
      </button>
    </form>
  );
}
