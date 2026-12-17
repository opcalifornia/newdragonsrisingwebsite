import "server-only";
import fs from "node:fs";
import path from "node:path";
import { community, freeShippingThresholdUsd, heroFilm, socialLinks } from "@/lib/site-config";
import { getAllLocations } from "@/lib/data/locations";
import { SACRAMENTO_LEADS_ENV } from "@/lib/lead-routing";
import { ranks } from "@/lib/data/ranks";
import { testimonials } from "@/lib/data/testimonials";
import { products } from "@/lib/data/products";
import { events } from "@/lib/data/events";
import { trainingModules } from "@/lib/data/modules";
import { allAccess, bundles } from "@/lib/data/academy";
import { affiliateSchools, certificationSteps } from "@/lib/data/affiliates";
import { libraryVideos } from "@/lib/data/videos";

export type EnvCheck = { name: string; purpose: string; set: boolean; required: boolean };

/** Which environment variables are set. Values are never read out, only their presence. */
export function getEnvChecks(): EnvCheck[] {
  const check = (name: string, purpose: string, required = true): EnvCheck => ({
    name,
    purpose,
    required,
    set: Boolean(process.env[name]),
  });
  return [
    check("DATABASE_URL", "Postgres. Without it the site runs on a throwaway embedded database."),
    check("SESSION_SECRET", "Signs login sessions. Without it a public placeholder secret is used."),
    check("NEXT_PUBLIC_SITE_URL", "The site's public address, used in links inside emails."),
    check("RESEND_API_KEY", "Sends email: lead notifications to the dojo and the five-day challenge."),
    check("RESEND_FROM_EMAIL", "The address email is sent from (needs a domain verified with Resend).", false),
    check(SACRAMENTO_LEADS_ENV, "Where Sacramento signups are emailed (O.P.). Without it they are saved here under Sacramento and emailed to nobody; they are never sent to the Stockton inbox."),
    check("STRIPE_SECRET_KEY", "Takes payments."),
    check("STRIPE_WEBHOOK_SECRET", "Lets Stripe confirm a payment so enrollment and orders are recorded."),
    check("STRIPE_PRICE_ALL_ACCESS_MONTHLY", "The Stripe Price for monthly all-access, once that plan is priced.", false),
    check("MUX_SIGNING_KEY_ID", "Signed lesson video playback."),
    check("MUX_SIGNING_PRIVATE_KEY", "Signed lesson video playback."),
    check("CRON_SECRET", "Lets the scheduler trigger the daily challenge email."),
  ];
}

export type ContentGap = { item: string; state: string; file: string };

/** What the site is still waiting on from the client, read from the data files themselves. */
export function getContentGaps(): ContentGap[] {
  const gaps: ContentGap[] = [];
  const add = (condition: boolean, item: string, state: string, file: string) => {
    if (condition) gaps.push({ item, state, file });
  };
  const sampleCount = (items: readonly { sample?: boolean }[]) => items.filter((i) => i.sample).length;

  for (const location of getAllLocations()) {
    const file = "src/lib/data/locations.ts";
    const { city } = location;
    add(location.address === null, `${city} address`, "Unknown — “to be announced” shown, no map, no local-business listing", file);
    add(location.schedule.length === 0, `${city} class days and times`, "Empty — “being confirmed” shown, form asks when they're free", file);
    add(location.head === null && location.instructorSlugs.length === 0, `${city} instructors`, "Unnamed — “announced with the schedule” shown", file);
    add(location.phone === null && location.publicEmail === null, `${city} phone and email`, "None — visitors use the message form", file);
    add(location.kidsProgram === null, `${city} kids program`, "Unconfirmed — kids block hidden", file);
  }
  add(ranks.length === 0, "Rank names", "Empty — path shown by course level only", "src/lib/data/ranks.ts");
  add(testimonials.length === 0, "Testimonials", "None — section and page hidden", "src/lib/data/testimonials.ts");
  add(sampleCount(products) > 0, "Products and prices", `${sampleCount(products)} sample products — hidden on the live site`, "src/lib/data/products.ts");
  add(sampleCount(events) > 0, "Seminars and events", `${sampleCount(events)} sample events — hidden on the live site`, "src/lib/data/events.ts");
  add(trainingModules.some((m) => m.outlineIsSample), "Course lesson outlines", "Sample outlines — hidden on the live site", "src/lib/data/modules.ts");
  add(trainingModules.some((m) => m.curriculum.some((u) => u.lessons.some((l) => !l.playbackId))), "Lesson videos", "Not filmed — players show a holding message", "src/lib/data/modules.ts");
  add(sampleCount(bundles) > 0 || bundles.length === 0, "Bundles", "Sample only — hidden on the live site", "src/lib/data/academy.ts");
  add(allAccess.monthlyUsd === null && allAccess.paidInFullUsd === null, "All-access pricing", "Unpriced — plan hidden", "src/lib/data/academy.ts");
  add(certificationSteps.length === 0, "Instructor certification requirements", "Empty — generic wording shown", "src/lib/data/affiliates.ts");
  add(affiliateSchools.length === 0, "Affiliate schools", "None — directory lists headquarters only", "src/lib/data/affiliates.ts");
  add(libraryVideos.length === 0, "Video library", "Empty — holding page shown", "src/lib/data/videos.ts");
  add(!socialLinks.facebook || !socialLinks.instagram, "Social links", "Missing — icons hidden", "src/lib/site-config.ts");
  add(freeShippingThresholdUsd === null, "Free-shipping threshold", "Unset — no free-shipping messaging", "src/lib/site-config.ts");
  add(community === null, "Community link", "Unset — holding page shown", "src/lib/site-config.ts");
  add(!fs.existsSync(path.join(process.cwd(), "public", heroFilm.src)), "Hero film loop", "Not supplied — still photo shown", "public/media/hero-loop.mp4");
  return gaps;
}
