import type { Metadata } from "next";
import Link from "next/link";
import { artNames, getArts } from "@/lib/data/arts";
import { getAllModules } from "@/lib/data/modules";
import { siteConfig } from "@/lib/site-config";
import { LivingInheritance } from "@/components/living-inheritance";
import { Photo } from "@/components/ui/photo";

export const metadata: Metadata = {
  title: "The Arts",
  description: `${siteConfig.name} teaches ${artNames()}. Kali and Arnis are taught under Esgrima. See each art, its courses and where to train it.`,
};

export default function ArtsPage() {
  const arts = getArts();
  const modules = getAllModules();

  return (
    <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">What we teach</p>
      <h1 className="mt-3 font-display text-4xl text-white sm:text-6xl">
        The <span className="text-gold-foil">arts</span>
      </h1>

      <LivingInheritance lead className="mt-10" />

      <p className="mt-12 max-w-2xl text-lg leading-relaxed text-text-body">
        {siteConfig.name} teaches {artNames()}.
        {arts.map(
          (art) =>
            art.branches.length > 0 &&
            ` ${art.branches.map((b) => b.name).join(" and ")} are taught under ${art.name}.`,
        )}
      </p>

      <ul className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {arts.map((art) => {
          const courses = modules.filter((m) => m.art === art.slug).length;
          return (
            <li key={art.slug}>
              <Link
                href={`/arts/${art.slug}`}
                className="group block h-full overflow-hidden rounded-sm border border-surface-border bg-surface transition-colors hover:border-gold-core motion-reduce:transition-none"
              >
                <Photo
                  src={art.image.src}
                  alt={art.image.alt}
                  sizes="(min-width: 1024px) 33vw, 100vw"
                  className="aspect-[16/10] rounded-none"
                />
                <div className="p-6">
                  <h2 className="font-display text-3xl text-white group-hover:text-gold-highlight">{art.name}</h2>
                  {art.branches.length > 0 && (
                    <p className="mt-2 text-sm uppercase tracking-[0.16em] text-gold-core">
                      With {art.branches.map((b) => b.name).join(" and ")}
                    </p>
                  )}
                  <p className="mt-4 text-sm text-text-body">
                    {courses > 0
                      ? `${courses} ${courses === 1 ? "course" : "courses"} in the Academy · taught in person`
                      : "Taught in person · online course being prepared"}
                  </p>
                  <p className="mt-5 inline-block border-b border-gold-core pb-0.5 text-sm text-white">
                    See {art.name} →
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
