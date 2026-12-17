import "server-only";
import { sql, toIso } from "./client";
import { isLocationSlug, type LocationSlug } from "@/lib/data/locations";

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
  /** The training location the lead is for; null when it isn't tied to one. */
  location: LocationSlug | null;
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
  location: string | null;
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
    location: isLocationSlug(row.location) ? row.location : null,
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
  location?: LocationSlug | null;
}): Promise<Lead> {
  const rows = await sql<LeadRow>(
    "insert into leads (kind, name, email, phone, payload, location) values ($1, $2, $3, $4, $5::jsonb, $6) returning *",
    [
      input.kind,
      input.name ?? null,
      input.email ?? null,
      input.phone ?? null,
      JSON.stringify(input.payload ?? {}),
      input.location ?? null,
    ],
  );
  return toLead(rows[0]);
}

export async function listLeads(
  options: { kinds?: LeadKind[]; location?: LocationSlug; limit?: number } = {},
) {
  const where: string[] = [];
  const params: unknown[] = [];
  if (options.kinds?.length) {
    params.push(options.kinds);
    where.push("kind = any($" + params.length + ")");
  }
  if (options.location) {
    params.push(options.location);
    where.push("location = $" + params.length);
  }
  params.push(options.limit ?? 100);
  const filter = where.length ? "where " + where.join(" and ") : "";
  const rows = await sql<LeadRow>(
    "select * from leads " + filter + " order by created_at desc limit $" + params.length,
    params,
  );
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

/** Lead counts per training location. Leads not tied to a place are left out. */
export async function countLeadsByLocation(): Promise<Partial<Record<LocationSlug, number>>> {
  const rows = await sql<{ location: string; n: string | number }>(
    "select location, count(*) as n from leads where location is not null group by location",
  );
  return Object.fromEntries(
    rows.filter((r) => isLocationSlug(r.location)).map((r) => [r.location, Number(r.n)]),
  );
}
