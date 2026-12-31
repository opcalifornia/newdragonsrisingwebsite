"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import type { Product } from "@/lib/data/products";
import { cn } from "@/lib/utils";

/**
 * Add to cart without opening the product: the button on every card in the
 * shop. A product that comes in sizes or lengths gets a small picker beside
 * it, so the right one goes in the cart on the first tap.
 */
export function QuickAdd({ product, className }: { product: Product; className?: string }) {
  const { addItem } = useCart();
  const group = product.variants?.[0];
  const [variant, setVariant] = useState(group?.options[0]);
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  function add() {
    addItem({ slug: product.slug, name: product.name, priceUsd: product.priceUsd, variant });
    setAdded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1800);
  }

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {group && (
        <label className="flex items-center gap-2 text-xs text-text-muted">
          <span className="shrink-0 uppercase tracking-wider">{group.label}</span>
          <span className="sr-only"> for {product.name}</span>
          <select
            value={variant}
            onChange={(e) => setVariant(e.target.value)}
            className="min-h-10 w-full min-w-0 rounded-sm border border-surface-border bg-black px-2 text-sm text-white"
          >
            {group.options.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </label>
      )}
      <button
        type="button"
        onClick={add}
        data-quick-add
        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-sm bg-red-fill px-3 text-sm font-medium text-white transition-colors hover:bg-red-press motion-reduce:transition-none"
      >
        {added ? <Check size={16} aria-hidden="true" /> : <ShoppingBag size={16} aria-hidden="true" />}
        <span className="whitespace-nowrap">{added ? "Added" : "Add to cart"}</span>
        <span className="sr-only">: {product.name}</span>
      </button>
      <span role="status" className="sr-only">
        {added ? `${product.name}${variant ? `, ${variant},` : ""} added to your cart.` : ""}
      </span>
    </div>
  );
}
