import Image from "next/image";
import Link from "next/link";
import { federation } from "@/lib/data/federation";
import { cn } from "@/lib/utils";

/** The federation's seal beside the one fact on record: who presides over it. */
export function FederationPanel({
  className,
  headingLevel = "h2",
  link,
}: {
  className?: string;
  headingLevel?: "h2" | "h3";
  link?: { href: string; label: string };
}) {
  const Heading = headingLevel;
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-6 rounded-sm border border-gold-core/40 bg-surface p-6 text-center sm:flex-row sm:gap-8 sm:p-8 sm:text-left",
        className,
      )}
    >
      <Image
        src={federation.seal.src}
        alt={federation.seal.alt}
        width={160}
        height={160}
        sizes="160px"
        className="h-32 w-32 shrink-0 rounded-full sm:h-40 sm:w-40"
      />
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-gold-core">
          {federation.short} · Est. {federation.established}
        </p>
        <Heading className="mt-3 font-display text-2xl text-white sm:text-3xl">
          {federation.president}, President
        </Heading>
        <p className="mt-3 text-lg leading-relaxed text-text-body">
          The founder of New Dragons Rising is president of the {federation.name}.
        </p>
        {link && (
          <Link
            href={link.href}
            className="mt-5 inline-block border-b border-gold-core pb-1 text-sm text-white hover:text-gold-highlight"
          >
            {link.label}
          </Link>
        )}
      </div>
    </div>
  );
}
