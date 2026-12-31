import Link from "next/link";
import { CardTilt } from "@/components/motion/card-tilt";
import { PortraitPlaceholder } from "@/components/ui/portrait-placeholder";
import { SampleBadge } from "@/components/ui/sample-badge";
import { QuickAdd } from "@/components/shop/quick-add";
import type { Product } from "@/lib/data/products";

/**
 * A product in a grid. The picture and name open the product page; the
 * button under them puts it straight in the cart.
 */
export function ProductCard({ product }: { product: Product }) {
  return (
    <CardTilt className="h-full" innerClassName="flex h-full flex-col">
      <Link href={`/shop/${product.slug}`} className="group block flex-1">
        <div className="relative">
          <PortraitPlaceholder name={product.name} aspect="aspect-square" />
          {product.sample && <SampleBadge className="absolute left-3 top-3" />}
          {product.kind === "digital" && (
            <span className="absolute right-3 top-3 rounded-full bg-black/70 px-2 py-0.5 text-[10px] uppercase tracking-wider text-white">
              Digital
            </span>
          )}
        </div>
        <div className="p-4 pb-3 sm:p-5 sm:pb-4">
          <p className="text-xs uppercase tracking-wider text-text-muted">{product.category}</p>
          <h3 className="mt-2 font-display text-lg text-white group-hover:text-gold-highlight">{product.name}</h3>
          <p className="mt-3 font-display text-xl text-red-highlight">${product.priceUsd}</p>
        </div>
      </Link>
      <QuickAdd product={product} className="px-4 pb-4 sm:px-5 sm:pb-5" />
    </CardTilt>
  );
}
