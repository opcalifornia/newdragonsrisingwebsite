import type { Metadata } from "next";
import { createHash } from "node:crypto";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { verifySession } from "@/lib/auth/dal";
import { getEnrollment } from "@/lib/db/enrollments";
import { getArt } from "@/lib/data/arts";
import { disciplineLabel, getModuleBySlug } from "@/lib/data/modules";
import { PrintButton } from "@/components/academy/print-button";

export const metadata: Metadata = { title: "Certificate", robots: { index: false } };

/** Exists only for a course the signed-in student has actually completed. */
export default async function CertificatePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const session = await verifySession();
  const m = getModuleBySlug(slug);
  const enrollment = m ? await getEnrollment(session.userId, slug) : null;
  if (!m || !enrollment?.completedAt) notFound();

  // Stable per student and course, so a printed copy can be checked against the record.
  const number = createHash("sha256").update(`${session.userId}:${slug}`).digest("hex").slice(0, 10).toUpperCase();
  const date = new Date(enrollment.completedAt).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <Link href="/account" className="text-sm text-text-muted hover:text-white">
          ← Back to your account
        </Link>
        <PrintButton />
      </div>

      <article
        id="certificate"
        className="relative mt-8 overflow-hidden bg-[#f7f3e8] p-3 text-[#1a1612] shadow-[0_40px_120px_-30px_rgb(193_172_77/0.5)] sm:p-5"
      >
        <div className="border-[3px] border-double border-[#85712d] px-6 py-12 text-center sm:px-16 sm:py-16">
          <Image src="/brand/crest-512.png" alt="New Dragons Rising crest" width={132} height={132} className="mx-auto" />
          <p className="mt-6 text-xs uppercase tracking-[0.35em] text-[#85712d]">
            New Dragons Rising · American Filipino Martial Arts Assoc.
          </p>
          <h1 className="mt-5 font-display text-3xl sm:text-5xl">Certificate of Completion</h1>
          <p className="mt-8 text-sm uppercase tracking-[0.25em] text-[#5c5346]">This certifies that</p>
          <p className="mt-4 font-display text-3xl text-[#b00d05] sm:text-5xl">{session.name}</p>
          <p className="mt-8 text-sm uppercase tracking-[0.25em] text-[#5c5346]">has completed every lesson of</p>
          <p className="mt-4 font-display text-2xl sm:text-4xl">{m.title}</p>
          <p className="mt-2 text-[#5c5346]">
            {disciplineLabel(m, getArt(m.art)?.name)} · {m.level} · The Mestizo Method Academy
          </p>
          <div className="mx-auto mt-10 h-px w-56 bg-[#85712d]" />
          <dl className="mx-auto mt-6 flex max-w-md justify-between text-sm">
            <div className="text-left">
              <dt className="text-xs uppercase tracking-widest text-[#5c5346]">Completed</dt>
              <dd className="mt-1">{date}</dd>
            </div>
            <div className="text-right">
              <dt className="text-xs uppercase tracking-widest text-[#5c5346]">Certificate no.</dt>
              <dd className="mt-1 font-mono">{number}</dd>
            </div>
          </dl>
          <p className="mx-auto mt-8 max-w-md text-xs text-[#5c5346]">
            A certificate of completion records that the course was finished. Rank is awarded
            separately, by test.
          </p>
        </div>
      </article>
    </div>
  );
}
