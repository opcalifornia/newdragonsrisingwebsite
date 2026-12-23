import type { Metadata } from "next";
import Link from "next/link";
import { getFaq } from "@/lib/data/faq";
import { JsonLd } from "@/components/json-ld";
import { FaqList } from "@/components/faq-list";

export const metadata: Metadata = {
  title: "Questions",
  description:
    "What the free lessons are, what the courses cost, how testing and certificates work, and where New Dragons Rising trains in person.",
};

export default function FaqPage() {
  const groups = getFaq();
  // Only confirmed answers are published as structured data.
  const confirmed = groups.flatMap((g) => g.items).filter((item) => !item.sample);

  return (
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: confirmed.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer },
          })),
        }}
      />
      <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">Before you start</p>
      <h1 className="mt-3 font-display text-4xl text-white sm:text-6xl">
        Questions, <span className="text-gold-foil">answered</span>
      </h1>
      <p className="mt-5 max-w-prose text-lg leading-relaxed text-text-body">
        The things people ask before a first lesson. If yours isn&rsquo;t here,{" "}
        <Link href="/contact" className="text-white underline decoration-gold-core underline-offset-4 hover:text-gold-highlight">
          ask us
        </Link>
        .
      </p>

      {groups.map((group) => (
        <section key={group.id} id={group.id} aria-labelledby={`${group.id}-heading`} className="mt-14 scroll-mt-24">
          <h2 id={`${group.id}-heading`} className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-gold-core">
            {group.title}
          </h2>
          <FaqList items={group.items} />
        </section>
      ))}

      <div className="mt-16 rounded-sm border border-gold-core/40 bg-surface p-6 sm:p-8">
        <p className="font-display text-2xl text-white">The quickest answer is a lesson</p>
        <p className="mt-2 text-text-body">The opening unit is free. No card.</p>
        <Link
          href="/trial"
          className="mt-5 inline-block rounded-sm bg-red-fill px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-red-press"
        >
          Start free
        </Link>
      </div>
    </div>
  );
}
