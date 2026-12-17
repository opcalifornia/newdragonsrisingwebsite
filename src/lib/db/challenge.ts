import "server-only";
import { sql, toIso } from "./client";

export type ChallengeSubscriber = {
  email: string;
  name: string | null;
  token: string;
  startedAt: string;
  lastDaySent: number;
  lastSentAt: string | null;
};

type Row = {
  email: string;
  name: string | null;
  token: string;
  started_at: Date | string;
  last_day_sent: number;
  last_sent_at: Date | string | null;
};

function toSubscriber(row: Row): ChallengeSubscriber {
  return {
    email: row.email,
    name: row.name,
    token: row.token,
    startedAt: toIso(row.started_at),
    lastDaySent: Number(row.last_day_sent),
    lastSentAt: row.last_sent_at ? toIso(row.last_sent_at) : null,
  };
}

/** Re-subscribing restarts nothing: the existing row (and its progress) is kept. */
export async function subscribeToChallenge(email: string, name?: string) {
  const rows = await sql<Row>(
    `insert into challenge_subscribers (email, name) values (lower($1), $2)
     on conflict (email) do update set unsubscribed_at = null
     returning *`,
    [email, name ?? null],
  );
  return toSubscriber(rows[0]);
}

/** Subscribers owed their next email: not finished, and nothing sent in the last 20 hours. */
export async function listDueSubscribers(totalDays: number, limit = 200) {
  const rows = await sql<Row>(
    `select * from challenge_subscribers
     where unsubscribed_at is null and last_day_sent < $1
       and (last_sent_at is null or last_sent_at < now() - interval '20 hours')
     order by started_at limit $2`,
    [totalDays, limit],
  );
  return rows.map(toSubscriber);
}

export async function markDaySent(email: string, day: number): Promise<void> {
  await sql(
    "update challenge_subscribers set last_day_sent = $2, last_sent_at = now() where email = $1",
    [email, day],
  );
}

export async function unsubscribeByToken(token: string): Promise<boolean> {
  const rows = await sql(
    "update challenge_subscribers set unsubscribed_at = now() where token = $1 returning email",
    [token],
  );
  return rows.length > 0;
}

export async function countChallengeSubscribers(): Promise<number> {
  const rows = await sql<{ n: string | number }>(
    "select count(*) as n from challenge_subscribers where unsubscribed_at is null",
  );
  return Number(rows[0]?.n ?? 0);
}
