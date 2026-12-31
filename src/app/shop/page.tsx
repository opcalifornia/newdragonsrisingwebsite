import type { Metadata } from "next";
import Link from "next/link";
import { freeShippingThresholdUsd } from "@/lib/site-config";
import { getAllProducts, getProductBySlug, getProductsByNeed, SHOP_NEEDS } from "@/lib/data/products";
import { ProductCard } from "@/components/shop/product-card";
import { QuickAdd } from "@/components/shop/quick-add";
import { SampleBadge } from "@/components/ui/sample-badge";
import { PortraitPlaceholder } from "@/components/ui/portrait-placeholder";
import { Reveal } from "@/components/motion/reveal";
import { Photo } from "@/components/ui/photo";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Training sticks, starter kits, crest apparel and digital downloads from New Dragons Rising.",
};

export default function ShopPage() {
  const all = getAllProducts();
  const kit = all.find((p) => p.kitOf);
  const kitItems = (kit?.kitOf ?? []).map((slug) => getProductBySlug(slug)).filter((p) => p !== undefined);

  return (
    <div>
      <section className="relative isolate overflow-hidden border-b border-white/10">
        <Photo
          src="/images/dojo/champions-belts.jpg"
          alt=""
          sizes="100vw"
          priority
          className="absolute inset-0 -z-10 rounded-none opacity-45"
          imgClassName="object-[50%_30%]"
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-black via-black/70 to-transparent" />
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <p className="text-sm uppercase tracking-[0.3em] text-gold-core">The Shop</p>
          <h1 className="mt-4 font-display text-5xl leading-[1.02] text-white sm:text-7xl">
            Gear for <span className="text-gold-foil">the work</span>
          </h1>
          <p className="mt-5 max-w-2xl text-xl text-text-body">
            Shop by what you&rsquo;re trying to do, not by what the thing is called.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      {freeShippingThresholdUsd !== null && (
        <p className="inline-block rounded-full border border-gold-core/50 px-4 py-1.5 text-sm text-gold-highlight">
          Free shipping on orders over ${freeShippingThresholdUsd}
        </p>
      )}

      {all.length === 0 ? (
        <div className="mt-16 rounded-sm border border-dashed border-white/15 p-10 text-center">
          <h2 className="font-display text-2xl text-white">The shop opens soon</h2>
          <p className="mx-auto mt-3 max-w-lg text-text-body">
            Sticks, starter kits and crest apparel are on their way. If you need gear for
            class before then, ask us and we&rsquo;ll point you to the right thing.
          </p>
          <Link
            href="/contact"
            className="mt-6 inline-block rounded-sm bg-red-fill px-6 py-3 text-sm font-medium text-white hover:bg-red-press"
          >
            Ask about gear
          </Link>
        </div>
      ) : (
        <>
          <nav aria-label="Shop by need" className="mt-6 flex flex-wrap gap-2">
            {SHOP_NEEDS.filter((need) => getProductsByNeed(need.id).length > 0).map((need) => (
              <a
                key={need.id}
                href={`#${need.id}`}
                className="rounded-full border border-white/15 px-4 py-1.5 text-sm text-text-body transition-colors hover:border-gold-core hover:text-white"
              >
                {need.title}
              </a>
            ))}
            <Link
              href="/shop/size-guide"
              className="rounded-full border border-white/15 px-4 py-1.5 text-sm text-text-body transition-colors hover:border-gold-core hover:text-white"
            >
              Size guide
            </Link>
          </nav>

          {kit && (
            <Reveal>
              <div className="mt-14 grid grid-cols-1 overflow-hidden rounded-sm border border-gold-core/40 bg-surface md:grid-cols-[1fr_1.2fr]">
                <Link href={`/shop/${kit.slug}`} tabIndex={-1} aria-hidden="true" className="relative block">
                  <PortraitPlaceholder name={kit.name} aspect="aspect-[4/3] md:aspect-auto md:h-full" />
                  {kit.sample && <SampleBadge className="absolute left-3 top-3" />}
                </Link>
                <div className="p-8 sm:p-10">
                  <p className="text-xs uppercase tracking-[0.2em] text-gold-core">New here? Start with this</p>
                  <h2 className="mt-3 font-display text-3xl text-white">
                    <Link href={`/shop/${kit.slug}`} className="hover:text-gold-highlight">
                      {kit.name}
                    </Link>
                  </h2>
                  <p className="mt-3 text-text-body">{kit.description}</p>
                  <ul className="mt-5 space-y-2 text-sm text-text-body">
                    {kitItems.map((item) => (
                      <li key={item.slug} className="flex gap-3">
                        <span className="mt-2 h-1 w-1 shrink-0 rotate-45 bg-red-fill" />
                        {item.name}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-6 font-display text-2xl text-red-highlight">${kit.priceUsd}</p>
                  <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4">
                    <QuickAdd product={kit} className="w-full sm:w-56" />
                    <Link
                      href={`/shop/${kit.slug}`}
                      className="border-b border-gold-core pb-1 text-sm text-white hover:text-gold-highlight"
                    >
                      See the kit →
                    </Link>
                  </div>
                </div>
              </div>
            </Reveal>
          )}

          {SHOP_NEEDS.map((need) => {
            const items = getProductsByNeed(need.id).filter((p) => !p.kitOf);
            if (items.length === 0) return null;
            return (
              <section key={need.id} id={need.id} aria-labelledby={`${need.id}-heading`} className="mt-20 scroll-mt-24">
                <Reveal>
                  <h2 id={`${need.id}-heading`} className="font-display text-2xl text-white sm:text-3xl">
                    {need.title}
                  </h2>
                  <p className="mt-2 text-text-muted">{need.blurb}</p>
                </Reveal>
                <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
                  {items.map((p, i) => (
                    <Reveal key={p.slug} delay={i * 0.04}>
                      <ProductCard product={p} />
                    </Reveal>
                  ))}
                </div>
              </section>
            );
          })}
        </>
      )}
      </div>
    </div>
  );
}
