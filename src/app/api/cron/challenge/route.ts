import { NextResponse } from "next/server";
import { listDueSubscribers } from "@/lib/db/challenge";
import { sendChallengeDay } from "@/lib/challenge-mailer";
import { CHALLENGE_LENGTH } from "@/lib/data/challenge";
import { isEmailConfigured } from "@/lib/email";

/**
 * Sends the next challenge email to everyone who is due one. Meant to be
 * hit once a day by a scheduler (vercel.json sets up Vercel Cron, which
 * sends `Authorization: Bearer $CRON_SECRET`). Refuses to run without the
 * secret so the URL can't be used to trigger mail by anyone who finds it.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  if (!isEmailConfigured()) {
    return NextResponse.json({ error: "email_not_configured" }, { status: 503 });
  }

  const due = await listDueSubscribers(CHALLENGE_LENGTH);
  let sent = 0;
  for (const subscriber of due) {
    const result = await sendChallengeDay(subscriber, subscriber.lastDaySent + 1);
    if (result.ok) sent += 1;
  }
  return NextResponse.json({ due: due.length, sent });
}
