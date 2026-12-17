import type { Metadata } from "next";
import Link from "next/link";
import { community } from "@/lib/site-config";
import { CrestMedallion } from "@/components/brand/crest-medallion";

export const metadata: Metadata = {
  title: "Community",
  description: "Where New Dragons Rising students, instructors and affiliate schools talk to each other.",
};

/**
 * The site hosts no public posting. The old site's open Groups feed was
 * taken over by spam; members talk in a space the dojo moderates, and
 * this page is the door to it.
 */
export default function CommunityPage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-24 text-center sm:px-6 lg:px-8">
      <CrestMedallion className="w-36" />
      <p className="mt-10 text-sm uppercase tracking-[0.2em] text-red-highlight">Community</p>
      <h1 className="mt-3 font-display text-4xl text-white sm:text-6xl">
        The <span className="text-gold-foil">family</span> table
      </h1>
      <p className="mt-6 max-w-xl text-lg leading-relaxed text-text-body">
        New Dragons Rising was built by friends, family and fellow martial artists, and
        that&rsquo;s still how it runs. Students, instructors and affiliate schools share
        training notes, seminar plans and wins in one moderated space.
      </p>

      {community ? (
        <a
          href={community.url}
          rel="noopener"
          className="mt-9 rounded-sm bg-red-fill px-8 py-3.5 text-sm font-medium text-white hover:bg-red-press"
        >
          Join us on {community.name}
        </a>
      ) : (
        <div className="mt-10 w-full rounded-sm border border-dashed border-white/15 p-8">
          <p className="text-white">The members&rsquo; space opens with the first Academy cohort.</p>
          <p className="mt-2 text-sm text-text-muted">
            Students get the invitation by email when it does. Until then, the best way in is
            through the door or the first lessons.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/trial" className="rounded-sm bg-red-fill px-6 py-3 text-sm font-medium text-white hover:bg-red-press">
              Start free
            </Link>
            <Link href="/train" className="rounded-sm border border-white/25 px-6 py-3 text-sm text-white hover:border-white">
              Train in Stockton
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
