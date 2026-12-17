"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

/**
 * Starts a Stripe Checkout for anything the catalog can price server-side
 * (a bundle, all-access, a course). The request names what to buy; it
 * never carries a price.
 */
export function CheckoutButton({
  body,
  label,
  loginFrom,
  variant = "primary",
}: {
  body: Record<string, string>;
  label: string;
  /** Where to send a logged-out visitor back to after they sign in. */
  loginFrom: string;
  variant?: "primary" | "outline";
}) {
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "loading" | "not_configured" | "error">("idle");

  async function handleClick() {
    setStatus("loading");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.status === 401) {
        router.push(`/login?from=${encodeURIComponent(loginFrom)}`);
        return;
      }
      if (res.status === 503) return setStatus("not_configured");
      if (!res.ok) return setStatus("error");
      const { url } = await res.json();
      window.location.href = url;
    } catch {
      setStatus("error");
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleClick}
        disabled={status === "loading"}
        className={cn(
          "w-full rounded-sm px-6 py-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60",
          variant === "primary"
            ? "bg-red-core text-white hover:bg-red-press"
            : "border border-gold-core/60 text-white hover:border-gold-highlight hover:text-gold-highlight",
        )}
      >
        {status === "loading" ? "Redirecting to payment…" : label}
      </button>
      <p className="mt-2 min-h-4 text-center text-xs text-text-muted" role="status">
        {status === "not_configured" && "Payments aren't connected yet — add STRIPE_SECRET_KEY to enable this."}
        {status === "error" && "Something went wrong starting checkout. Please try again."}
      </p>
    </div>
  );
}
