"use server";

import * as z from "zod";
import { revalidatePath } from "next/cache";
import { verifySession, getUser } from "@/lib/auth/dal";
import { hasModuleAccess } from "@/lib/access";
import { submitRankTest } from "@/lib/db/rank-tests";
import { getModuleBySlug } from "@/lib/data/modules";
import { sendEmail } from "@/lib/email";

const Schema = z
  .object({
    moduleSlug: z.string().min(1),
    mode: z.enum(["video", "in-person"]),
    videoUrl: z.string().trim().max(500).optional(),
    notes: z.string().trim().max(2000).optional(),
  })
  .refine((v) => v.mode !== "video" || /^https:\/\/\S+$/.test(v.videoUrl ?? ""), {
    path: ["videoUrl"],
    error: "Paste an https link to your video.",
  });

export type RankTestFormState = { ok?: boolean; message?: string } | undefined;

export async function submitRankTestAction(
  _prev: RankTestFormState,
  formData: FormData,
): Promise<RankTestFormState> {
  const session = await verifySession();
  const parsed = Schema.safeParse({
    moduleSlug: formData.get("moduleSlug"),
    mode: formData.get("mode"),
    videoUrl: formData.get("videoUrl") || undefined,
    notes: formData.get("notes") || undefined,
  });
  if (!parsed.success) {
    return { message: parsed.error.issues[0]?.message ?? "Check the form and try again." };
  }

  const m = getModuleBySlug(parsed.data.moduleSlug);
  if (!m || !(await hasModuleAccess(session.userId, m.slug))) {
    return { message: "You can only test for a course you're enrolled in." };
  }

  await submitRankTest({
    userId: session.userId,
    moduleSlug: m.slug,
    mode: parsed.data.mode,
    videoUrl: parsed.data.mode === "video" ? parsed.data.videoUrl : undefined,
    notes: parsed.data.notes,
  });

  const user = await getUser();
  await sendEmail({
    subject: `Rank test submitted — ${m.title}`,
    html: `<p><strong>${session.name}</strong> (${user?.email ?? "no email"}) submitted a ${parsed.data.mode} test for <strong>${m.title}</strong>. Review it in /admin.</p>`,
    replyTo: user?.email,
  });

  revalidatePath("/academy/testing");
  return { ok: true };
}
