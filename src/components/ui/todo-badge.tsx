import { showSampleData } from "@/lib/sample-data";
import { cn } from "@/lib/utils";

/**
 * Marks a fact the site is still waiting on, next to the honest public
 * wording that stands in for it ("address to be announced"). Shown in
 * previews so nothing unconfirmed can be mistaken for real; left out of a
 * production deploy, where only the public wording remains.
 */
export function TodoBadge({ what, className }: { what: string; className?: string }) {
  if (!showSampleData) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-dashed border-gold-core/70 bg-black/70 px-2 py-0.5 align-middle text-[10px] font-medium uppercase tracking-wider text-gold-highlight",
        className,
      )}
      title="Not supplied yet. This marker only shows in previews."
    >
      TODO: {what}
    </span>
  );
}
