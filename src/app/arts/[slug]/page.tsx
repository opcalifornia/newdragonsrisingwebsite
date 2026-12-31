import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllInstructors } from "@/lib/content/instructors";
import { ART_SLUGS, getArt, getArts, listsArt } from "@/lib/data/arts";
import { getGlossaryTerm } from "@/lib/data/glossary";
import { DEFAULT_LOCATION, formatAddress, getAllLocations, getLocation } from "@/lib/data/locations";
import { getAllModules } from "@/lib/data/modules";
import { TRIAL_MODULE_SLUG } from "@/lib/data/trial-offer";
import { siteConfig } from "@/lib/site-config";
import { JsonLd } from "@/components/json-ld";
import { ModuleCard } from "@/components/modules/module-card";
import { InstructorPortrait } from "@/components/ui/instructor-portrait";
import { Photo } from "@/components/ui/photo";

/**
 * One page per art: what it is, what is taught under it, its courses in
 * the Academy, where to train it in person and whose background includes
 * it. Built from the arts list, the glossary, the course data and the
 * instructor files; where the dojo has not yet described an art, the
 * page says less rather than filling the gap.
 */
export function generateStaticParams() {
  return ART_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const art = getArt(slug);
  if (!art) return {};
  const under = art.branches.length > 0 ? `, with ${art.branches.map((b) => b.name).join(" and ")} taught under it` : "";
  return {
    title: art.name,
    description: `${art.name} at ${siteConfig.name}${under}: what it is, the courses in the Academy and where to train it in person.`,
    alternates: { canonical: `/arts/${art.slug}` },
  };
}

export default async function ArtPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const art = getArt(slug);
  if (!art) notFound();

  const term = art.glossary ? getGlossaryTerm(art.glossary) : undefined;
  const courses = getAllModules().filter((m) => m.art === art.slug);
  const hasFreeUnit = courses.some((m) => m.slug === TRIAL_MODULE_SLUG);
  const home = getLocation(DEFAULT_LOCATION);
  const homeAddress = formatAddress(home);
  const elsewhere = getAllLocations().filter((l) => l.slug !== home.slug);
  const people = getAllInstructors().filter((i) => listsArt(i.disciplines, art));
  const others = getArts().filter((a) => a.slug !== art.slug);
  const link = "border-b border-gold-core pb-0.5 text-sm text-white hover:text-gold-highlight";

  return (
    <div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "The arts", item: `${siteConfig.url}/arts` },
            { "@type": "ListItem", position: 2, name: art.name, item: `${siteConfig.url}/arts/${art.slug}` },
          ],
        }}
      />

      <section className="relative isolate overflow-hidden border-b border-white/10">
        <Photo src={art.image.src} alt="" sizes="100vw" priority className="absolute inset-0 -z-10 rounded-none opacity-40" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-black via-black/80 to-black/20" />
        <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
          <p className="text-sm uppercase tracking-[0.3em] text-gold-core">
            <Link href="/arts" className="hover:text-gold-highlight">
              The arts
            </Link>
          </p>
          <h1 className="mt-4 font-display text-5xl leading-[1.05] text-white sm:text-7xl">
            <span className="text-gold-foil">{art.name}</span>
          </h1>
          <p className="mt-6 max-w-2xl text-xl leading-relaxed text-text-body">
            {art.branches.length > 0
              ? `${art.branches.map((b) => b.name).join(" and ")} are taught under ${art.name} at ${siteConfig.name}.`
              : `Taught at ${siteConfig.name}, alongside ${others.map((a) => a.name).join(" and ")}.`}
          </p>
          <div className="mt-9 flex flex-col gap-4 sm:flex-row">
            <Link
              href={hasFreeUnit ? "/trial" : `${home.href}#book`}
              className="rounded-sm bg-red-fill px-8 py-3.5 text-center text-sm font-medium text-white transition-colors hover:bg-red-press"
            >
              {hasFreeUnit ? "Start with free lessons" : "Book a trial class"}
            </Link>
            <Link
              href={art.classPage}
              className="rounded-sm border border-gold-core/60 px-8 py-3.5 text-center text-sm font-medium text-white transition-colors hover:border-gold-highlight hover:text-gold-highlight"
            >
              {art.name} classes in {home.city}
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-20 px-4 py-20 sm:px-6 lg:px-8">
        <section aria-labelledby="what-heading" className="max-w-3xl">
          <h2 id="what-heading" className="font-display text-3xl text-white">
            What is {art.name}?
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-text-body">{term ? term.definition : art.what}</p>
          <p className="mt-4 border-l-2 border-gold-core pl-5 leading-relaxed text-text-body">{art.fromTheAssociation}</p>
          {art.alsoSpelled.length > 0 && (
            <p className="mt-4 text-sm text-text-muted">Also written {art.alsoSpelled.join(" or ")}.</p>
          )}
        </section>

        {art.branches.length > 0 && (
          <section aria-labelledby="under-heading">
            <h2 id="under-heading" className="font-display text-3xl text-white">
              Taught under {art.name}
            </h2>
            <ul className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              {art.branches.map((branch) => {
                const definition = getGlossaryTerm(branch.glossary)?.definition;
                const branchCourses = courses.filter((m) => m.discipline === branch.name);
                return (
                  <li
                    key={branch.slug}
                    id={branch.slug}
                    className="scroll-mt-24 rounded-sm border border-surface-border bg-surface p-6 sm:p-8"
                  >
                    <h3 className="font-display text-2xl text-white">{branch.name}</h3>
                    {definition && <p className="mt-3 leading-relaxed text-text-body">{definition}</p>}
                    <ul className="mt-5 flex flex-col gap-3">
                      {branchCourses.map((m) => (
                        <li key={m.slug}>
                          <Link href={`/modules/${m.slug}`} className={link}>
                            {m.title} · ${m.priceUsd} →
                          </Link>
                        </li>
                      ))}
                      <li>
                        <Link href={branch.classPage} className={link}>
                          {branch.name} classes in {home.city} →
                        </Link>
                      </li>
                    </ul>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <section aria-labelledby="online-heading">
          <h2 id="online-heading" className="font-display text-3xl text-white">
            Learn it online
          </h2>
          {courses.length > 0 ? (
            <>
              <ul className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {courses.map((m) => (
                  <li key={m.slug}>
                    <ModuleCard module={m} />
                  </li>
                ))}
              </ul>
              <Link href={`/academy#${art.slug}`} className={`mt-8 inline-block ${link}`}>
                {art.name} in the Academy →
              </Link>
            </>
          ) : (
            <p className="mt-5 max-w-2xl rounded-sm border border-dashed border-white/25 p-6 leading-relaxed text-text-body">
              The {art.name} course is being prepared, so there is nothing to watch yet. For now it is
              taught in person.
            </p>
          )}
        </section>

        <section aria-labelledby="where-heading" className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          <div>
            <h2 id="where-heading" className="font-display text-3xl text-white">
              Train it in person
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-text-body">
              {homeAddress ? `The home school is at ${homeAddress}.` : `The home school is in ${home.city}.`}
            </p>
            <ul className="mt-6 flex flex-col gap-3">
              <li>
                <Link href={art.classPage} className={link}>
                  {art.name} classes in {home.city} →
                </Link>
              </li>
              {elsewhere.map((l) => (
                <li key={l.slug}>
                  <Link href={l.href} className={link}>
                    Ask about {art.name} in {l.city} →
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-display text-3xl text-white">The other arts</h2>
            <ul className="mt-5 space-y-3">
              {others.map((a) => (
                <li key={a.slug}>
                  <Link
                    href={`/arts/${a.slug}`}
                    className="text-lg text-white underline decoration-gold-core underline-offset-4 hover:text-gold-highlight"
                  >
                    {a.name}
                    {a.branches.length > 0 && `, with ${a.branches.map((b) => b.name).join(" and ")}`}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {people.length > 0 && (
          <section aria-labelledby="people-heading">
            <h2 id="people-heading" className="font-display text-3xl text-white">
              {art.name} in their background
            </h2>
            <p className="mt-3 text-text-muted">Instructors whose listed arts include it.</p>
            <ul className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
              {people.map((person) => (
                <li key={person.slug}>
                  <Link
                    href={`/instructors/${person.slug}`}
                    className="group block overflow-hidden rounded-sm border border-surface-border bg-surface transition-colors hover:border-gold-core motion-reduce:transition-none"
                  >
                    <InstructorPortrait
                      name={person.name}
                      image={person.image}
                      sizes="(min-width: 1024px) 25vw, 50vw"
                      className="rounded-none"
                    />
                    <span className="block p-4">
                      <span className="block font-display text-base text-white group-hover:text-gold-highlight">
                        {person.name}
                      </span>
                      <span className="mt-1 block text-xs text-text-muted">{person.title}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
