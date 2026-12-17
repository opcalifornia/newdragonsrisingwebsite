import type { Metadata } from "next";
import Link from "next/link";
import { glossary } from "@/lib/data/glossary";
import { siteConfig } from "@/lib/site-config";
import { JsonLd } from "@/components/json-ld";

export const metadata: Metadata = {
  title: "Glossary of Filipino Martial Arts",
  description:
    "Plain-language definitions of Escrima, Arnis and Kali terms: baston, sinawali, largo mano, punyo, espada y daga and more.",
};

export default function GlossaryPage() {
  const byLetter = new Map<string, typeof glossary>();
  for (const term of glossary) {
    const letter = term.term[0].toUpperCase();
    byLetter.set(letter, [...(byLetter.get(letter) ?? []), term]);
  }
  const letters = [...byLetter.keys()].sort();
  const nameOf = (slug: string) => glossary.find((t) => t.slug === slug)?.term;

  return (
    <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "DefinedTermSet",
          name: "Glossary of Filipino Martial Arts",
          url: `${siteConfig.url}/glossary`,
          hasDefinedTerm: glossary.map((t) => ({
            "@type": "DefinedTerm",
            name: t.term,
            description: t.definition,
            url: `${siteConfig.url}/glossary#${t.slug}`,
          })),
        }}
      />
      <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">The words of the art</p>
      <h1 className="mt-3 font-display text-4xl text-white sm:text-6xl">
        <span className="text-gold-foil">Glossary</span>
      </h1>
      <p className="mt-5 max-w-2xl text-lg text-text-body">
        Filipino martial arts carry their history in their vocabulary — Spanish, Tagalog,
        Cebuano and more, layered together. Spellings and meanings shift between islands and
        between schools; these are the common ones.
      </p>

      <nav aria-label="Jump to letter" className="mt-8 flex flex-wrap gap-2">
        {letters.map((letter) => (
          <a
            key={letter}
            href={`#letter-${letter}`}
            className="flex h-9 w-9 items-center justify-center rounded-sm border border-white/15 font-display text-white transition-colors hover:border-gold-core hover:text-gold-highlight"
          >
            {letter}
          </a>
        ))}
      </nav>

      {letters.map((letter) => (
        <section key={letter} id={`letter-${letter}`} aria-labelledby={`heading-${letter}`} className="mt-14 scroll-mt-24">
          <h2 id={`heading-${letter}`} className="font-display text-5xl text-gold-foil">{letter}</h2>
          <dl className="mt-4 divide-y divide-white/10 border-y border-white/10">
            {byLetter.get(letter)!.map((term) => (
              <div key={term.slug} id={term.slug} className="scroll-mt-24 py-6">
                <dt className="font-display text-2xl text-white">
                  {term.term}
                  {term.also && (
                    <span className="ml-3 font-sans text-sm text-text-muted">also {term.also.join(", ")}</span>
                  )}
                </dt>
                <dd className="mt-2 leading-relaxed text-text-body">
                  {term.definition}
                  {term.related && (
                    <span className="mt-2 block text-sm text-text-muted">
                      See also:{" "}
                      {term.related.map((slug, i) => (
                        <span key={slug}>
                          {i > 0 && ", "}
                          <a href={`#${slug}`} className="text-white underline decoration-gold-core underline-offset-4 hover:text-gold-highlight">
                            {nameOf(slug)}
                          </a>
                        </span>
                      ))}
                    </span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}

      <div className="mt-16 rounded-sm border border-gold-core/40 bg-surface p-8 text-center">
        <p className="font-display text-2xl text-white">Words are the easy part</p>
        <p className="mt-2 text-text-body">The first lessons are free.</p>
        <Link href="/trial" className="mt-5 inline-block rounded-sm bg-red-fill px-6 py-3 text-sm font-medium text-white hover:bg-red-press">
          Start free
        </Link>
      </div>
    </div>
  );
}
