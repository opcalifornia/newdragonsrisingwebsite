import { NextResponse } from "next/server";
import { getOptionalSession } from "@/lib/auth/dal";
import { getEnrollmentsForUser } from "@/lib/db/enrollments";
import { hasAllAccess } from "@/lib/db/subscriptions";
import { NO_PROGRESS, type AcademyProgress } from "@/lib/academy-catalog";

/**
 * Which courses the signed-in visitor owns and which lessons they have
 * finished. The Academy screen is prerendered for everyone and asks for
 * this after it loads, so "Continue training" can appear without making
 * the whole page render per request (same reasoning as /api/session).
 */
export async function GET() {
  const session = await getOptionalSession();
  let body: AcademyProgress = NO_PROGRESS;

  if (session?.userId) {
    const [enrollments, allAccess] = await Promise.all([
      getEnrollmentsForUser(session.userId),
      hasAllAccess(session.userId),
    ]);
    body = {
      authenticated: true,
      allAccess,
      courses: Object.fromEntries(
        enrollments.map((e) => [
          e.moduleSlug,
          { completedLessonIds: e.completedLessonIds, completedAt: e.completedAt },
        ]),
      ),
    };
  }

  return NextResponse.json(body, { headers: { "Cache-Control": "no-store" } });
}
