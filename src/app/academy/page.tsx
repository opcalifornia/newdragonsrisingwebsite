import type { Metadata } from "next";
import Link from "next/link";
import { allAccess, bundleListPrice, getAcademyPath, getAllBundles } from "@/lib/data/academy";
import { getModuleBySlug } from "@/lib/data/modules";
import { getTrialOffer } from "@/lib/data/trial-offer";
import { ranks } from "@/lib/data/ranks";
import { siteConfig } from "@/lib/site-config";
import { Photo } from "@/components/ui/photo";
import { SampleBadge } from "@/components/ui/sample-badge";
import { Reveal } from "@/components/motion/reveal";
import { CheckoutButton } from "@/components/academy/checkout-button";
import { JsonLd } from "@/components/json-ld";

export const metadata: Metadata = {
  title: "The Mestizo Method Academy",
  description:
    "Learn Escrima, Arnis and Kali through the Mestizo Method from anywhere: free first lessons, a course-by-course path, rank testing by video or in person, and certificates.",
};

const LEVEL_NOTES: Record<string, string> = {
  Beginner: "No experience needed. This is where everyone starts.",
  Intermediate: "For students who have the foundations and want range.",
  Advanced: "For experienced students ready for finer weapon work.",
  Instructor: "For those preparing to teach the Method.",
};

export default function AcademyPage() {
  const path = getAcademyPath();
  const bundles = getAllBundles();
  const offer = getTrialOffer();
  const courses = path.flatMap((step) => step.modules);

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
              description: m.description ?? m.tagline,
              url: `${siteConfig.url}/modules/${m.slug}`,
              provider: { "@type": "Organization", name: siteConfig.name, sameAs: siteConfig.url },
            },
          })),
        }}
      />

      <section className="relative isolate overflow-hidden border-b border-white/10">
        <Photo
          src="/images/dojo/partner-drill-02.jpg"
          alt=""
          sizes="100vw"
          priority
          className="absolute inset-0 -z-10 rounded-none opacity-40"
          imgClassName="object-[50%_35%]"
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-black via-black/75 to-black/10" />
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-36 lg:px-8">
          <p className="text-sm uppercase tracking-[0.3em] text-gold-core">The Mestizo Method</p>
          <h1 className="mt-4 max-w-4xl font-display text-5xl leading-[1.02] text-white sm:text-7xl">
            The <span className="text-gold-foil">Academy</span>
          </h1>
          <p className="mt-6 max-w-2xl text-xl leading-relaxed text-text-body">
            Escrima, Arnis and Kali, taught the way Grandmaster Rudy Torres put them
            together — one course at a time, from wherever you are, with a rank to test for at
            the end of it.
          </p>
          <div className="mt-9 flex flex-col gap-4 sm:flex-row">
            <Link
              href="/trial"
              className="rounded-sm bg-red-fill px-8 py-3.5 text-center text-sm font-medium text-white shadow-[0_0_40px_-8px_rgb(228_18_9/0.8)] transition-colors hover:bg-red-press"
            >
              Take step one, free
            </Link>
            <a
              href="#path"
              className="rounded-sm border border-gold-core/60 px-8 py-3.5 text-center text-sm font-medium text-white transition-colors hover:border-gold-highlight hover:text-gold-highlight"
            >
              See the whole path
            </a>
          </div>
        </div>
      </section>

      {/* Step one */}
      {offer && (
        <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 rounded-sm border border-gold-core/40 bg-surface p-8 sm:p-12 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">Where do I begin?</p>
              <h2 className="mt-3 font-display text-3xl text-white sm:text-5xl">Step one costs nothing</h2>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-text-body">
                The opening unit of <span className="text-white">{offer.module.title}</span> is
                free, in full — the same lessons every student starts with. Then five short
                emails over five days walk you through them, the vocabulary of the art, and
                where it comes from.
              </p>
            </div>
            <ol className="space-y-4">
              {[
                ["Free lessons", `${offer.freeLessons.length} lessons from ${offer.module.title}`],
                ["Five-day challenge", "One short email a day. Unsubscribe any time."],
                ["Then decide", "Carry on online, or come and train in Stockton or Sacramento."],
              ].map(([title, body], i) => (
                <li key={title} className="flex gap-4">
                  <span className="font-display text-2xl text-gold-core">0{i + 1}</span>
                  <span>
                    <span className="block text-white">{title}</span>
                    <span className="block text-sm text-text-muted">{body}</span>
                  </span>
                </li>
              ))}
              <li>
                <Link
                  href="/trial"
                  className="mt-2 inline-block rounded-sm bg-red-fill px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-red-press"
                >
                  Unlock the free lessons
                </Link>
              </li>
            </ol>
          </div>
        </section>
      )}

      {/* The path */}
      <section id="path" aria-labelledby="path-heading" className="scroll-mt-24 border-y border-white/10 bg-surface py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">The path</p>
          <h2 id="path-heading" className="mt-3 font-display text-3xl text-white sm:text-5xl">
            From first lesson to rank
          </h2>

          <ol className="mt-14 space-y-16">
            {path.map((step, i) => (
              <li key={step.level} className="grid grid-cols-1 gap-8 lg:grid-cols-[16rem_1fr]">
                <div className="lg:sticky lg:top-24 lg:h-fit">
                  <p className="font-display text-6xl text-gold-foil">0{i + 1}</p>
                  <h3 className="mt-2 font-display text-2xl text-white">{step.level}</h3>
                  <p className="mt-2 text-sm text-text-muted">{LEVEL_NOTES[step.level]}</p>
                </div>
                <ul className="space-y-6">
                  {step.modules.map((m) => (
                    <li key={m.slug}>
                      <Reveal>
                        <Link
                          href={`/modules/${m.slug}`}
                          className="group grid grid-cols-1 overflow-hidden rounded-sm border border-white/10 bg-black transition-colors hover:border-gold-core/70 md:grid-cols-[20rem_1fr]"
                        >
                          <div className="relative">
                            <Photo
                              src={m.image.src}
                              alt={m.image.alt}
                              sizes="(min-width: 768px) 20rem, 100vw"
                              className="aspect-[16/10] rounded-none md:aspect-auto md:h-full"
                              imgClassName="transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                            />
                            {m.sample && <SampleBadge className="absolute left-3 top-3" label="Sample course" />}
                          </div>
                          <div className="p-6 sm:p-8">
                            <p className="text-xs uppercase tracking-[0.2em] text-gold-core">{m.discipline}</p>
                            <h4 className="mt-2 font-display text-2xl text-white">{m.title}</h4>
                            <p className="mt-1 text-text-muted">{m.tagline}</p>
                            {m.description && (
                              <p className="mt-4 leading-relaxed text-text-body">{m.description}</p>
                            )}
                            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                              <p className="font-display text-2xl text-red-highlight">${m.priceUsd}</p>
                              <span className="border-b border-gold-core pb-1 text-sm text-white group-hover:text-gold-highlight">
                                See the course →
                              </span>
                            </div>
                          </div>
                        </Link>
                      </Reveal>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>

          {ranks.length > 0 && (
            <div className="mt-20">
              <h3 className="font-display text-2xl text-white">The ranks</h3>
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
            </div>
          )}
        </div>
      </section>

      {/* Bundles */}
      {bundles.length > 0 && (
        <section aria-labelledby="bundles-heading" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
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
        <section aria-labelledby="all-access-heading" className="border-y border-white/10 bg-surface py-24">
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
