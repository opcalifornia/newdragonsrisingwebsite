import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { testimonials } from "@/lib/data/testimonials";

export const metadata: Metadata = {
  title: "Testimonials",
  description: "What students and affiliate schools say about New Dragons Rising.",
};

/** Exists only once there are real testimonials to show; 404s until then. */
export default function TestimonialsPage() {
  if (testimonials.length === 0) notFound();

  return (
    <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6 lg:px-8">
      <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">In their words</p>
      <h1 className="mt-3 font-display text-4xl text-white sm:text-5xl">Testimonials</h1>
      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
        {testimonials.map((t) => (
          <figure key={t.name} className="rounded-sm border border-white/10 bg-surface p-6">
            <blockquote className="text-lg leading-relaxed text-text-body">&ldquo;{t.quote}&rdquo;</blockquote>
            <figcaption className="mt-4 text-sm text-white">
              {t.name} <span className="text-text-muted">· {t.context}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
