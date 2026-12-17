/**
 * The affiliate and instructor program.
 *
 * What is REAL: the association's standing invitation to outside schools
 * and martial artists (content/source/home.md, "Invitation to the Martial
 * Arts Community").
 *
 * What is EMPTY on purpose: what certification requires, what anything
 * costs, and who is affiliated. /affiliates shows the invitation and both
 * application forms; the requirements list and the fee lines stay hidden
 * until filled in, and /schools shows no schools until one is added.
 *
 * TODO(client): the certification steps (what an instructor must hold,
 * complete and demonstrate), the fee for certification, affiliate dues,
 * and each confirmed affiliate school.
 */

export type CertificationStep = { title: string; detail: string };

export const certificationSteps: CertificationStep[] = [];

export const programFees: { certificationUsd: number | null; affiliateAnnualUsd: number | null } = {
  certificationUsd: null,
  affiliateAnnualUsd: null,
};

export type AffiliateSchool = {
  slug: string;
  name: string;
  city: string;
  /** Two-letter US state, or the country name for schools abroad. */
  region: string;
  country: string;
  headInstructor: string;
  disciplines: string[];
  website?: string;
  /** ISO date NDR last confirmed this school's standing. */
  verifiedOn: string;
};

export const affiliateSchools: AffiliateSchool[] = [];

export function getSchoolsByRegion() {
  const groups = new Map<string, AffiliateSchool[]>();
  for (const school of affiliateSchools) {
    const key = school.country === "USA" ? school.region : school.country;
    groups.set(key, [...(groups.get(key) ?? []), school]);
  }
  return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));
}
