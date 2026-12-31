import type { Metadata } from "next";
import Link from "next/link";
import { getSchoolsByRegion } from "@/lib/data/affiliates";
import { siteConfig } from "@/lib/site-config";
import { artsLine } from "@/lib/data/arts";
import { cityLine, formatAddress, getLocation } from "@/lib/data/locations";
import { TodoBadge } from "@/components/ui/todo-badge";

export const metadata: Metadata = {
  title: "School Directory",
  description: "Schools affiliated with New Dragons Rising and teaching the Mestizo Method, by state.",
};

export default function SchoolsPage() {
  const groups = getSchoolsByRegion();
  const { contact } = siteConfig;
  const sacramento = getLocation("sacramento");
  const stockton = getLocation("stockton");

  return (
    <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6 lg:px-8">
      <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">The Association</p>
      <h1 className="mt-3 font-display text-4xl text-white sm:text-6xl">
        School <span className="text-gold-foil">directory</span>
      </h1>
      <p className="mt-5 max-w-2xl text-lg text-text-body">
        Where the Mestizo Method is taught. Every school listed has been confirmed by New
        Dragons Rising; the date beside it is when we last checked.
      </p>

      <section className="mt-14">
        <h2 className="font-display text-2xl text-gold-core">California</h2>
        <div className="mt-5 rounded-sm border border-gold-core/40 bg-surface p-6">
          <p className="text-xs uppercase tracking-wider text-gold-core">Headquarters</p>
          <p className="mt-2 font-display text-xl text-white">{siteConfig.name}</p>
          <p className="mt-1 text-text-body">
            {contact.address.line1}, {contact.address.city}, {contact.address.state} {contact.address.zip}
          </p>
          <p className="mt-1 text-sm text-text-muted">Grandmaster Rudy Torres · {artsLine(stockton.arts)}</p>
          <Link href="/train" className="mt-4 inline-block border-b border-gold-core pb-1 text-sm text-white hover:text-gold-highlight">
            Train here →
          </Link>
        </div>
        <div className="mt-4 rounded-sm border border-white/10 p-6">
          <p className="text-xs uppercase tracking-wider text-gold-core">{sacramento.descriptor}</p>
          <p className="mt-2 font-display text-xl text-white">
            {siteConfig.name} · {sacramento.city}
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-3 text-text-body">
            {formatAddress(sacramento) ?? `${cityLine(sacramento)}. Training address to be announced.`}
            {!sacramento.address && <TodoBadge what="Sacramento address" />}
          </p>
          <p className="mt-1 text-sm text-text-muted">The same dojo in a second city · {artsLine(sacramento.arts)}</p>
          <Link href={sacramento.href} className="mt-4 inline-block border-b border-gold-core pb-1 text-sm text-white hover:text-gold-highlight">
            Train here →
          </Link>
        </div>
      </section>

      {groups.map(([region, schools]) => (
        <section key={region} className="mt-12">
          <h2 className="font-display text-2xl text-gold-core">{region}</h2>
          <ul className="mt-5 space-y-4">
            {schools.map((school) => (
              <li key={school.slug} className="rounded-sm border border-white/10 p-6">
                <p className="font-display text-xl text-white">{school.name}</p>
                <p className="mt-1 text-text-body">
                  {school.city}, {school.region}
                </p>
                <p className="mt-1 text-sm text-text-muted">
                  {school.headInstructor} · {school.disciplines.join(", ")}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                  {school.website && (
                    <a href={school.website} rel="noopener" className="text-white underline hover:text-gold-highlight">
                      Visit their site
                    </a>
                  )}
                  <span className="text-text-muted">
                    Verified{" "}
                    {new Date(school.verifiedOn).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <div className="mt-16 rounded-sm border border-dashed border-white/15 p-8 text-center">
        <h2 className="font-display text-2xl text-white">
          {groups.length === 0 ? "The first affiliates are being confirmed" : "Teach the Method at your school"}
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-text-body">
          Schools are added here as they affiliate. If you run one and want yours on this
          page, start with the application.
        </p>
        <Link
          href="/affiliates"
          className="mt-6 inline-block rounded-sm bg-red-fill px-6 py-3 text-sm font-medium text-white hover:bg-red-press"
        >
          Affiliate your school
        </Link>
      </div>
    </div>
  );
}
