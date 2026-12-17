"use client";

import { useState } from "react";
import { useApiForm } from "@/hooks/use-api-form";
import { FormStatusMessage } from "@/components/ui/form-status-message";
import { time12, type ClassSlot, type Weekday } from "@/lib/data/schedule";
import type { LocationSlug } from "@/lib/data/locations";

const DAY_INDEX: Record<Weekday, number> = {
  Sunday: 0,
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
};

/** The next calendar date (YYYY-MM-DD) that falls on this class's weekday, at least a day out. */
function nextDateFor(day: Weekday): string {
  const d = new Date();
  const ahead = (DAY_INDEX[day] - d.getDay() + 7) % 7 || 7;
  d.setDate(d.getDate() + ahead);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/**
 * Books a first class at one location. With a published schedule the
 * visitor picks a real class and gets a calendar file for its next date;
 * without one they say when they're free and that location replies with
 * a time. The request is tagged with the location, which decides who is
 * notified.
 */
export function TrialClassForm({
  location,
  slots,
  askForWhom,
  submitLabel = "Book My Trial Class",
  replyFrom = "An instructor",
}: {
  location: LocationSlug;
  slots: ClassSlot[];
  askForWhom: boolean;
  submitLabel?: string;
  /** Who gets back to the visitor, as it reads at the start of a sentence. */
  replyFrom?: string;
}) {
  // Both cities' forms can be in one document, so field ids carry the city.
  const fid = (name: string) => `tc-${location}-${name}`;
  const { status, submit } = useApiForm("/api/contact");
  const [slotId, setSlotId] = useState(slots[0]?.id ?? "");
  const slot = slots.find((s) => s.id === slotId);
  const date = slot ? nextDateFor(slot.day) : null;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const value = (key: string) => (form.get(key) as string | null)?.trim() || undefined;
    submit({
      formType: "trial-class",
      location,
      name: value("name"),
      email: value("email"),
      phone: value("phone"),
      slot: slot ? `${slot.day} ${time12(slot.start)} — ${slot.name} (${date})` : undefined,
      preferred: value("preferred"),
      forWhom: value("forWhom"),
      notes: value("notes"),
    });
  }

  if (status === "success") {
    return (
      <div className="rounded-sm border border-gold-core/50 bg-gold-core/5 p-6" role="status">
        <p className="font-display text-xl text-white">We&rsquo;ve got your request.</p>
        {slot && date ? (
          <>
            <p className="mt-2 text-sm text-text-body">
              {slot.name}, {slot.day} at {time12(slot.start)}. {replyFrom} will confirm by
              email — put it in your calendar now so it&rsquo;s real.
            </p>
            <a
              href={`/api/calendar?slot=${slot.id}&date=${date}`}
              className="mt-5 block rounded-sm bg-red-fill px-6 py-3 text-center text-sm font-medium text-white hover:bg-red-press"
            >
              Add to calendar
            </a>
          </>
        ) : (
          <p className="mt-2 text-sm text-text-body">
            {replyFrom} will reply with a class time that fits when you said you&rsquo;re free.
          </p>
        )}
      </div>
    );
  }

  const inputClass =
    "mt-1 w-full rounded-sm border border-surface-border bg-black px-4 py-3 text-white focus-visible:border-red-core";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor={fid("name")} className="text-sm text-text-muted">Full name</label>
        <input id={fid("name")} name="name" required autoComplete="name" className={inputClass} />
      </div>
      <div>
        <label htmlFor={fid("email")} className="text-sm text-text-muted">Email</label>
        <input id={fid("email")} name="email" type="email" required autoComplete="email" className={inputClass} />
      </div>
      <div>
        <label htmlFor={fid("phone")} className="text-sm text-text-muted">
          Phone <span className="text-text-muted">(optional)</span>
        </label>
        <input id={fid("phone")} name="phone" type="tel" autoComplete="tel" className={inputClass} />
      </div>

      {slots.length > 0 ? (
        <div>
          <label htmlFor={fid("slot")} className="text-sm text-text-muted">Which class?</label>
          <select id={fid("slot")} value={slotId} onChange={(e) => setSlotId(e.target.value)} className={inputClass}>
            {slots.map((s) => (
              <option key={s.id} value={s.id}>
                {s.day} {time12(s.start)} — {s.name}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <div>
          <label htmlFor={fid("preferred")} className="text-sm text-text-muted">When are you usually free?</label>
          <input
            id={fid("preferred")}
            name="preferred"
            required
            placeholder="e.g. weekday evenings, Saturday mornings"
            className={`${inputClass} placeholder:text-text-muted`}
          />
        </div>
      )}

      {askForWhom && (
        <div>
          <label htmlFor={fid("for")} className="text-sm text-text-muted">Who is the class for?</label>
          <select id={fid("for")} name="forWhom" defaultValue="Me" className={inputClass}>
            <option>Me</option>
            <option>My child</option>
            <option>Both of us</option>
          </select>
        </div>
      )}

      <div>
        <label htmlFor={fid("notes")} className="text-sm text-text-muted">
          Anything we should know <span className="text-text-muted">(optional)</span>
        </label>
        <textarea id={fid("notes")} name="notes" rows={3} className={inputClass} />
      </div>

      <FormStatusMessage status={status} successText="" />

      <button
        type="submit"
        disabled={status === "loading"}
        className="w-full rounded-sm bg-red-fill px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-red-press disabled:opacity-60"
      >
        {status === "loading" ? "Sending…" : submitLabel}
      </button>
    </form>
  );
}
