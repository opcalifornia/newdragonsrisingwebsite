import { NextResponse } from "next/server";
import { buildIcs, pacificTime } from "@/lib/ics";
import { getEventBySlug } from "@/lib/data/events";
import { getSlotById } from "@/lib/data/schedule";
import { siteConfig } from "@/lib/site-config";

const address = `${siteConfig.contact.address.line1}, ${siteConfig.contact.address.city}, ${siteConfig.contact.address.state} ${siteConfig.contact.address.zip}`;

function ics(body: string, filename: string) {
  return new NextResponse(body, {
    headers: {
      "content-type": "text/calendar; charset=utf-8",
      "content-disposition": `attachment; filename="${filename}.ics"`,
    },
  });
}

/**
 * A calendar file for a seminar (?event=slug) or a trial class
 * (?slot=id&date=YYYY-MM-DD). Everything in the file comes from the site's
 * own data; the query only picks which record.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const origin = new URL(request.url).origin;

  const eventSlug = params.get("event");
  if (eventSlug) {
    const event = getEventBySlug(eventSlug);
    if (!event) return NextResponse.json({ error: "unknown_event" }, { status: 404 });
    return ics(
      buildIcs({
        uid: `${event.slug}@newdragonsrising.com`,
        title: `${event.title} — ${siteConfig.name}`,
        description: event.description,
        location: address,
        start: new Date(event.startsAt),
        end: new Date(event.endsAt),
        url: `${origin}/seminars/${event.slug}`,
      }),
      event.slug,
    );
  }

  const slot = getSlotById(params.get("slot") ?? "");
  const date = params.get("date") ?? "";
  if (slot && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return ics(
      buildIcs({
        uid: `trial-${slot.id}-${date}@newdragonsrising.com`,
        title: `Trial class: ${slot.name} — ${siteConfig.name}`,
        description: "Your first class. Wear something you can move in and bring water.",
        location: address,
        start: pacificTime(date, slot.start),
        end: pacificTime(date, slot.end),
        url: `${origin}/train`,
      }),
      `ndr-trial-${date}`,
    );
  }

  return NextResponse.json({ error: "invalid_request" }, { status: 400 });
}
