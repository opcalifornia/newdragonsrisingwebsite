import { siteConfig, socialLinks } from "@/lib/site-config";
import { artsLine } from "@/lib/data/arts";
import { federation } from "@/lib/data/federation";
import { formatAddress, getAllLocations, type TrainingLocation } from "@/lib/data/locations";

/**
 * Structured data for search engines, built from the same records the
 * pages render. Nothing here is typed in by hand: a location gets a
 * local-business entry only once it has a real street address, so
 * Sacramento appears as a city the association serves today and becomes
 * a full local listing the moment its address is filled in.
 */
const ORG_ID = `${siteConfig.url}/#organization`;
const locationId = (location: TrainingLocation) => `${siteConfig.url}${location.href}#location`;

/** The local-business node for a location, or null while its address is unknown. */
export function locationJsonLd(location: TrainingLocation): Record<string, unknown> | null {
  if (!location.address) return null;
  return {
    "@type": "SportsActivityLocation",
    "@id": locationId(location),
    name: `${siteConfig.name} — ${location.city}`,
    description: `${artsLine(location.arts)} classes in ${location.city}, ${location.region}, at the school founded by Grandmaster Rudy Torres.`,
    url: `${siteConfig.url}${location.href}`,
    image: `${siteConfig.url}/brand/og-base.jpg`,
    parentOrganization: { "@id": ORG_ID },
    address: {
      "@type": "PostalAddress",
      streetAddress: location.address.line1,
      addressLocality: location.city,
      addressRegion: location.region,
      postalCode: location.address.zip,
      addressCountry: "US",
    },
    ...(location.geo && {
      geo: { "@type": "GeoCoordinates", latitude: location.geo.latitude, longitude: location.geo.longitude },
    }),
    ...(location.phone && { telephone: location.phone.display }),
    ...(location.publicEmail && { email: location.publicEmail }),
    areaServed: { "@type": "City", name: location.city },
    hasMap: `https://www.google.com/maps?q=${encodeURIComponent(formatAddress(location) ?? "")}`,
  };
}

/** The association and every location that can be listed, for the whole site. */
export function organizationJsonLd(): Record<string, unknown> {
  const locations = getAllLocations();
  const listed = locations.map(locationJsonLd).filter((node) => node !== null);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SportsOrganization",
        "@id": ORG_ID,
        name: siteConfig.name,
        description: siteConfig.description,
        url: siteConfig.url,
        logo: `${siteConfig.url}/brand/crest-512.png`,
        sport: "Filipino martial arts",
        founder: {
          "@type": "Person",
          name: "Rudy Torres",
          honorificPrefix: "Grandmaster",
          affiliation: { "@type": "Organization", name: federation.name, alternateName: federation.short },
        },
        telephone: siteConfig.contact.phone,
        email: siteConfig.contact.email,
        areaServed: locations.map((location) => ({
          "@type": "City",
          name: location.city,
          containedInPlace: { "@type": "State", name: "California" },
        })),
        location: listed.map((node) => ({ "@id": node["@id"] })),
        sameAs: [socialLinks.facebook, socialLinks.instagram].filter(Boolean),
      },
      ...listed,
    ],
  };
}

export function locationBreadcrumb(location: TrainingLocation): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: siteConfig.name, item: siteConfig.url },
      {
        "@type": "ListItem",
        position: 2,
        name: `Train in ${location.city}`,
        item: `${siteConfig.url}${location.href}`,
      },
    ],
  };
}
