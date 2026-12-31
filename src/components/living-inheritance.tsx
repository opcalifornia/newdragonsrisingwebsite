import Link from "next/link";
import { livingInheritance } from "@/lib/data/modules";
import { RattanDivider } from "@/components/ui/rattan-divider";
import { cn } from "@/lib/utils";

/**
 * The client's chosen hook: where the art comes from. Centred and large on
 * the homepage; set to the left as the lead of the Arts page.
 */
export function LivingInheritance({
  lead = false,
  link,
  className,
}: {
  /** The quieter, left-aligned setting for the top of a page. */
  lead?: boolean;
  link?: { href: string; label: string };
  className?: string;
}) {
  return (
    <div className={cn(lead ? "max-w-4xl border-l-2 border-gold-core pl-5 sm:pl-8" : "text-center", className)}>
      {!lead && <RattanDivider className="max-w-[6rem]" />}
      <p
        className={cn(
          "font-display leading-snug text-white",
          lead ? "text-xl sm:text-3xl sm:leading-[1.3]" : "mt-10 text-2xl sm:text-4xl sm:leading-[1.25]",
        )}
      >
        {livingInheritance[0]}
      </p>
      <p
        className={cn(
          "leading-relaxed text-text-body",
          lead ? "mt-5 text-base sm:text-lg" : "mx-auto mt-8 max-w-3xl text-lg sm:text-xl",
        )}
      >
        {livingInheritance[1]}
      </p>
      {link && (
        <Link
          href={link.href}
          className={cn(
            "inline-block border-b border-gold-core pb-1 text-sm text-white hover:text-gold-highlight",
            lead ? "mt-6" : "mt-10",
          )}
        >
          {link.label}
        </Link>
      )}
    </div>
  );
}
