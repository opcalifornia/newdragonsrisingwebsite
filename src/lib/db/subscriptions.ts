import "server-only";
import { sql, toIso } from "./client";

export type Subscription = {
  userId: string;
  stripeSubscriptionId: string | null;
  plan: "monthly" | "paid-in-full";
  status: string;
  currentPeriodEnd: string | null;
};

type Row = {
  user_id: string;
  stripe_subscription_id: string | null;
  plan: Subscription["plan"];
  status: string;
  current_period_end: Date | string | null;
};

function toSubscription(row: Row): Subscription {
  return {
    userId: row.user_id,
    stripeSubscriptionId: row.stripe_subscription_id,
    plan: row.plan,
    status: row.status,
    currentPeriodEnd: row.current_period_end ? toIso(row.current_period_end) : null,
  };
}

export async function upsertSubscription(input: {
  userId: string;
  stripeSubscriptionId?: string | null;
  plan: Subscription["plan"];
  status: string;
  currentPeriodEnd?: Date | null;
}): Promise<void> {
  await sql(
    `insert into subscriptions (user_id, stripe_subscription_id, plan, status, current_period_end, updated_at)
     values ($1, $2, $3, $4, $5, now())
     on conflict (user_id) do update set
       stripe_subscription_id = excluded.stripe_subscription_id,
       plan = excluded.plan,
       status = excluded.status,
       current_period_end = excluded.current_period_end,
       updated_at = now()`,
    [
      input.userId,
      input.stripeSubscriptionId ?? null,
      input.plan,
      input.status,
      input.currentPeriodEnd ?? null,
    ],
  );
}

export async function setSubscriptionStatusByStripeId(
  stripeSubscriptionId: string,
  status: string,
  currentPeriodEnd?: Date | null,
): Promise<void> {
  await sql(
    `update subscriptions set status = $2, current_period_end = coalesce($3, current_period_end), updated_at = now()
     where stripe_subscription_id = $1`,
    [stripeSubscriptionId, status, currentPeriodEnd ?? null],
  );
}

export async function getSubscription(userId: string): Promise<Subscription | null> {
  const rows = await sql<Row>("select * from subscriptions where user_id = $1", [userId]);
  return rows[0] ? toSubscription(rows[0]) : null;
}

/** All-access is live while Stripe says so, or forever once paid in full. */
export async function hasAllAccess(userId: string): Promise<boolean> {
  const sub = await getSubscription(userId);
  if (!sub) return false;
  if (sub.plan === "paid-in-full") return sub.status === "active";
  return sub.status === "active" || sub.status === "trialing";
}
