import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getCatalog, getCatalogArts } from "@/lib/academy-catalog";
import { getAllInstructors } from "@/lib/content/instructors";
import { allAccess, bundleListPrice, getAllBundles } from "@/lib/data/academy";
import { getAllBlogPosts } from "@/lib/data/blog-posts";
import { getModuleBySlug } from "@/lib/data/modules";
import { ranks } from "@/lib/data/ranks";
import { libraryVideos } from "@/lib/data/videos";
import { siteConfig } from "@/lib/site-config";
import { InstructorPortrait } from "@/components/ui/instructor-portrait";
import { SampleBadge } from "@/components/ui/sample-badge";
import { AcademyHome } from "@/components/academy/academy-home";
import { CheckoutButton } from "@/components/academy/checkout-button";
import { Shelf } from "@/components/academy/shelf";
import { JsonLd } from "@/components/json-ld";

export const metadata: Metadata = {
  title: "The Mestizo Method Academy",
  description:
    "Learn Esgrima, with Kali and Arnis, through the Mestizo Method from anywhere: free first lessons, a course-by-course path, rank testing by video or in person, and certificates.",
};

export default function AcademyPage() {
  const courses = getCatalog();
  const bundles = getAllBundles();
  const posts = getAllBlogPosts();
  const instructors = getAllInstructors();

  return (
    <div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "The Mestizo Method Academy",
          itemListElement: courses.map((m, i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: {
              "@type": "Course",
              name: m.title,
              description: m.description,
              url: `${siteConfig.url}/modules/${m.slug}`,
              provider: { "@type": "Organization", name: siteConfig.name, sameAs: siteConfig.url },
            },
          })),
        }}
      />

      <div className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-3 sm:px-6 lg:px-8">
          <h1 className="font-display text-lg tracking-[0.06em] text-white">
            The <span className="text-gold-foil">Academy</span>
          </h1>
          <nav aria-label="Academy" className="flex gap-5 text-sm text-text-body">
            <Link href="/academy/testing" className="hover:text-gold-highlight">
              Rank testing
            </Link>
            <Link href="/faq" className="hover:text-gold-highlight">
              Questions
            </Link>
            <Link href="/account" className="hover:text-gold-highlight">
              My courses
            </Link>
          </nav>
        </div>
      </div>

      <AcademyHome courses={courses} arts={getCatalogArts()} />

      <Shelf id="reads" title="Read the lineage">
        {posts.map((post) => (
          <li key={post.slug}>
            <Link
              href={`/blog/${post.slug}`}
              className="block w-[72vw] max-w-[300px] overflow-hidden rounded-md border border-white/10 bg-surface transition duration-200 hover:border-gold-core focus-visible:border-gold-core motion-reduce:transition-none lg:w-[318px] lg:max-w-none lg:hover:scale-[1.035] motion-reduce:lg:hover:scale-100"
            >
              <span className="relative block aspect-video overflow-hidden bg-black">
                <Image
                  src={post.cover.src}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 318px, 72vw"
                  className="object-cover"
                />
                <span className="absolute left-2 top-2 rounded-sm bg-white px-1.5 py-0.5 text-[10.5px] font-semibold uppercase leading-snug tracking-[0.12em] text-black">
                  Read
                </span>
              </span>
              <span className="block px-3 pb-3 pt-2.5">
                <span className="block text-[15px] font-semibold leading-snug text-white">{post.title}</span>
                <span className="mt-0.5 block text-[12.5px] text-text-muted">By {post.author}</span>
              </span>
            </Link>
          </li>
        ))}
      </Shelf>

      <Shelf id="instructors" title="The instructors">
        {instructors.map((person) => (
          <li key={person.slug}>
            <Link href={`/instructors/${person.slug}`} className="group block w-28 text-center">
              <InstructorPortrait
                name={person.name}
                image={person.image}
                aspect="aspect-square"
                sizes="96px"
                className="mx-auto w-24 rounded-full border border-white/10 transition-colors group-hover:border-gold-core motion-reduce:transition-none [&>span]:text-2xl"
              />
              <span className="mt-2 block text-[13px] font-medium leading-snug text-white group-hover:text-gold-highlight">
                {person.name}
              </span>
            </Link>
          </li>
        ))}
      </Shelf>

      {/* Rows that are waiting on footage. They disappear as the video library fills. */}
      {libraryVideos.length === 0 && (
        <Shelf
          id="being-filmed"
          title="Being filmed"
          focusable
          note={<p className="text-[13px] text-text-muted">These rows fill in as footage is finished.</p>}
        >
          {["Technique breakdowns", "The history of the Mestizo Method", "Footage from the floor"].map((slot) => (
            <li
              key={slot}
              className="flex aspect-[16/11] w-[72vw] max-w-[300px] flex-col justify-end gap-1 rounded-md border border-dashed border-white/20 p-4 lg:w-[318px] lg:max-w-none"
            >
              <span className="font-display text-base text-white">{slot}</span>
              <span className="text-[12.5px] text-text-muted">Empty until it is filmed</span>
            </li>
          ))}
        </Shelf>
      )}

      {ranks.length > 0 && (
        <section aria-labelledby="ranks-heading" className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 id="ranks-heading" className="font-display text-2xl text-white">
            The ranks
          </h2>
          <ol className="mt-6 flex flex-wrap gap-3">
            {ranks.map((rank) => (
              <li
                key={rank.id}
                className="flex items-center gap-3 rounded-sm border border-white/10 px-4 py-2.5 text-sm text-white"
              >
                {rank.color && (
                  <span aria-hidden="true" className="h-3 w-6 rounded-sm" style={{ background: rank.color }} />
                )}
                {rank.name}
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Bundles */}
      {bundles.length > 0 && (
        <section aria-labelledby="bundles-heading" className="mx-auto max-w-7xl px-4 pt-24 sm:px-6 lg:px-8">
          <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">Bundles</p>
          <h2 id="bundles-heading" className="mt-3 font-display text-3xl text-white sm:text-5xl">
            Take more, pay less
          </h2>
          <div className={`mt-12 grid grid-cols-1 gap-6 ${bundles.length > 1 ? "lg:grid-cols-2" : "max-w-3xl"}`}>
            {bundles.map((bundle) => {
              const list = bundleListPrice(bundle);
              return (
                <div key={bundle.slug} className="rounded-sm border border-white/10 bg-surface p-8">
                  {bundle.sample && <SampleBadge className="mb-3" label="Sample bundle" />}
                  <h3 className="font-display text-2xl text-white">{bundle.title}</h3>
                  <p className="mt-2 text-text-body">{bundle.blurb}</p>
                  <ul className="mt-5 space-y-2 text-sm">
                    {bundle.moduleSlugs.map((slug) => {
                      const m = getModuleBySlug(slug)!;
                      return (
                        <li key={slug} className="flex justify-between gap-4 border-b border-white/10 pb-2">
                          <Link href={`/modules/${slug}`} className="text-white hover:text-gold-highlight">
                            {m.title}
                          </Link>
                          <span className="text-text-muted">${m.priceUsd}</span>
                        </li>
                      );
                    })}
                  </ul>
                  <p className="mt-6 font-display text-3xl text-red-highlight">
                    ${bundle.priceUsd}
                    {list > bundle.priceUsd && (
                      <span className="ml-3 text-base text-text-muted line-through">${list}</span>
                    )}
                  </p>
                  <div className="mt-5 max-w-xs">
                    <CheckoutButton
                      body={{ type: "bundle", bundleSlug: bundle.slug }}
                      label="Get the bundle"
                      loginFrom="/academy"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* All-access — appears once it has a price. */}
      {(allAccess.monthlyUsd !== null || allAccess.paidInFullUsd !== null) && (
        <section aria-labelledby="all-access-heading" className="mt-24 border-y border-white/10 bg-surface py-24">
          <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
            <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">All-access</p>
            <h2 id="all-access-heading" className="mt-3 font-display text-3xl text-white sm:text-5xl">
              Every course. Everything we add.
            </h2>
            <div className="mx-auto mt-12 grid max-w-3xl grid-cols-1 gap-6 sm:grid-cols-2">
              {allAccess.monthlyUsd !== null && (
                <div className="rounded-sm border border-white/10 p-8">
                  <h3 className="font-display text-xl text-white">Monthly</h3>
                  <p className="mt-3 font-display text-4xl text-red-highlight">
                    ${allAccess.monthlyUsd}
                    <span className="text-base text-text-muted"> / month</span>
                  </p>
                  <p className="mt-3 text-sm text-text-muted">Cancel any time from your account.</p>
                  <div className="mt-6">
                    <CheckoutButton
                      body={{ type: "all-access", plan: "monthly" }}
                      label="Join monthly"
                      loginFrom="/academy"
                    />
                  </div>
                </div>
              )}
              {allAccess.paidInFullUsd !== null && (
                <div className="rounded-sm border border-gold-core/50 p-8">
                  <h3 className="font-display text-xl text-white">Paid in full</h3>
                  <p className="mt-3 font-display text-4xl text-gold-foil">${allAccess.paidInFullUsd}</p>
                  <p className="mt-3 text-sm text-text-muted">One payment. Yours for good.</p>
                  <div className="mt-6">
                    <CheckoutButton
                      body={{ type: "all-access", plan: "paid-in-full" }}
                      label="Pay once"
                      loginFrom="/academy"
                      variant="outline"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Testing and certificates */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Link
            href="/academy/testing"
            className="group rounded-sm border border-white/10 p-8 transition-colors hover:border-gold-core/70 sm:p-10"
          >
            <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">Rank testing</p>
            <h2 className="mt-3 font-display text-3xl text-white">Show what you know</h2>
            <p className="mt-4 text-text-body">
              Film your test and send it in, or arrange to test in person in Stockton. An
              instructor reviews every submission and writes back.
            </p>
            <span className="mt-6 inline-block border-b border-gold-core pb-1 text-sm text-white group-hover:text-gold-highlight">
              How testing works →
            </span>
          </Link>
          <div className="rounded-sm border border-white/10 p-8 sm:p-10">
            <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">Certificates</p>
            <h2 className="mt-3 font-display text-3xl text-white">
              Finished means <span className="text-gold-foil">finished</span>
            </h2>
            <p className="mt-4 text-text-body">
              Complete every lesson in a course and a certificate with your name, the course
              and the date appears in your account, ready to print.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
