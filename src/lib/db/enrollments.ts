import "server-only";
import { sql, toIso } from "./client";

export type Enrollment = {
  userId: string;
  moduleSlug: string;
  enrolledAt: string;
  completedLessonIds: string[];
  /** Set the first time every lesson is ticked; the certificate is dated from it. */
  completedAt: string | null;
};

type EnrollmentRow = {
  user_id: string;
  module_slug: string;
  enrolled_at: Date | string;
  completed_lesson_ids: string[];
  completed_at: Date | string | null;
};

function toEnrollment(row: EnrollmentRow): Enrollment {
  return {
    userId: row.user_id,
    moduleSlug: row.module_slug,
    enrolledAt: toIso(row.enrolled_at),
    completedLessonIds: row.completed_lesson_ids ?? [],
    completedAt: row.completed_at ? toIso(row.completed_at) : null,
  };
}

export async function getEnrollment(
  userId: string,
  moduleSlug: string,
): Promise<Enrollment | null> {
  const rows = await sql<EnrollmentRow>(
    "select * from enrollments where user_id = $1 and module_slug = $2",
    [userId, moduleSlug],
  );
  return rows[0] ? toEnrollment(rows[0]) : null;
}

export async function getEnrollmentsForUser(userId: string): Promise<Enrollment[]> {
  const rows = await sql<EnrollmentRow>(
    "select * from enrollments where user_id = $1 order by enrolled_at",
    [userId],
  );
  return rows.map(toEnrollment);
}

export async function enroll(userId: string, moduleSlug: string): Promise<Enrollment> {
  await sql(
    "insert into enrollments (user_id, module_slug) values ($1, $2) on conflict do nothing",
    [userId, moduleSlug],
  );
  return (await getEnrollment(userId, moduleSlug))!;
}

export async function setLessonComplete(
  userId: string,
  moduleSlug: string,
  lessonId: string,
  complete: boolean,
): Promise<Enrollment | null> {
  const enrollment = await getEnrollment(userId, moduleSlug);
  if (!enrollment) return null;

  const ids = new Set(enrollment.completedLessonIds);
  if (complete) ids.add(lessonId);
  else ids.delete(lessonId);

  const rows = await sql<EnrollmentRow>(
    "update enrollments set completed_lesson_ids = $3 where user_id = $1 and module_slug = $2 returning *",
    [userId, moduleSlug, [...ids]],
  );
  return rows[0] ? toEnrollment(rows[0]) : null;
}

/** Stamps the completion date once; un-ticking a lesson later doesn't revoke it. */
export async function markCompleted(userId: string, moduleSlug: string): Promise<void> {
  await sql(
    "update enrollments set completed_at = now() where user_id = $1 and module_slug = $2 and completed_at is null",
    [userId, moduleSlug],
  );
}

export function computeProgress(enrollment: Enrollment, totalLessons: number): number {
  if (totalLessons === 0) return 0;
  return Math.round((enrollment.completedLessonIds.length / totalLessons) * 100);
}

export async function listRecentEnrollments(limit = 50) {
  const rows = await sql<EnrollmentRow & { name: string; email: string }>(
    `select e.*, u.name, u.email from enrollments e join users u on u.id = e.user_id
     order by e.enrolled_at desc limit $1`,
    [limit],
  );
  return rows.map((r) => ({ ...toEnrollment(r), name: r.name, email: r.email }));
}
