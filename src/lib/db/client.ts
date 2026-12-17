import "server-only";
import fs from "node:fs/promises";
import path from "node:path";

/**
 * One SQL code path for every store. With DATABASE_URL set this talks to
 * real Postgres through `pg`. Without it, an embedded Postgres (PGlite)
 * runs in-process so the whole site works on a laptop with no setup:
 * on disk under .data/ in `next dev`, in memory otherwise.
 *
 * The embedded database is a development convenience, not a production
 * store — on a serverless host it would be empty on every cold start.
 * /admin shows which one is live.
 */
type Row = Record<string, unknown>;

type Driver = {
  kind: "postgres" | "embedded";
  query: (text: string, params?: unknown[]) => Promise<Row[]>;
};

const globalForDb = globalThis as unknown as { __ndrDb?: Promise<Driver> };

const MIGRATIONS_DIR = path.join(process.cwd(), "db", "migrations");

async function applyMigrations(driver: Driver) {
  await driver.query(
    "create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())",
  );
  const applied = new Set(
    (await driver.query("select name from schema_migrations")).map((r) => r.name as string),
  );
  const files = (await fs.readdir(MIGRATIONS_DIR)).filter((f) => f.endsWith(".sql")).sort();
  for (const file of files) {
    if (applied.has(file)) continue;
    const text = await fs.readFile(path.join(MIGRATIONS_DIR, file), "utf8");
    await driver.query(text);
    await driver.query("insert into schema_migrations (name) values ($1)", [file]);
  }
}

/**
 * The embedded database can't be reached by `npm run db:seed` while a
 * server holds it (and in memory there is nothing to reach), so the owner
 * account is created at boot from the same two variables the seed uses.
 */
async function ensureSeedAdmin(driver: Driver) {
  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!email || !password || password.length < 12) return;
  const { hashPassword } = await import("@/lib/auth/password");
  await driver.query(
    `insert into users (name, email, password_hash, role) values ($1, $2, $3, 'admin')
     on conflict (lower(email)) do update set password_hash = excluded.password_hash, role = 'admin'`,
    ["Owner", email, await hashPassword(password)],
  );
}

async function connect(): Promise<Driver> {
  const url = process.env.DATABASE_URL;

  if (url) {
    const { Pool } = await import("pg");
    const pool = new Pool({ connectionString: url, max: 5 });
    return {
      kind: "postgres",
      query: async (text, params) => (await pool.query(text, params)).rows as Row[],
    };
  }

  const { PGlite } = await import("@electric-sql/pglite");
  let dataDir: string | undefined;
  if (process.env.NODE_ENV === "development") {
    dataDir = path.join(process.cwd(), ".data", "pglite");
    await fs.mkdir(dataDir, { recursive: true });
  }
  const db = new PGlite(dataDir);
  const driver: Driver = {
    kind: "embedded",
    // PGlite's extended protocol takes one statement per call; migrations
    // (no params, many statements) go through exec instead.
    query: async (text, params) => {
      if (!params || params.length === 0) {
        const results = await db.exec(text);
        return (results.at(-1)?.rows ?? []) as Row[];
      }
      return (await db.query(text, params)).rows as Row[];
    },
  };
  await applyMigrations(driver);
  await ensureSeedAdmin(driver);
  return driver;
}

function getDriver(): Promise<Driver> {
  if (!globalForDb.__ndrDb) {
    globalForDb.__ndrDb = connect().catch((error) => {
      globalForDb.__ndrDb = undefined;
      throw error;
    });
  }
  return globalForDb.__ndrDb;
}

export async function sql<T = Row>(text: string, params?: unknown[]): Promise<T[]> {
  const driver = await getDriver();
  return (await driver.query(text, params)) as T[];
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

/** For /admin: which store is live and whether its schema is current. */
export async function getDatabaseStatus(): Promise<{
  kind: "postgres" | "embedded";
  migrations: string[];
  pending: string[];
  error?: string;
}> {
  const available = (await fs.readdir(MIGRATIONS_DIR).catch(() => [] as string[]))
    .filter((f) => f.endsWith(".sql"))
    .sort();
  try {
    const driver = await getDriver();
    const rows = await driver
      .query("select name from schema_migrations order by name")
      .catch(() => [] as Row[]);
    const applied = rows.map((r) => r.name as string);
    return {
      kind: driver.kind,
      migrations: applied,
      pending: available.filter((f) => !applied.includes(f)),
    };
  } catch (error) {
    return {
      kind: isDatabaseConfigured() ? "postgres" : "embedded",
      migrations: [],
      pending: available,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

export function toIso(value: unknown): string {
  return value instanceof Date ? value.toISOString() : new Date(String(value)).toISOString();
}
