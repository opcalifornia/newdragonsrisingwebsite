import { cn } from "@/lib/utils";

/** Marks sample data wherever it renders. Never shown on production: the data itself is filtered out there. */
export function SampleBadge({ className, label = "Sample" }: { className?: string; label?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-dashed border-gold-core/70 bg-black/70 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-gold-highlight",
        className,
      )}
      title="Sample data for preview. Hidden on the live site until replaced with the real thing."
    >
      {label}
    </span>
  );
}
