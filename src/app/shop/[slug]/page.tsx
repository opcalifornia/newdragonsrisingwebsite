import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { freeShippingThresholdUsd } from "@/lib/site-config";
import { getAllProducts, getProductBySlug } from "@/lib/data/products";
import { getEventBySlug } from "@/lib/data/events";
import { PortraitPlaceholder } from "@/components/ui/portrait-placeholder";
import { SampleBadge } from "@/components/ui/sample-badge";
import { AddToCart } from "@/components/shop/add-to-cart";
import { JsonLd } from "@/components/json-ld";

export function generateStaticParams() {
  return getAllProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const p = getProductBySlug(slug);
  if (!p) return {};
  return { title: p.name, description: p.description };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const kitItems = (product.kitOf ?? []).map((s) => getProductBySlug(s)).filter((p) => p !== undefined);
  const kitListPrice = kitItems.reduce((sum, p) => sum + p.priceUsd, 0);
  const event = product.recordingOfEvent ? getEventBySlug(product.recordingOfEvent) : undefined;

  return (
    <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6 lg:px-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          description: product.description,
          category: product.category,
          offers: {
            "@type": "Offer",
            price: product.priceUsd,
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
          },
        }}
      />
      <div className="grid grid-cols-1 gap-14 lg:grid-cols-2">
        <div className="relative">
          <PortraitPlaceholder name={product.name} aspect="aspect-square" />
          {product.sample && <SampleBadge className="absolute left-3 top-3" />}
        </div>

        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">{product.category}</p>
          <h1 className="mt-3 font-display text-3xl text-white sm:text-4xl">{product.name}</h1>
          <p className="mt-4 font-display text-2xl text-red-highlight">
            ${product.priceUsd}
            {kitItems.length > 0 && kitListPrice > product.priceUsd && (
              <span className="ml-3 text-base text-text-muted line-through">${kitListPrice}</span>
            )}
          </p>
          <p className="mt-6 text-lg leading-relaxed text-text-body">{product.description}</p>

          {kitItems.length > 0 && (
            <div className="mt-8">
              <h2 className="text-xs uppercase tracking-wider text-text-muted">In the kit</h2>
              <ul className="mt-3 space-y-2 text-text-body">
                {kitItems.map((item) => (
                  <li key={item.slug} className="flex justify-between gap-4 border-b border-white/10 pb-2">
                    <Link href={`/shop/${item.slug}`} className="text-white hover:text-gold-highlight">
                      {item.name}
                    </Link>
                    <span className="text-text-muted">${item.priceUsd}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {event && (
            <p className="mt-6 text-sm text-text-muted">
              Filmed at{" "}
              <Link href={`/seminars/${event.slug}`} className="text-white underline hover:text-gold-highlight">
                {event.title}
              </Link>
              .
            </p>
          )}

          <div className="mt-10">
            <AddToCart product={product} />
          </div>

          <ul className="mt-6 space-y-2 text-sm text-text-muted">
            {product.kind === "digital" ? (
              <li>Digital — it appears in your account as soon as payment clears. Nothing ships.</li>
            ) : (
              <>
                {freeShippingThresholdUsd !== null && (
                  <li>Free shipping on orders over ${freeShippingThresholdUsd}.</li>
                )}
                <li>
                  Ships within the United States. See the{" "}
                  <Link href="/legal/shipping-policy" className="underline hover:text-white">
                    shipping policy
                  </Link>
                  .
                </li>
              </>
            )}
            {product.variants && (
              <li>
                Not sure which to pick? See the{" "}
                <Link href="/shop/size-guide" className="underline hover:text-white">
                  size guide
                </Link>
                .
              </li>
            )}
            <li>
              All sales are final — see the{" "}
              <Link href="/legal/refund-policy" className="underline hover:text-white">
                refund policy
              </Link>
              .
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
