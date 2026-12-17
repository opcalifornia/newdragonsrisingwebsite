"use client";

import { createLocalStore } from "@/lib/local-store";
import { DEFAULT_LOCATION, isLocationSlug, type LocationSlug } from "@/lib/data/locations";

/**
 * Which training location the visitor last chose or looked at, kept in
 * their own browser so the homepage chooser, the contact page and the
 * forms all agree. Nothing is sent anywhere until they submit a form.
 */
const store = createLocalStore("ndr-location");

/** The chosen location. The home school until the browser says otherwise, so server and first render match. */
export function useLocationChoice(): LocationSlug {
  const raw = store.useRaw();
  return isLocationSlug(raw) ? raw : DEFAULT_LOCATION;
}

export function setLocationChoice(location: LocationSlug) {
  if (store.read() !== location) store.write(location);
}
