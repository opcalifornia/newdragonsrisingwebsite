"use client";

import { useEffect } from "react";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { getAllLocations, isLocationSlug, type LocationSlug } from "@/lib/data/locations";
import { setLocationChoice, useLocationChoice } from "@/lib/location-choice";

const optionClass = (active: boolean) =>
  cn(
    "flex min-h-11 flex-1 items-center justify-center gap-2 rounded-sm px-4 py-2 text-sm transition-colors sm:flex-none sm:px-5",
    active
      ? "bg-gold-core/15 text-white ring-1 ring-inset ring-gold-core"
      : "text-text-body hover:bg-white/5 hover:text-white",
  );

/**
 * Stockton / Sacramento.
 *
 * With `page` it is navigation between the two cities' own pages (each
 * city keeps its own URL, title and local-business data), and it records
 * the page being viewed as the visitor's location. Without it, it is a
 * toggle that switches the content around it in place. Either way the
 * choice is remembered, so the next page opens on the same city.
 */
export function LocationSwitcher({
  page,
  label = "Location",
  className,
}: {
  /** The city whose page this is. Omit for an in-place toggle. */
  page?: LocationSlug;
  label?: string;
  className?: string;
}) {
  const chosen = useLocationChoice();
  const locations = getAllLocations();

  useEffect(() => {
    if (page) {
      setLocationChoice(page);
      return;
    }
    // A link such as /contact?location=sacramento opens on that city.
    const asked = new URLSearchParams(window.location.search).get("location");
    if (isLocationSlug(asked)) setLocationChoice(asked);
  }, [page]);

  const frame = cn("flex flex-wrap items-center gap-x-4 gap-y-2", className);
  const caption = (
    <span className="flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-gold-core">
      <MapPin aria-hidden="true" size={14} />
      {label}
    </span>
  );
  const track = "flex w-full gap-1 rounded-sm border border-white/15 bg-black/60 p-1 sm:w-auto";

  if (page) {
    return (
      <nav aria-label="Training locations" className={frame}>
        {caption}
        <div className={track}>
          {locations.map((location) => (
            <Link
              key={location.slug}
              href={location.href}
              aria-current={location.slug === page ? "page" : undefined}
              onClick={() => setLocationChoice(location.slug)}
              className={optionClass(location.slug === page)}
            >
              {location.city}
            </Link>
          ))}
        </div>
      </nav>
    );
  }

  return (
    <div role="group" aria-label="Choose a training location" className={frame}>
      {caption}
      <div className={track}>
        {locations.map((location) => (
          <button
            key={location.slug}
            type="button"
            aria-pressed={location.slug === chosen}
            onClick={() => setLocationChoice(location.slug)}
            className={optionClass(location.slug === chosen)}
          >
            {location.city}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Shows its children only while `location` is the chosen one. Both cities are in the page's HTML. */
export function LocationPanel({
  location,
  children,
  className,
}: {
  location: LocationSlug;
  children: React.ReactNode;
  className?: string;
}) {
  const chosen = useLocationChoice();
  return (
    <div hidden={chosen !== location} className={className} data-location={location}>
      {children}
    </div>
  );
}
