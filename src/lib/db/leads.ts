import "server-only";
import { sql, toIso } from "./client";

/**
 * Every form on the site writes a lead here first, so nothing is lost
 * when email is down or not connected yet. /admin reads from this table.
 */
export type LeadKind =
  | "contact"
  | "booking"
  | "affiliate"
  | "seminar"
  | "trial"
  | "trial-class"
  | "host-seminar"
  | "instructor";

export type Lead = {
  id: string;
  kind: LeadKind;
  name: string | null;
  email: string | null;
  phone: string | null;
  payload: Record<string, string>;
  status: "new" | "contacted" | "closed";
  createdAt: string;
};

type LeadRow = {
  id: string;
  kind: LeadKind;
  name: string | null;
  email: string | null;
  phone: string | null;
  payload: Record<string, string> | string;
  status: Lead["status"];
  created_at: Date | string;
};

function toLead(row: LeadRow): Lead {
  return {
    id: row.id,
    kind: row.kind,
    name: row.name,
    email: row.email,
    phone: row.phone,
    payload: typeof row.payload === "string" ? JSON.parse(row.payload) : row.payload,
    status: row.status,
    createdAt: toIso(row.created_at),
  };
}

export async function recordLead(input: {
  kind: LeadKind;
  name?: string;
  email?: string;
  phone?: string;
  payload?: Record<string, string>;
}): Promise<Lead> {
  const rows = await sql<LeadRow>(
    "insert into leads (kind, name, email, phone, payload) values ($1, $2, $3, $4, $5::jsonb) returning *",
    [
      input.kind,
      input.name ?? null,
      input.email ?? null,
      input.phone ?? null,
      JSON.stringify(input.payload ?? {}),
    ],
  );
  return toLead(rows[0]);
}

export async function listLeads(options: { kinds?: LeadKind[]; limit?: number } = {}) {
  const limit = options.limit ?? 100;
  const rows = options.kinds?.length
    ? await sql<LeadRow>(
        "select * from leads where kind = any($1) order by created_at desc limit $2",
        [options.kinds, limit],
      )
    : await sql<LeadRow>("select * from leads order by created_at desc limit $1", [limit]);
  return rows.map(toLead);
}

export async function setLeadStatus(id: string, status: Lead["status"]): Promise<void> {
  await sql("update leads set status = $2 where id = $1", [id, status]);
}

export async function countLeadsByKind(): Promise<Record<string, number>> {
  const rows = await sql<{ kind: string; n: string | number }>(
    "select kind, count(*) as n from leads group by kind",
  );
  return Object.fromEntries(rows.map((r) => [r.kind, Number(r.n)]));
}
