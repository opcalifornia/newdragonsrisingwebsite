"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useApiForm } from "@/hooks/use-api-form";
import { FormStatusMessage } from "@/components/ui/form-status-message";
import { arts } from "@/lib/data/arts";
import { cn } from "@/lib/utils";

type Lesson = { id: string; title: string };
type Place = { value: string; label: string; city: string | null };

const ARTS = [...arts.map((a) => a.name), "Not sure yet"];

/**
 * Lead capture for the free-lessons funnel, in two short steps.
 *
 * Step one asks only what is easy to answer: where they will train and
 * which art drew them in. Two taps commit a visitor before any typing,
 * and the answers tell whoever follows up what to say. Step two is the
 * three fields (phone optional): every extra field costs completions.
 *
 * Choosing a city sends the signup as a class request tagged with that
 * city, so it reaches that city's contact and nobody else; choosing
 * online sends it as a free-lessons signup. Either way the lessons
 * unlock on this page immediately rather than behind a "check your
 * email" step, and the five-day challenge starts if the box is ticked.
 */
export function TrialForm({
  moduleSlug,
  moduleTitle,
  unitTitle,
  lessons,
  places,
}: {
  moduleSlug: string;
  moduleTitle: string;
  unitTitle: string;
  lessons: Lesson[];
  /** "Online" first, then each training location. */
  places: Place[];
}) {
  const { status, submit } = useApiForm("/api/contact");
  const [step, setStep] = useState<1 | 2>(1);
  const [place, setPlace] = useState(places[0].value);
  const [art, setArt] = useState<string>("");
  const heading = useRef<HTMLParagraphElement>(null);
  const moved = useRef(false);
  const chosen = places.find((p) => p.value === place) ?? places[0];

  // After a step change, put keyboard and screen-reader focus at the top of the new step.
  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [step]);

  function go(next: 1 | 2) {
    moved.current = true;
    setStep(next);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const shared = {
      name: form.get("name"),
      email: form.get("email"),
      phone: form.get("phone") || undefined,
      challenge: form.get("challenge") === "on",
      interest: art || undefined,
    };
    submit(
      chosen.city
        ? { formType: "trial-class", location: chosen.value, notes: `Signed up for the free lessons of ${moduleTitle}.`, ...shared }
        : { formType: "trial", moduleTitle, ...shared },
    );
  }

  if (status === "success") {
    return (
      <div className="rounded-sm border border-gold-core/50 bg-gold-core/5 p-6" role="status">
        <p className="font-display text-xl text-white">You&rsquo;re in. Here&rsquo;s {unitTitle}.</p>
        <p className="mt-2 text-sm text-text-body">
          These lessons are yours to work through at your own pace. No card, no expiry.
        </p>
        {chosen.city && (
          <p className="mt-2 text-sm text-text-body">
            {chosen.city} has your details too, and will reply with a first class that fits.
          </p>
        )}

        {lessons.length > 0 && (
          <ul className="mt-6 space-y-3">
            {lessons.map((lesson, i) => (
              <li key={lesson.id}>
                <Link
                  href={`/modules/${moduleSlug}/${lesson.id}`}
                  className="flex items-center gap-4 rounded-sm border border-surface-border bg-black p-4 transition-colors hover:border-gold-core motion-reduce:transition-none"
                >
                  <span className="font-display text-lg text-gold-core">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-white">{lesson.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-6 flex flex-col gap-3">
          <Link
            href={lessons[0] ? `/modules/${moduleSlug}/${lessons[0].id}` : `/modules/${moduleSlug}`}
            className="rounded-sm bg-red-fill px-6 py-3 text-center text-sm font-medium text-white transition-colors hover:bg-red-press"
          >
            {lessons[0] ? "Start the first lesson" : `Open ${moduleTitle}`}
          </Link>
          <Link
            href="/academy"
            className="rounded-sm border border-white/25 px-6 py-3 text-center text-sm font-medium text-white transition-colors hover:border-white"
          >
            Browse the Academy
          </Link>
        </div>
      </div>
    );
  }

  const inputClass =
    "mt-1 w-full rounded-sm border border-surface-border bg-black px-4 py-3 text-white focus-visible:border-red-core";
  const choice =
    "flex min-h-12 cursor-pointer items-center justify-center rounded-sm border px-3 py-2.5 text-center text-sm transition-colors motion-reduce:transition-none has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-red-highlight";
  const on = "border-gold-core bg-gold-core/15 font-medium text-white shadow-[inset_0_0_0_1px_var(--gold-core)]";
  const off = "border-surface-border text-text-body hover:border-white/40";

  return (
    <form onSubmit={handleSubmit}>
      <p ref={heading} tabIndex={-1} className="text-xs uppercase tracking-[0.18em] text-gold-core outline-none">
        Step {step} of 2
      </p>

      {/* Step one stays mounted (hidden) so its answers travel with the form. */}
      <div hidden={step !== 1} className="mt-3 space-y-5">
        <fieldset>
          <legend className="text-sm text-white">Where will you train?</legend>
          <div className="mt-2 grid gap-2">
            {places.map((p) => (
              <label key={p.value} className={cn(choice, place === p.value ? on : off)}>
                <input
                  type="radio"
                  name="place"
                  value={p.value}
                  checked={place === p.value}
                  onChange={() => setPlace(p.value)}
                  className="sr-only"
                />
                {p.label}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-sm text-white">Which art are you most drawn to?</legend>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {ARTS.map((a) => (
              <label key={a} className={cn(choice, art === a ? on : off)}>
                <input
                  type="radio"
                  name="art"
                  value={a}
                  checked={art === a}
                  onChange={() => setArt(a)}
                  className="sr-only"
                />
                {a}
              </label>
            ))}
          </div>
        </fieldset>

        <button
          type="button"
          onClick={() => go(2)}
          className="w-full rounded-sm bg-red-fill px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-red-press"
        >
          Continue
        </button>
      </div>

      {step === 2 && (
        <div className="mt-3 space-y-4">
          <p className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-surface-border px-3 py-2 text-sm text-text-body">
            <span>
              {chosen.label}
              {art && ` · ${art}`}
            </span>
            <button type="button" onClick={() => go(1)} className="text-white underline underline-offset-4 hover:text-gold-highlight">
              Change
            </button>
          </p>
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
              Phone (optional)
            </label>
            <input id="trial-phone" name="phone" type="tel" autoComplete="tel" className={inputClass} />
          </div>

          <label className="flex cursor-pointer items-start gap-3 text-sm text-text-body">
            <input type="checkbox" name="challenge" defaultChecked className="mt-0.5 h-4 w-4 accent-red-core" />
            <span>Send me the five-day challenge — one short email a day.</span>
          </label>

          {chosen.city && (
            <p className="text-sm text-text-muted">
              Your details also go to {chosen.city}, so they can reply with a first class that fits.
            </p>
          )}

          <FormStatusMessage status={status} successText="" />

          <button
            type="submit"
            disabled={status === "loading"}
            className="w-full rounded-sm bg-red-fill px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-red-press disabled:cursor-not-allowed disabled:opacity-60"
          >
            {status === "loading" ? "Unlocking…" : "Unlock My Free Lessons"}
          </button>
        </div>
      )}

      <p className="mt-4 text-center text-xs text-text-muted">
        No card required. We&rsquo;ll never sell your details — see our{" "}
        <Link href="/legal/privacy-policy" className="underline hover:text-white">
          Privacy Policy
        </Link>
        .
      </p>
    </form>
  );
}
