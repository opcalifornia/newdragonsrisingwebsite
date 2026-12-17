import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AboutTabs } from "@/components/layout/about-tabs";
import { Reveal } from "@/components/motion/reveal";
import { lineageArchive } from "@/lib/data/lineage";

export const metadata: Metadata = {
  title: "Lineage",
  description:
    "The lineage archive of New Dragons Rising: Grandmaster Rudy Torres, the Torres Dojo, the Mestizo Method and the people who carry it — each entry with its source.",
};

export default function LineagePage() {
  const entries = [...lineageArchive].sort((a, b) => (a.year ?? Infinity) - (b.year ?? Infinity));

  return (
    <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6 lg:px-8">
      <AboutTabs active="/about/lineage" />

      <Reveal>
        <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">Lineage</p>
        <h1 className="mt-3 font-display text-4xl text-white sm:text-6xl">
          The <span className="text-gold-foil">archive</span>
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-text-body">
          An art is only as honest as its record of where it came from. This is what New
          Dragons Rising has put on record so far — every entry with its source, and nothing
          that isn&rsquo;t written down somewhere we can point to.
        </p>
      </Reveal>

      <ol className="relative mt-16 space-y-14 border-l border-gold-core/40 pl-8 sm:pl-12">
        {entries.map((entry) => (
          <li key={entry.id} className="relative">
            <span
              aria-hidden="true"
              className="absolute -left-[calc(2rem+5px)] top-2 h-2.5 w-2.5 rotate-45 bg-gold-core sm:-left-[calc(3rem+5px)]"
            />
            <Reveal>
              <div className={entry.image ? "grid grid-cols-1 gap-8 md:grid-cols-[1fr_16rem] md:items-start" : undefined}>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-gold-core">
                    {entry.year ? `${entry.year} · ` : ""}
                    {entry.chapter}
                  </p>
                  <h2 className="mt-2 font-display text-2xl text-white sm:text-3xl">{entry.title}</h2>
                  <p className="mt-4 text-lg leading-relaxed text-text-body">{entry.body}</p>
                  <p className="mt-4 text-sm text-text-muted">
                    Source:{" "}
                    <Link href={entry.source.href} className="text-white underline decoration-gold-core underline-offset-4 hover:text-gold-highlight">
                      {entry.source.label}
                    </Link>
                  </p>
                </div>
                {entry.image && (
                  <div className={`relative aspect-square overflow-hidden rounded-sm ${entry.image.contain ? "" : "border border-white/10"}`}>
                    <Image
                      src={entry.image.src}
                      alt={entry.image.alt}
                      fill
                      sizes="(min-width: 768px) 16rem, 100vw"
                      className={entry.image.contain ? "object-contain" : "object-cover object-top"}
                    />
                  </div>
                )}
              </div>
            </Reveal>
          </li>
        ))}
      </ol>

      <div className="mt-20 rounded-sm border border-gold-core/40 bg-surface p-8 sm:p-10">
        <h2 className="font-display text-2xl text-white">This archive is still being written</h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-text-body">
          If you trained with Grandmaster Torres or Rudy Torres Jr. and have photographs,
          dates, certificates or stories, they belong here. Send them and we&rsquo;ll add them
          with your name.
        </p>
        <Link
          href="/contact"
          className="mt-6 inline-block rounded-sm bg-red-fill px-6 py-3 text-sm font-medium text-white hover:bg-red-press"
        >
          Add to the archive
        </Link>
      </div>
    </div>
  );
}
