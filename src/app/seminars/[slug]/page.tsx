import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllEvents, getEventBySlug, isPast } from "@/lib/data/events";
import { getRecordingForEvent } from "@/lib/data/products";
import { siteConfig } from "@/lib/site-config";
import { JsonLd } from "@/components/json-ld";
import { Photo } from "@/components/ui/photo";
import { SampleBadge } from "@/components/ui/sample-badge";
import {
  PaidSeminarRegisterButton,
  FreeSeminarRegisterForm,
} from "@/components/seminars/seminar-register";

export function generateStaticParams() {
  return getAllEvents().map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = getEventBySlug(slug);
  if (!event) return {};
  return { title: event.title, description: event.description };
}

const PT = { timeZone: "America/Los_Angeles" } as const;

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = getEventBySlug(slug);
  if (!event) notFound();

  const past = isPast(event);
  const recording = getRecordingForEvent(event.slug);
  const start = new Date(event.startsAt);
  const end = new Date(event.endsAt);
  const { address } = siteConfig.contact;

  return (
    <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Event",
          name: event.title,
          description: event.description,
          startDate: event.startsAt,
          endDate: event.endsAt,
          eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
          eventStatus: "https://schema.org/EventScheduled",
          location: {
            "@type": "Place",
            name: siteConfig.name,
            address: {
              "@type": "PostalAddress",
              streetAddress: address.line1,
              addressLocality: address.city,
              addressRegion: address.state,
              postalCode: address.zip,
              addressCountry: "US",
            },
          },
          organizer: { "@type": "Organization", name: siteConfig.name, url: siteConfig.url },
          offers: {
            "@type": "Offer",
            price: event.priceUsd,
            priceCurrency: "USD",
            url: `${siteConfig.url}/seminars/${event.slug}`,
            availability: past ? "https://schema.org/SoldOut" : "https://schema.org/InStock",
          },
        }}
      />

      <Photo
        src="/images/dojo/partner-drill-01.jpg"
        alt="Two students drilling with sticks on the mat at New Dragons Rising."
        sizes="(min-width: 1024px) 56rem, 100vw"
        priority
        className="aspect-[16/7] w-full"
      />

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">
          {start.toLocaleDateString("en-US", { ...PT, weekday: "long", month: "long", day: "numeric", year: "numeric" })}
        </p>
        {event.sample && <SampleBadge />}
      </div>
      <h1 className="mt-3 font-display text-4xl text-white sm:text-5xl">{event.title}</h1>
      <p className="mt-4 text-text-muted">
        {start.toLocaleTimeString("en-US", { ...PT, hour: "numeric", minute: "2-digit" })} –{" "}
        {end.toLocaleTimeString("en-US", { ...PT, hour: "numeric", minute: "2-digit", timeZoneName: "short" })}
        {" · "}
        {event.location}
      </p>
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-text-body">{event.description}</p>

      {past ? (
        <div className="mt-10">
          <p className="text-text-muted">This event has concluded.</p>
          {recording && (
            <Link
              href={`/shop/${recording.slug}`}
              className="mt-4 inline-block rounded-sm bg-red-core px-6 py-3 text-sm font-medium text-white hover:bg-red-press"
            >
              Watch the recording — ${recording.priceUsd}
            </Link>
          )}
        </div>
      ) : (
        <div className="mt-10 max-w-md">
          {event.priceUsd === 0 ? (
            <FreeSeminarRegisterForm eventTitle={event.title} />
          ) : (
            <PaidSeminarRegisterButton eventSlug={event.slug} priceUsd={event.priceUsd} />
          )}
          <a
            href={`/api/calendar?event=${event.slug}`}
            className="mt-4 block text-center text-sm text-text-muted underline hover:text-white"
          >
            Add to calendar
          </a>
        </div>
      )}
    </div>
  );
}
