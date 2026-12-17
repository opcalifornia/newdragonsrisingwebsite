import "server-only";
import { sql, toIso } from "./client";

export type OrderItem = {
  /** Product slug; absent on seminar tickets and on orders recorded before slugs were kept. */
  slug?: string;
  name: string;
  variant?: string | null;
  quantity: number;
  priceUsd: number;
};

export type Order = {
  id: string;
  userId: string | null;
  stripeSessionId: string;
  items: OrderItem[];
  totalUsd: number;
  createdAt: string;
};

type OrderRow = {
  id: string;
  user_id: string | null;
  stripe_session_id: string;
  items: OrderItem[] | string;
  total_usd: string | number;
  created_at: Date | string;
};

function toOrder(row: OrderRow): Order {
  return {
    id: row.id,
    userId: row.user_id,
    stripeSessionId: row.stripe_session_id,
    items: typeof row.items === "string" ? JSON.parse(row.items) : row.items,
    totalUsd: Number(row.total_usd),
    createdAt: toIso(row.created_at),
  };
}

/** Idempotent on the Stripe session id, so a retried webhook can't double-record. */
export async function recordOrder(order: Omit<Order, "id" | "createdAt">): Promise<Order> {
  const rows = await sql<OrderRow>(
    `insert into orders (user_id, stripe_session_id, items, total_usd)
     values ($1, $2, $3::jsonb, $4)
     on conflict (stripe_session_id) do update set stripe_session_id = excluded.stripe_session_id
     returning *`,
    [order.userId, order.stripeSessionId, JSON.stringify(order.items), order.totalUsd],
  );
  return toOrder(rows[0]);
}

export async function getOrdersForUser(userId: string): Promise<Order[]> {
  const rows = await sql<OrderRow>(
    "select * from orders where user_id = $1 order by created_at desc",
    [userId],
  );
  return rows.map(toOrder);
}

export async function getOrderByStripeSessionId(sessionId: string): Promise<Order | null> {
  const rows = await sql<OrderRow>("select * from orders where stripe_session_id = $1", [
    sessionId,
  ]);
  return rows[0] ? toOrder(rows[0]) : null;
}

export async function listRecentOrders(limit = 50): Promise<Order[]> {
  const rows = await sql<OrderRow>("select * from orders order by created_at desc limit $1", [
    limit,
  ]);
  return rows.map(toOrder);
}
