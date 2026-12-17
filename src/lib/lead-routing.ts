import "server-only";
import { siteConfig } from "@/lib/site-config";
import type { LocationSlug } from "@/lib/data/locations";

/**
 * Who is emailed about a lead.
 *
 * A lead with no location (free online lessons, affiliates, seminars) and
 * a Stockton lead go to the association's own inbox. A Sacramento lead
 * goes only to the Sacramento contact, at the address in
 * SACRAMENTO_LEADS_EMAIL — an environment variable so a personal address
 * stays out of the repository and can change without a deploy.
 *
 * There is deliberately no fallback from Sacramento to the Stockton
 * inbox. While the variable is unset a Sacramento lead is still saved,
 * tagged, and visible under Sacramento in /admin, which also shows the
 * variable as missing; it is just not emailed to anyone.
 */
export const SACRAMENTO_LEADS_ENV = "SACRAMENTO_LEADS_EMAIL";

export function getLeadInbox(location: LocationSlug | null): string | null {
  if (location === "sacramento") return process.env[SACRAMENTO_LEADS_ENV]?.trim() || null;
  return siteConfig.contact.email;
}
