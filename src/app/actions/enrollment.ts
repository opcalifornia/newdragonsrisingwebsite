"use server";

import { revalidatePath } from "next/cache";
import { verifySession } from "@/lib/auth/dal";
import { enroll, getEnrollment, markCompleted, setLessonComplete } from "@/lib/db/enrollments";
import { hasAllAccess } from "@/lib/db/subscriptions";
import { getModuleBySlug } from "@/lib/data/modules";
import { isStripeConfigured } from "@/lib/stripe";

/**
 * Direct enrollment with no payment. Only allowed while Stripe isn't
 * connected (so the feature can be tried end to end in a preview), or
 * for an all-access member opening a course for the first time. Once
 * Stripe is live, paid enrollment is created by the webhook alone.
 */
export async function enrollInModule(moduleSlug: string) {
  const session = await verifySession();
  if (!getModuleBySlug(moduleSlug)) {
    throw new Error("Unknown module");
  }
  if (isStripeConfigured() && !(await hasAllAccess(session.userId))) {
    throw new Error("Payment required");
  }
  await enroll(session.userId, moduleSlug);
  revalidatePath(`/modules/${moduleSlug}`);
  revalidatePath("/account");
}

export async function toggleLessonComplete(
  moduleSlug: string,
  lessonId: string,
  complete: boolean,
) {
  const session = await verifySession();
  const m = getModuleBySlug(moduleSlug);
  if (!m) throw new Error("Unknown module");

  const lessonIds = m.curriculum.flatMap((unit) => unit.lessons.map((l) => l.id));
  if (!lessonIds.includes(lessonId)) throw new Error("Unknown lesson");

  // An all-access member's first tick creates their row for this course.
  if (!(await getEnrollment(session.userId, moduleSlug)) && (await hasAllAccess(session.userId))) {
    await enroll(session.userId, moduleSlug);
  }

  const enrollment = await setLessonComplete(session.userId, moduleSlug, lessonId, complete);
  if (enrollment && lessonIds.every((id) => enrollment.completedLessonIds.includes(id))) {
    await markCompleted(session.userId, moduleSlug);
  }
  revalidatePath(`/modules/${moduleSlug}`);
  revalidatePath(`/modules/${moduleSlug}/${lessonId}`);
  revalidatePath("/account");
}
