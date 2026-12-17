import "server-only";
import { getEnrollment } from "@/lib/db/enrollments";
import { hasAllAccess } from "@/lib/db/subscriptions";

/** A course is open to someone who bought it, or who holds all-access. */
export async function hasModuleAccess(userId: string, moduleSlug: string): Promise<boolean> {
  if (await getEnrollment(userId, moduleSlug)) return true;
  return hasAllAccess(userId);
}
