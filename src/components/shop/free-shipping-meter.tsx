"use client";

import { useCart } from "@/lib/cart-context";

/** How far the cart is from free shipping. Renders nothing when no threshold is set. */
export function FreeShippingMeter({ thresholdUsd }: { thresholdUsd: number | null }) {
  const { subtotalUsd } = useCart();
  if (thresholdUsd === null) return null;

  const remaining = Math.max(0, thresholdUsd - subtotalUsd);
  const pct = Math.min(100, Math.round((subtotalUsd / thresholdUsd) * 100));

  return (
    <div className="rounded-sm border border-gold-core/40 bg-gold-core/5 p-4" role="status">
      <p className="text-sm text-white">
        {remaining === 0
          ? "This order ships free."
          : `You're $${remaining.toFixed(2).replace(/\.00$/, "")} away from free shipping.`}
      </p>
      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-border" aria-hidden="true">
        <div className="h-full rounded-full bg-gold-core transition-[width]" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
