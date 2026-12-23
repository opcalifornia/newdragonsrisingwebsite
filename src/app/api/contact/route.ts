import { NextResponse } from "next/server";
import * as z from "zod";
import { sendEmail } from "@/lib/email";
import { recordLead, type LeadKind } from "@/lib/db/leads";
import { subscribeToChallenge } from "@/lib/db/challenge";
import { sendChallengeDay } from "@/lib/challenge-mailer";
import { DEFAULT_LOCATION, LOCATION_SLUGS, getLocation, type LocationSlug } from "@/lib/data/locations";
import { getLeadInbox } from "@/lib/lead-routing";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderFields(fields: Record<string, string>): string {
  return Object.entries(fields)
    .filter(([, value]) => value)
    .map(
      ([key, value]) =>
        `<p><strong>${escapeHtml(key)}:</strong> ${escapeHtml(value).replace(/\n/g, "<br>")}</p>`,
    )
    .join("");
}

const text = (max = 2000) => z.string().trim().max(max);
const optional = (max = 2000) => text(max).optional();
/** Which training location the visitor chose. Only the contact and class-request forms carry one. */
const location = z.enum(LOCATION_SLUGS).optional();

const RequestSchema = z.discriminatedUnion("formType", [
  z.object({
    formType: z.literal("contact"),
    name: text(200).min(1),
    email: z.email(),
    message: text().min(1),
    location,
  }),
  z.object({
    formType: z.literal("booking"),
    name: text(200).min(1),
    phone: optional(40),
    bookingType: text(200),
    notes: optional(),
  }),
  z.object({
    formType: z.literal("affiliate"),
    schoolName: text(200).min(1),
    location: text(200).min(1),
    email: z.email(),
    disciplines: optional(),
    message: optional(),
  }),
  z.object({
    formType: z.literal("seminar"),
    eventTitle: text(200).min(1),
    name: text(200).min(1),
    email: z.email(),
  }),
  z.object({
    formType: z.literal("trial"),
    moduleTitle: text(200).min(1),
    name: text(200).min(1),
    email: z.email(),
    phone: optional(40),
    challenge: z.boolean().optional(),
    interest: optional(40),
  }),
  z.object({
    formType: z.literal("trial-class"),
    name: text(200).min(1),
    email: z.email(),
    phone: optional(40),
    slot: optional(200),
    preferred: optional(400),
    forWhom: optional(40),
    notes: optional(),
    location,
    // Set by the two-step start form, which offers the free lessons to in-person signups too.
    interest: optional(40),
    challenge: z.boolean().optional(),
  }),
  z.object({
    formType: z.literal("host-seminar"),
    name: text(200).min(1),
    email: z.email(),
    organization: text(200).min(1),
    location: text(200).min(1),
    dates: optional(400),
    message: optional(),
  }),
  z.object({
    formType: z.literal("instructor"),
    name: text(200).min(1),
    email: z.email(),
    location: optional(200),
    background: text().min(1),
  }),
]);

const subjects: Record<LeadKind, string> = {
  contact: "New contact form submission",
  booking: "New booking request",
  affiliate: "New affiliate school application",
  seminar: "New (free) seminar registration",
  // Worth answering fast — these people are warm right now.
  trial: "New free-lessons signup — follow up today",
  "trial-class": "New trial class request — follow up today",
  "host-seminar": "New seminar hosting inquiry",
  instructor: "New instructor certification inquiry",
};

/**
 * Every submission is written to the leads table first, then emailed to
 * the dojo. Either one succeeding counts: with the database up and email
 * not yet connected the lead still shows in /admin, and vice versa.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }

  const { formType, ...rest } = parsed.data;
  // An in-person class request always belongs to a city; a contact message
  // only when the visitor picked one. Everything else is association-wide.
  // (Other forms have a free-text `location` of their own, such as where an
  // affiliate school is; that one is theirs and stays in the payload.)
  const picksCity = parsed.data.formType === "contact" || parsed.data.formType === "trial-class";
  const chosen =
    parsed.data.formType === "contact" || parsed.data.formType === "trial-class"
      ? parsed.data.location
      : undefined;
  const leadLocation: LocationSlug | null =
    chosen ?? (formType === "trial-class" ? DEFAULT_LOCATION : null);
  const city = leadLocation ? getLocation(leadLocation).city : null;

  const fields = Object.fromEntries(
    Object.entries(rest)
      .filter(([key, v]) => !(picksCity && key === "location") && v !== undefined && v !== "")
      .map(([k, v]) => [k, String(v)]),
  );
  const { name, email, phone, ...payload } = fields;

  let stored = false;
  try {
    await recordLead({ kind: formType, name, email, phone, payload, location: leadLocation });
    stored = true;
  } catch (error) {
    console.error("[contact] could not store lead", error);
  }

  const wantsChallenge =
    (parsed.data.formType === "trial" || parsed.data.formType === "trial-class") && parsed.data.challenge;
  if (wantsChallenge && email) {
    try {
      const subscriber = await subscribeToChallenge(email, name);
      if (subscriber.lastDaySent === 0) await sendChallengeDay(subscriber, 1);
    } catch (error) {
      console.error("[contact] could not start the challenge", error);
    }
  }

  // Each city's signups go to that city's contact and nowhere else.
  const inbox = getLeadInbox(leadLocation);
  if (!inbox) {
    console.warn(`[contact] no inbox is set for ${city} leads; saved to the dashboard only`);
  }
  const result = inbox
    ? await sendEmail({
        to: inbox,
        subject: city ? `[${city}] ${subjects[formType]}` : subjects[formType],
        html: renderFields(city ? { location: city, ...fields } : fields),
        replyTo: email,
      })
    : ({ ok: false, error: "not_configured" } as const);
  const notified = result.ok;

  if (!stored && !notified) {
    const notConfigured = !result.ok && result.error === "not_configured";
    return NextResponse.json(
      { error: notConfigured ? "not_configured" : "send_failed" },
      { status: notConfigured ? 503 : 502 },
    );
  }

  return NextResponse.json({ ok: true, stored, notified, location: leadLocation });
}
