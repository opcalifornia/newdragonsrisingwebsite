import "server-only";
import { sendEmail } from "@/lib/email";
import { siteConfig } from "@/lib/site-config";
import { getChallengeDays } from "@/lib/data/challenge";
import { markDaySent, type ChallengeSubscriber } from "@/lib/db/challenge";

export function siteOrigin(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? siteConfig.url).replace(/\/$/, "");
}

function esc(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/**
 * Sends one day of the challenge and records it. Progress only advances
 * when the email actually went out, so subscribers who sign up before
 * email is connected start from day 1 once it is.
 */
export async function sendChallengeDay(subscriber: ChallengeSubscriber, day: number) {
  const entry = getChallengeDays().find((d) => d.day === day);
  if (!entry) return { ok: false as const, error: "no_such_day" };

  const origin = siteOrigin();
  const unsubscribe = `${origin}/api/challenge/unsubscribe?token=${subscriber.token}`;
  const html = `
    <div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;color:#1a1a1a">
      <p style="letter-spacing:.2em;text-transform:uppercase;font-size:12px;color:#c00f07">Day ${entry.day} of 5</p>
      <h1 style="font-size:24px;margin:8px 0 16px">${esc(entry.heading)}</h1>
      ${entry.body.map((p) => `<p style="font-size:16px;line-height:1.6">${esc(p)}</p>`).join("")}
      <p style="margin:28px 0"><a href="${origin}${entry.cta.path}" style="background:#e41209;color:#fff;padding:12px 22px;text-decoration:none;font-family:Arial,sans-serif;font-size:14px">${esc(entry.cta.label)}</a></p>
      <p style="font-size:12px;color:#777;font-family:Arial,sans-serif">${esc(siteConfig.name)} · ${esc(siteConfig.contact.address.line1)}, ${esc(siteConfig.contact.address.city)}, ${siteConfig.contact.address.state} ${siteConfig.contact.address.zip}<br>
      You're getting this because you signed up for the free lessons. <a href="${unsubscribe}">Stop these emails</a>.</p>
    </div>`;

  const result = await sendEmail({ to: subscriber.email, subject: entry.subject, html });
  if (result.ok) await markDaySent(subscriber.email, day);
  return result;
}
