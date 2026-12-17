import { siteConfig } from "@/lib/site-config";
import { formatAddress, cityLine, type TrainingLocation } from "@/lib/data/locations";
import { getWeek, time12 } from "@/lib/data/schedule";
import { getFirstClassGuide } from "@/lib/data/first-class";
import { getInstructorBySlug } from "@/lib/content/instructors";
import { SampleBadge } from "@/components/ui/sample-badge";
import { TodoBadge } from "@/components/ui/todo-badge";

/**
 * The sections every training location shows, each reading from the
 * location record. Where a fact has not been supplied they say so
 * plainly instead of hiding the gap or filling it in.
 */

export function ClassSchedule({ location }: { location: TrainingLocation }) {
  const week = getWeek(location.slug);
  const id = `${location.slug}-schedule-heading`;

  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="font-display text-3xl text-white">Class schedule</h2>
      {week.length === 0 ? (
        <div className="mt-6 rounded-sm border border-dashed border-white/20 p-6">
          <p className="flex flex-wrap items-center gap-3 text-lg text-white">
            {location.city} class days and times are being confirmed.
            <TodoBadge what={`${location.city} days and times`} />
          </p>
          <p className="mt-2 text-text-body">
            Tell us when you&rsquo;re free and we&rsquo;ll reply with a class that fits.
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {week.map(({ day, slots }) => (
            <div key={day} className="grid grid-cols-1 gap-3 border-t border-white/10 pt-5 sm:grid-cols-[9rem_1fr]">
              <h3 className="font-display text-lg text-gold-core">{day}</h3>
              <ul className="space-y-3">
                {slots.map((slot) => {
                  const instructor = slot.instructorSlug ? getInstructorBySlug(slot.instructorSlug) : undefined;
                  return (
                    <li key={slot.id} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                      <span className="text-white">
                        {slot.name} <span className="text-sm text-text-muted">· {slot.audience}</span>
                      </span>
                      <span className="text-sm text-text-body">
                        {time12(slot.start)} – {time12(slot.end)}
                        {instructor && <span className="text-text-muted"> · {instructor.name}</span>}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export function KidsBlock({ location }: { location: TrainingLocation }) {
  const kids = location.kidsProgram;
  if (!kids) return null;
  const id = `${location.slug}-kids-heading`;
  return (
    <section aria-labelledby={id} className="rounded-sm border border-gold-core/40 bg-surface p-8">
      <h2 id={id} className="font-display text-3xl text-white">Kids train here too</h2>
      <p className="mt-4 text-lg text-text-body">
        We teach students from age {kids.minAge}
        {kids.maxAge ? ` to ${kids.maxAge}` : " up"},{" "}
        {kids.format === "own-classes" ? "in their own classes." : "on the mat alongside the adults."}
      </p>
      {kids.notes && <p className="mt-3 text-text-body">{kids.notes}</p>}
    </section>
  );
}

export function FirstClassGuide({
  location,
  heading = "Your first class",
}: {
  location: TrainingLocation;
  heading?: string;
}) {
  const guide = getFirstClassGuide(location.slug);
  if (guide.length === 0) return null;
  const id = `${location.slug}-first-class-heading`;
  return (
    <section aria-labelledby={id}>
      <div className="flex flex-wrap items-center gap-3">
        <h2 id={id} className="font-display text-3xl text-white">{heading}</h2>
        {guide.some((g) => g.sample) && <SampleBadge label="Answers to confirm" />}
      </div>
      <p className="mt-3 text-text-muted">Everyone on the mat had a first day. Here&rsquo;s what yours looks like.</p>
      <dl className="mt-8 space-y-6">
        {guide.map((item) => (
          <div key={item.question} className="border-l-2 border-red-core pl-5">
            <dt className="font-display text-lg text-white">{item.question}</dt>
            <dd className="mt-1.5 text-text-body">{item.answer}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function FindUs({ location }: { location: TrainingLocation }) {
  const address = formatAddress(location);
  const id = `${location.slug}-find-heading`;
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="font-display text-3xl text-white">Find us</h2>
      <address className="mt-5 space-y-1 text-lg not-italic text-text-body">
        <p className="text-white">
          {siteConfig.name} · {location.city}
        </p>
        {location.address?.venue && <p>{location.address.venue}</p>}
        {address ? (
          <p>{address}</p>
        ) : (
          <p className="flex flex-wrap items-center gap-3">
            {cityLine(location)}. Training address to be announced.
            <TodoBadge what={`${location.city} address`} />
          </p>
        )}
        {location.phone && (
          <p>
            <a href={location.phone.href} className="hover:text-white">{location.phone.display}</a>
          </p>
        )}
      </address>
      {address && (
        <>
          <div className="mt-6 aspect-video overflow-hidden rounded-sm border border-white/10">
            <iframe
              title={`Map to ${siteConfig.name} in ${location.city}`}
              className="h-full w-full grayscale invert-[0.9]"
              loading="lazy"
              src={`https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`}
            />
          </div>
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`}
            className="mt-4 inline-block border-b border-gold-core pb-1 text-sm text-white hover:text-gold-highlight"
          >
            Get directions →
          </a>
        </>
      )}
    </section>
  );
}
