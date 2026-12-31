import Link from "next/link";
import { artNames, getArts, underLine } from "@/lib/data/arts";
import { getAllModules } from "@/lib/data/modules";
import { siteConfig } from "@/lib/site-config";
import { Photo } from "@/components/ui/photo";

/** The three arts, each leading to its own page: the way into everything filed under it. */
export function ArtsStrip() {
  const arts = getArts();
  const modules = getAllModules();

  return (
    <section aria-labelledby="arts-heading" className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">What we teach</p>
          <h2 id="arts-heading" className="mt-3 font-display text-3xl text-white sm:text-5xl">
            Three <span className="text-gold-foil">arts</span>
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-text-body">
            {siteConfig.name} teaches {artNames()}. {underLine()}
          </p>
        </div>
        <Link href="/arts" className="shrink-0 border-b border-gold-core pb-1 text-sm text-white hover:text-gold-highlight">
          All the arts →
        </Link>
      </div>

      <ul className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
        {arts.map((art) => {
          const courses = modules.filter((m) => m.art === art.slug).length;
          return (
            <li key={art.slug}>
              <Link
                href={`/arts/${art.slug}`}
                className="group relative isolate flex min-h-[15rem] flex-col justify-end overflow-hidden rounded-sm border border-surface-border p-6 transition-colors hover:border-gold-core motion-reduce:transition-none"
              >
                <Photo
                  src={art.image.src}
                  alt=""
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="absolute inset-0 -z-10 rounded-none opacity-50 transition-opacity group-hover:opacity-70 motion-reduce:transition-none"
                />
                <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/70 to-transparent" />
                <span className="font-display text-3xl text-white group-hover:text-gold-highlight">{art.name}</span>
                {art.branches.length > 0 && (
                  <span className="mt-1 text-xs uppercase tracking-[0.16em] text-gold-core">
                    With {art.branches.map((b) => b.name).join(" and ")}
                  </span>
                )}
                <span className="mt-3 text-sm text-text-body">
                  {courses > 0
                    ? `${courses} ${courses === 1 ? "course" : "courses"} online · taught in person`
                    : "Taught in person · online course being prepared"}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
