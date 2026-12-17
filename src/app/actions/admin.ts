"use server";

import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";
import { getUser } from "@/lib/auth/dal";
import { setLeadStatus } from "@/lib/db/leads";
import { reviewRankTest } from "@/lib/db/rank-tests";

/** Every admin action re-checks the role against the database, not the cookie. */
async function requireAdmin() {
  const user = await getUser();
  if (user?.role !== "admin") notFound();
  return user;
}

export async function setLeadStatusAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const status = String(formData.get("status"));
  if (status !== "new" && status !== "contacted" && status !== "closed") return;
  await setLeadStatus(id, status);
  revalidatePath("/admin");
}

export async function reviewRankTestAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const status = String(formData.get("status"));
  if (status !== "passed" && status !== "needs-work") return;
  const notes = String(formData.get("notes") ?? "").trim().slice(0, 2000);
  await reviewRankTest(id, status, notes || undefined);
  revalidatePath("/admin");
  revalidatePath("/academy/testing");
}
