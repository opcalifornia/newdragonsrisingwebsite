"use client";

import Link from "next/link";
import { useApiForm } from "@/hooks/use-api-form";
import { FormStatusMessage } from "@/components/ui/form-status-message";

type Lesson = { id: string; title: string };

/**
 * Lead capture for the free-lessons funnel. Three fields only (phone
 * optional) — every extra field costs completions, and the dojo can ask
 * everything else on the follow-up.
 *
 * On success the lessons unlock on this page immediately rather than
 * behind a "check your email" step: the visitor already proved intent,
 * and a mail round-trip is one more place to lose them. The submission is
 * stored as a lead and, if they left the box ticked, starts the five-day
 * challenge.
 */
export function TrialForm({
  moduleSlug,
  moduleTitle,
  unitTitle,
  lessons,
}: {
  moduleSlug: string;
  moduleTitle: string;
  unitTitle: string;
  lessons: Lesson[];
}) {
  const { status, submit } = useApiForm("/api/contact");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    submit({
      formType: "trial",
      moduleTitle,
      name: form.get("name"),
      email: form.get("email"),
      phone: form.get("phone") || undefined,
      challenge: form.get("challenge") === "on",
    });
  }

  if (status === "success") {
    return (
      <div className="rounded-sm border border-gold-core/50 bg-gold-core/5 p-6" role="status">
        <p className="font-display text-xl text-white">You&rsquo;re in. Here&rsquo;s {unitTitle}.</p>
        <p className="mt-2 text-sm text-text-body">
          These lessons are yours to work through at your own pace. No card, no expiry.
        </p>

        {lessons.length > 0 && (
          <ul className="mt-6 space-y-3">
            {lessons.map((lesson, i) => (
              <li key={lesson.id} className="flex items-center gap-4 rounded-sm border border-surface-border bg-black p-4">
                <span className="font-display text-lg text-gold-core">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-white">{lesson.title}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-6 flex flex-col gap-3">
          <Link
            href={`/modules/${moduleSlug}`}
            className="rounded-sm bg-red-core px-6 py-3 text-center text-sm font-medium text-white transition-colors hover:bg-red-press"
          >
            Open {moduleTitle}
          </Link>
          <Link
            href="/train"
            className="rounded-sm border border-white/25 px-6 py-3 text-center text-sm font-medium text-white transition-colors hover:border-white"
          >
            Train with us in person
          </Link>
        </div>
      </div>
    );
  }

  const inputClass =
    "mt-1 w-full rounded-sm border border-surface-border bg-black px-4 py-3 text-white focus-visible:border-red-core";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="trial-name" className="text-sm text-text-muted">
          Full name
        </label>
        <input id="trial-name" name="name" required autoComplete="name" className={inputClass} />
      </div>
      <div>
        <label htmlFor="trial-email" className="text-sm text-text-muted">
          Email
        </label>
        <input id="trial-email" name="email" type="email" required autoComplete="email" className={inputClass} />
      </div>
      <div>
        <label htmlFor="trial-phone" className="text-sm text-text-muted">
          Phone <span className="text-text-muted/60">(optional)</span>
        </label>
        <input id="trial-phone" name="phone" type="tel" autoComplete="tel" className={inputClass} />
      </div>

      <label className="flex cursor-pointer items-start gap-3 text-sm text-text-body">
        <input type="checkbox" name="challenge" defaultChecked className="mt-0.5 h-4 w-4 accent-red-core" />
        <span>Send me the five-day challenge — one short email a day.</span>
      </label>

      <FormStatusMessage status={status} successText="" />

      <button
        type="submit"
        disabled={status === "loading"}
        className="w-full rounded-sm bg-red-core px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-red-press disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === "loading" ? "Unlocking…" : "Unlock My Free Lessons"}
      </button>

      <p className="text-center text-xs text-text-muted">
        No card required. We&rsquo;ll never sell your details — see our{" "}
        <Link href="/legal/privacy-policy" className="underline hover:text-white">
          Privacy Policy
        </Link>
        .
      </p>
    </form>
  );
}
