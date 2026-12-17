import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { siteConfig } from "@/lib/site-config";
import { getAllModules } from "@/lib/data/modules";
import { getGlossaryTerm } from "@/lib/data/glossary";
import { Photo } from "@/components/ui/photo";
import { ModuleCard } from "@/components/modules/module-card";
import { JsonLd } from "@/components/json-ld";

/**
 * Local landing pages: one per art, for people searching "<art> classes
 * Stockton". Each is built from facts the site already holds — the
 * address, the glossary's definition of the art, the matching course and
 * its heritage passage — so the three pages differ in substance, not
 * just in which keyword is swapped in.
 */
const PAGES = {
  "escrima-stockton": {
    art: "Escrima",
    glossary: "escrima",
    discipline: "Escrima",
    image: "/images/dojo/partner-drill-01.jpg",
    alt: "Two students drilling stick against padded stick on the mat.",
  },
  "arnis-stockton": {
    art: "Arnis",
    glossary: "arnis",
    discipline: "Arnis",
    image: "/images/dojo/sparring-overhead.jpg",
    alt: "Two men sparring with rattan sticks, one striking from overhead.",
  },
  "kali-stockton": {
    art: "Kali",
    glossary: "kali",
    discipline: "Kali",
    image: "/images/dojo/group-blades.jpg",
    alt: "Five members in black uniforms holding training blades.",
  },
} as const;

type Slug = keyof typeof PAGES;

export function generateStaticParams() {
  return Object.keys(PAGES).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = PAGES[slug as Slug];
  if (!page) return {};
  return {
    title: `${page.art} Classes in Stockton, CA`,
    description: `${page.art} classes in Stockton, California at New Dragons Rising, ${siteConfig.contact.address.line1}. Taught through the Mestizo Method founded by Grandmaster Rudy Torres. Book a trial class.`,
    alternates: { canonical: `/classes/${slug}` },
  };
}

export default async function LocalClassPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = PAGES[slug as Slug];
  if (!page) notFound();

  const { contact } = siteConfig;
  const term = getGlossaryTerm(page.glossary);
  const courses = getAllModules().filter((m) => m.discipline === page.discipline);
  const others = (Object.keys(PAGES) as Slug[]).filter((s) => s !== slug);

  return (
    <div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Train in Stockton", item: `${siteConfig.url}/train` },
            { "@type": "ListItem", position: 2, name: `${page.art} classes`, item: `${siteConfig.url}/classes/${slug}` },
          ],
        }}
      />

      <section className="relative isolate overflow-hidden border-b border-white/10">
        <Photo src={page.image} alt="" sizes="100vw" priority className="absolute inset-0 -z-10 rounded-none opacity-40" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-black via-black/75 to-black/10" />
        <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
          <p className="text-sm uppercase tracking-[0.3em] text-gold-core">Stockton, California</p>
          <h1 className="mt-4 max-w-4xl font-display text-4xl leading-[1.05] text-white sm:text-6xl">
            <span className="text-gold-foil">{page.art}</span> classes in Stockton
          </h1>
          <p className="mt-6 max-w-2xl text-xl leading-relaxed text-text-body">
            {siteConfig.name} teaches {page.art} at {contact.address.line1}, as part of the
            Mestizo Method founded by Grandmaster Rudy Torres.
          </p>
          <div className="mt-9 flex flex-col gap-4 sm:flex-row">
            <Link
              href="/train#book"
              className="rounded-sm bg-red-fill px-8 py-3.5 text-center text-sm font-medium text-white transition-colors hover:bg-red-press"
            >
              Book a trial class
            </Link>
            <a
              href={contact.phoneHref}
              className="rounded-sm border border-gold-core/60 px-8 py-3.5 text-center text-sm font-medium text-white transition-colors hover:border-gold-highlight hover:text-gold-highlight"
            >
              Call {contact.phone}
            </a>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-20 px-4 py-20 sm:px-6 lg:px-8">
        {term && (
          <section aria-labelledby="what-heading" className="max-w-3xl">
            <h2 id="what-heading" className="font-display text-3xl text-white">What is {page.art}?</h2>
            <p className="mt-5 text-lg leading-relaxed text-text-body">{term.definition}</p>
            <p className="mt-4 text-lg leading-relaxed text-text-body">
              At {siteConfig.name} it isn&rsquo;t taught on its own. The Mestizo Method
              integrates Esgrima, Kali and Arnis into one practice, so a student of one is
              learning all three.
            </p>
            <Link href="/glossary" className="mt-5 inline-block border-b border-gold-core pb-1 text-sm text-white hover:text-gold-highlight">
              More terms in the glossary →
            </Link>
          </section>
        )}

        {courses.length > 0 && (
          <section aria-labelledby="course-heading">
            <h2 id="course-heading" className="font-display text-3xl text-white">The {page.art} course</h2>
            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[22rem_1fr] lg:items-start">
              <div className="space-y-6">
                {courses.map((m) => (
                  <ModuleCard key={m.slug} module={m} />
                ))}
              </div>
              <blockquote className="border-l-2 border-gold-core pl-6 font-display text-xl italic leading-relaxed text-white/90">
                &ldquo;{courses[0].heritage}&rdquo;
              </blockquote>
            </div>
          </section>
        )}

        <section aria-labelledby="where-heading" className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          <div>
            <h2 id="where-heading" className="font-display text-3xl text-white">Where we train</h2>
            <address className="mt-5 space-y-1 text-lg not-italic text-text-body">
              <p className="text-white">{siteConfig.name}</p>
              <p>{contact.address.line1}</p>
              <p>{contact.address.city}, {contact.address.state} {contact.address.zip}</p>
              <p><a href={contact.phoneHref} className="hover:text-white">{contact.phone}</a></p>
            </address>
            <Link href="/train" className="mt-6 inline-block border-b border-gold-core pb-1 text-sm text-white hover:text-gold-highlight">
              What a first class is like →
            </Link>
          </div>
          <div>
            <h2 className="font-display text-3xl text-white">Also taught here</h2>
            <ul className="mt-5 space-y-3">
              {others.map((s) => (
                <li key={s}>
                  <Link href={`/classes/${s}`} className="text-lg text-white underline decoration-gold-core underline-offset-4 hover:text-gold-highlight">
                    {PAGES[s].art} classes in Stockton
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/academy" className="text-lg text-white underline decoration-gold-core underline-offset-4 hover:text-gold-highlight">
                  Not in Stockton? Learn online
                </Link>
              </li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
