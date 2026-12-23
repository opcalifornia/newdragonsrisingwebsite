import Link from "next/link";
import { ChevronDown } from "lucide-react";
import type { FaqItem } from "@/lib/data/faq";
import { SampleBadge } from "@/components/ui/sample-badge";

/** Questions as native disclosures: they work without script and by keyboard. */
export function FaqList({ items, name }: { items: FaqItem[]; name?: string }) {
  return (
    <div className="divide-y divide-white/10 border-y border-white/10">
      {items.map((item) => (
        <details key={item.question} name={name} className="group">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-white marker:hidden [&::-webkit-details-marker]:hidden">
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-lg leading-snug">
              {item.question}
              {item.sample && <SampleBadge label="Sample answer" />}
            </span>
            <ChevronDown
              size={18}
              aria-hidden="true"
              className="shrink-0 text-gold-core transition-transform group-open:rotate-180 motion-reduce:transition-none"
            />
          </summary>
          <div className="pb-5 pr-8 text-text-body">
            <p className="max-w-prose leading-relaxed">{item.answer}</p>
            {item.link && (
              <Link
                href={item.link.href}
                className="mt-3 inline-block border-b border-gold-core pb-0.5 text-sm text-white hover:text-gold-highlight"
              >
                {item.link.label} →
              </Link>
            )}
          </div>
        </details>
      ))}
    </div>
  );
}
