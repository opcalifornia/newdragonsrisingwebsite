import { withoutHiddenSamples } from "@/lib/sample-data";
import { getAllModules, getModuleBySlug, LEVEL_ORDER, type ModuleLevel } from "./modules";

/**
 * How the Academy is sold beyond single courses.
 *
 * TODO(client): bundle contents and prices, and the all-access prices.
 * Until `allAccess` has a price the plan is described on /academy with
 * "ask us" in place of a buy button; the Stripe wiring is already there.
 */

export type Bundle = {
  slug: string;
  title: string;
  blurb: string;
  moduleSlugs: string[];
  priceUsd: number;
  sample?: boolean;
};

export const bundles: Bundle[] = [
  {
    slug: "three-disciplines",
    title: "The Esgrima Courses",
    blurb: "Esgrima Basics, the Arnis course and the Kali course together: everything taught under Esgrima.",
    moduleSlugs: ["esgrima-basics", "arnis-mastery-course", "kali-advanced-techniques"],
    priceUsd: 380,
    sample: true,
  },
];

/**
 * All-access: every course, plus whatever is added while you're a member.
 * `monthlyUsd` is billed through a Stripe subscription whose Price id
 * lives in STRIPE_PRICE_ALL_ACCESS_MONTHLY; `paidInFullUsd` is a one-time
 * payment for lifetime access.
 */
export const allAccess: { monthlyUsd: number | null; paidInFullUsd: number | null } = {
  monthlyUsd: null,
  paidInFullUsd: null,
};

export function getAllBundles() {
  return withoutHiddenSamples(bundles).filter((b) =>
    b.moduleSlugs.every((slug) => getModuleBySlug(slug)),
  );
}

export function getBundleBySlug(slug: string) {
  return getAllBundles().find((b) => b.slug === slug);
}

export function bundleListPrice(bundle: Bundle) {
  return bundle.moduleSlugs.reduce((sum, slug) => sum + (getModuleBySlug(slug)?.priceUsd ?? 0), 0);
}

/** The path: courses grouped by level, in order, skipping levels with nothing in them. */
export function getAcademyPath() {
  const modules = getAllModules();
  return LEVEL_ORDER.map((level: ModuleLevel) => ({
    level,
    modules: modules.filter((m) => m.level === level),
  })).filter((step) => step.modules.length > 0);
}
