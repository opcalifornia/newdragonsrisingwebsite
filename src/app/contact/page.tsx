import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { siteConfig } from "@/lib/site-config";
import { cityLine, formatAddress, getAllLocations } from "@/lib/data/locations";
import { ContactForm } from "@/components/contact/contact-form";
import { TodoBadge } from "@/components/ui/todo-badge";
import { LocationPanel, LocationSwitcher } from "@/components/location/location-switcher";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact New Dragons Rising: the home school in Stockton, CA, or the new Sacramento location. Phone, email, address and a message form for each.",
  alternates: { canonical: "/contact" },
};

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div>
    <dt className="text-sm text-text-muted">{label}</dt>
    <dd className="text-white">{children}</dd>
  </div>
);

export default function ContactPage() {
  const locations = getAllLocations();

  return (
    <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <Reveal>
        <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">Contact</p>
        <h1 className="mt-3 font-display text-4xl text-white sm:text-5xl">Visit the Dojo</h1>
        <p className="mt-4 max-w-2xl text-lg text-text-body">
          Two cities, one school. Choose the one you want to reach and your message goes to
          the people there.
        </p>
      </Reveal>

      <LocationSwitcher className="mt-10" label="Contact" />

      <div className="mt-10 grid grid-cols-1 gap-14 lg:grid-cols-2">
        <div>
          {locations.map((location) => {
            const address = formatAddress(location);
            return (
              <LocationPanel key={location.slug} location={location.slug}>
                <h2 className="font-display text-2xl text-white">
                  {siteConfig.name} · {location.city}
                </h2>
                <p className="mt-1 text-sm uppercase tracking-[0.2em] text-gold-core">{location.descriptor}</p>

                <dl className="mt-8 space-y-6 text-lg">
                  {location.phone && (
                    <Row label="Phone">
                      <a href={location.phone.href} className="hover:text-red-highlight">{location.phone.display}</a>
                    </Row>
                  )}
                  {location.publicEmail && (
                    <Row label="Email">
                      <a href={`mailto:${location.publicEmail}`} className="break-all hover:text-red-highlight">
                        {location.publicEmail}
                      </a>
                    </Row>
                  )}
                  {!location.phone && !location.publicEmail && (
                    <Row label="Phone and email">
                      <span className="flex flex-wrap items-center gap-3">
                        Use the message form for now.
                        <TodoBadge what={`${location.city} phone and email`} />
                      </span>
                    </Row>
                  )}
                  <Row label="Address">
                    {address ? (
                      <>
                        {location.address?.venue && <>{location.address.venue}<br /></>}
                        {location.address?.line1}
                        <br />
                        {cityLine(location)} {location.address?.zip}
                      </>
                    ) : (
                      <span className="flex flex-wrap items-center gap-3">
                        {cityLine(location)}. Training address to be announced.
                        <TodoBadge what={`${location.city} address`} />
                      </span>
                    )}
                  </Row>
                  <Row label="Class times">
                    {location.schedule.length > 0 ? (
                      <Link href={location.href} className="underline hover:text-red-highlight">
                        See the {location.city} schedule
                      </Link>
                    ) : (
                      <span className="flex flex-wrap items-center gap-3">
                        Being confirmed. Ask in your message and we&rsquo;ll tell you what&rsquo;s running.
                        <TodoBadge what={`${location.city} days and times`} />
                      </span>
                    )}
                  </Row>
                  {location.enrollmentContact && (
                    <Row label="Enrollment">
                      {location.enrollmentContact.name} handles enrollment for {location.city}.
                    </Row>
                  )}
                </dl>

                {address && (
                  <div className="mt-10 aspect-video overflow-hidden rounded-sm border border-surface-border">
                    <iframe
                      title={`Map to ${siteConfig.name} in ${location.city}`}
                      className="h-full w-full grayscale invert-[0.9]"
                      loading="lazy"
                      src={`https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`}
                    />
                  </div>
                )}

                <Link
                  href={location.href}
                  className="mt-8 inline-block border-b border-gold-core pb-1 text-sm text-white hover:text-gold-highlight"
                >
                  Training in {location.city} →
                </Link>
              </LocationPanel>
            );
          })}
        </div>

        <Reveal delay={0.1}>
          <ContactForm />
        </Reveal>
      </div>
    </div>
  );
}
