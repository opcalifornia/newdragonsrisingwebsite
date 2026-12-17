"use client";

import { useMemo } from "react";
import { createLocalStore } from "@/lib/local-store";

export type Consent = { necessary: true; analytics: boolean };

const store = createLocalStore("ndr-cookie-consent");

function parse(raw: string | null | undefined): Consent | null | undefined {
  if (raw === undefined) return undefined;
  if (raw === null) return null;
  try {
    return JSON.parse(raw) as Consent;
  } catch {
    return null;
  }
}

export function saveConsent(consent: Consent) {
  store.write(JSON.stringify(consent));
}

/** The visitor's choice: `undefined` before the browser has been asked, `null` if they haven't chosen. */
export function useConsent(): Consent | null | undefined {
  const raw = store.useRaw();
  return useMemo(() => parse(raw), [raw]);
}

/** Whether analytics may run. Live: flips the moment the visitor chooses in the banner. */
export function useAnalyticsConsent(): boolean {
  return useConsent()?.analytics ?? false;
}
