// Shared by db-migrate.mjs and db-seed.mjs. Plain Node, no build step.
import fs from "node:fs/promises";
import path from "node:path";
import { randomBytes, scrypt } from "node:crypto";
import { promisify } from "node:util";

const root = path.resolve(import.meta.dirname, "..");
const migrationsDir = path.join(root, "db", "migrations");

export async function connect() {
  if (process.env.DATABASE_URL) {
    const { default: pg } = await import("pg");
    const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 2 });
    return {
      kind: "postgres",
      query: async (text, params) => (await pool.query(text, params)).rows,
      close: () => pool.end(),
    };
  }
  // No DATABASE_URL: operate on the same on-disk database `next dev` uses.
  // Stop the dev server first — the embedded database is single-process.
  const { PGlite } = await import("@electric-sql/pglite");
  const dir = path.join(root, ".data", "pglite");
  await fs.mkdir(dir, { recursive: true });
  const db = new PGlite(dir);
  return {
    kind: "embedded",
    query: async (text, params) =>
      params?.length ? (await db.query(text, params)).rows : ((await db.exec(text)).at(-1)?.rows ?? []),
    close: () => db.close(),
  };
}

export async function migrate(db) {
  await db.query(
    "create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())",
  );
  const applied = new Set((await db.query("select name from schema_migrations")).map((r) => r.name));
  const files = (await fs.readdir(migrationsDir)).filter((f) => f.endsWith(".sql")).sort();
  const ran = [];
  for (const file of files) {
    if (applied.has(file)) continue;
    await db.query(await fs.readFile(path.join(migrationsDir, file), "utf8"));
    await db.query("insert into schema_migrations (name) values ($1)", [file]);
    ran.push(file);
  }
  return ran;
}

// Must match src/lib/auth/password.ts.
export async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const key = await promisify(scrypt)(password, salt, 64);
  return `${salt}:${key.toString("hex")}`;
}
