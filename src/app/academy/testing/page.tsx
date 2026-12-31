import type { Metadata } from "next";
import Link from "next/link";
import { getOptionalSession } from "@/lib/auth/dal";
import { getEnrollmentsForUser } from "@/lib/db/enrollments";
import { hasAllAccess } from "@/lib/db/subscriptions";
import { getRankTestsForUser } from "@/lib/db/rank-tests";
import { getAllModules, getModuleBySlug } from "@/lib/data/modules";
import { ranks, rankTestFeeUsd } from "@/lib/data/ranks";
import { RankTestForm } from "@/components/academy/rank-test-form";

export const metadata: Metadata = {
  title: "Rank Testing",
  description:
    "Test for rank in the Mestizo Method by video submission from anywhere, or in person in Stockton.",
};

const STATUS: Record<string, { label: string; className: string }> = {
  submitted: { label: "Waiting for review", className: "text-text-muted" },
  passed: { label: "Passed", className: "text-gold-highlight" },
  "needs-work": { label: "Not yet — see notes", className: "text-red-highlight" },
};

export default async function TestingPage({
  searchParams,
}: {
  searchParams: Promise<{ course?: string }>;
}) {
  const { course } = await searchParams;
  const session = await getOptionalSession();

  let courses: { slug: string; title: string }[] = [];
  let tests: Awaited<ReturnType<typeof getRankTestsForUser>> = [];
  if (session) {
    const [enrollments, allAccess] = await Promise.all([
      getEnrollmentsForUser(session.userId),
      hasAllAccess(session.userId),
    ]);
    const open = allAccess
      ? getAllModules()
      : enrollments.map((e) => getModuleBySlug(e.moduleSlug)).filter((m) => m !== undefined);
    courses = open.map((m) => ({ slug: m.slug, title: m.title }));
    tests = await getRankTestsForUser(session.userId);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">The Academy</p>
      <h1 className="mt-3 font-display text-4xl text-white sm:text-6xl">
        Rank <span className="text-gold-foil">testing</span>
      </h1>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-text-body">
        Finishing the lessons is the study. The test is where you show it — to an instructor,
        who watches all of it and writes back.
      </p>

      <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-[1fr_420px]">
        <div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="rounded-sm border border-white/10 p-6">
              <h2 className="font-display text-xl text-white">By video</h2>
              <p className="mt-3 text-sm leading-relaxed text-text-body">
                Film yourself in one continuous take and send us the link. Test from anywhere
                in the world, whenever you&rsquo;re ready.
              </p>
              {rankTestFeeUsd.video !== null && (
                <p className="mt-4 font-display text-lg text-red-highlight">${rankTestFeeUsd.video} per test</p>
              )}
            </div>
            <div className="rounded-sm border border-white/10 p-6">
              <h2 className="font-display text-xl text-white">In person</h2>
              <p className="mt-3 text-sm leading-relaxed text-text-body">
                Come to the dojo in Stockton and test on the mat, in front of an instructor.
                Tell us when you can make it and we&rsquo;ll set a time.
              </p>
              {rankTestFeeUsd.inPerson !== null && (
                <p className="mt-4 font-display text-lg text-red-highlight">${rankTestFeeUsd.inPerson} per test</p>
              )}
            </div>
          </div>

          <section className="mt-12">
            <h2 className="font-display text-2xl text-white">How it goes</h2>
            <ol className="mt-5 space-y-4 text-text-body">
              {[
                "Finish the course you want to test for.",
                "Submit a video, or ask for an in-person time.",
                "An instructor reviews it and writes back — pass, or exactly what to work on.",
                "If it's not yet, you train and submit again.",
              ].map((step, i) => (
                <li key={step} className="flex gap-4">
                  <span className="font-display text-lg text-gold-core">0{i + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </section>

          {ranks.length > 0 && (
            <section className="mt-12">
              <h2 className="font-display text-2xl text-white">The ranks</h2>
              <ol className="mt-5 space-y-2">
                {ranks.map((rank) => (
                  <li key={rank.id} className="flex items-center gap-3 border-b border-white/10 pb-2 text-white">
                    {rank.color && (
                      <span aria-hidden="true" className="h-3 w-6 rounded-sm" style={{ background: rank.color }} />
                    )}
                    {rank.name}
                    {!rank.testableByVideo && <span className="text-xs text-text-muted">in person only</span>}
                  </li>
                ))}
              </ol>
            </section>
          )}

          {tests.length > 0 && (
            <section className="mt-12">
              <h2 className="font-display text-2xl text-white">Your submissions</h2>
              <ul className="mt-5 space-y-4">
                {tests.map((test) => (
                  <li key={test.id} className="rounded-sm border border-white/10 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-white">{getModuleBySlug(test.moduleSlug)?.title ?? test.moduleSlug}</p>
                      <p className={`text-sm ${STATUS[test.status].className}`}>{STATUS[test.status].label}</p>
                    </div>
                    <p className="mt-1 text-xs text-text-muted">
                      {test.mode === "video" ? "Video" : "In person"} ·{" "}
                      {new Date(test.createdAt).toLocaleDateString("en-US", { dateStyle: "medium" })}
                    </p>
                    {test.reviewerNotes && (
                      <p className="mt-3 border-l-2 border-gold-core pl-4 text-sm text-text-body">
                        {test.reviewerNotes}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="h-fit rounded-sm border border-white/10 bg-surface p-6 lg:sticky lg:top-24">
          <h2 className="font-display text-xl text-white">Submit a test</h2>
          <div className="mt-5">
            {!session ? (
              <>
                <p className="text-sm text-text-body">Log in to submit a test for a course you&rsquo;re enrolled in.</p>
                <Link
                  href="/login?from=/academy/testing"
                  className="mt-4 block rounded-sm bg-red-fill px-6 py-3 text-center text-sm font-medium text-white hover:bg-red-press"
                >
                  Log In
                </Link>
              </>
            ) : courses.length === 0 ? (
              <>
                <p className="text-sm text-text-body">
                  You test for a course once you&rsquo;re enrolled in it. Start with the free
                  lessons, or pick a course.
                </p>
                <Link
                  href="/academy#esgrima"
                  className="mt-4 block rounded-sm bg-red-fill px-6 py-3 text-center text-sm font-medium text-white hover:bg-red-press"
                >
                  See the courses
                </Link>
              </>
            ) : (
              <RankTestForm courses={courses} defaultCourse={courses.some((c) => c.slug === course) ? course : undefined} />
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
