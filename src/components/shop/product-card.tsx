import Link from "next/link";
import { CardTilt } from "@/components/motion/card-tilt";
import { PortraitPlaceholder } from "@/components/ui/portrait-placeholder";
import { SampleBadge } from "@/components/ui/sample-badge";
import type { Product } from "@/lib/data/products";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/shop/${product.slug}`} className="block h-full">
      <CardTilt className="h-full">
        <div className="relative">
          <PortraitPlaceholder name={product.name} aspect="aspect-square" />
          {product.sample && <SampleBadge className="absolute left-3 top-3" />}
          {product.kind === "digital" && (
            <span className="absolute right-3 top-3 rounded-full bg-black/70 px-2 py-0.5 text-[10px] uppercase tracking-wider text-white">
              Digital
            </span>
          )}
        </div>
        <div className="p-5">
          <p className="text-xs uppercase tracking-wider text-text-muted">{product.category}</p>
          <h3 className="mt-2 font-display text-lg text-white">{product.name}</h3>
          <p className="mt-3 font-display text-xl text-red-highlight">${product.priceUsd}</p>
        </div>
      </CardTilt>
    </Link>
  );
}
