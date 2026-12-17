"use client";

import { useState } from "react";
import { useApiForm } from "@/hooks/use-api-form";
import { FormStatusMessage } from "@/components/ui/form-status-message";
import type { ClassSlot, Weekday } from "@/lib/data/schedule";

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

const time12 = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
};

/**
 * Books a first class. With a published schedule the visitor picks a real
 * class and gets a calendar file for its next date; without one they say
 * when they're free and the dojo replies with a time.
 */
export function TrialClassForm({ slots, askForWhom }: { slots: ClassSlot[]; askForWhom: boolean }) {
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
              {slot.name}, {slot.day} at {time12(slot.start)}. An instructor will confirm by
              email — put it in your calendar now so it&rsquo;s real.
            </p>
            <a
              href={`/api/calendar?slot=${slot.id}&date=${date}`}
              className="mt-5 block rounded-sm bg-red-core px-6 py-3 text-center text-sm font-medium text-white hover:bg-red-press"
            >
              Add to calendar
            </a>
          </>
        ) : (
          <p className="mt-2 text-sm text-text-body">
            An instructor will reply with a class time that fits when you said you&rsquo;re free.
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
        <label htmlFor="tc-name" className="text-sm text-text-muted">Full name</label>
        <input id="tc-name" name="name" required autoComplete="name" className={inputClass} />
      </div>
      <div>
        <label htmlFor="tc-email" className="text-sm text-text-muted">Email</label>
        <input id="tc-email" name="email" type="email" required autoComplete="email" className={inputClass} />
      </div>
      <div>
        <label htmlFor="tc-phone" className="text-sm text-text-muted">
          Phone <span className="text-text-muted/60">(optional)</span>
        </label>
        <input id="tc-phone" name="phone" type="tel" autoComplete="tel" className={inputClass} />
      </div>

      {slots.length > 0 ? (
        <div>
          <label htmlFor="tc-slot" className="text-sm text-text-muted">Which class?</label>
          <select id="tc-slot" value={slotId} onChange={(e) => setSlotId(e.target.value)} className={inputClass}>
            {slots.map((s) => (
              <option key={s.id} value={s.id}>
                {s.day} {time12(s.start)} — {s.name}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <div>
          <label htmlFor="tc-preferred" className="text-sm text-text-muted">When are you usually free?</label>
          <input
            id="tc-preferred"
            name="preferred"
            required
            placeholder="e.g. weekday evenings, Saturday mornings"
            className={`${inputClass} placeholder:text-text-muted`}
          />
        </div>
      )}

      {askForWhom && (
        <div>
          <label htmlFor="tc-for" className="text-sm text-text-muted">Who is the class for?</label>
          <select id="tc-for" name="forWhom" defaultValue="Me" className={inputClass}>
            <option>Me</option>
            <option>My child</option>
            <option>Both of us</option>
          </select>
        </div>
      )}

      <div>
        <label htmlFor="tc-notes" className="text-sm text-text-muted">
          Anything we should know <span className="text-text-muted/60">(optional)</span>
        </label>
        <textarea id="tc-notes" name="notes" rows={3} className={inputClass} />
      </div>

      <FormStatusMessage status={status} successText="" />

      <button
        type="submit"
        disabled={status === "loading"}
        className="w-full rounded-sm bg-red-core px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-red-press disabled:opacity-60"
      >
        {status === "loading" ? "Sending…" : "Book My Trial Class"}
      </button>
    </form>
  );
}
