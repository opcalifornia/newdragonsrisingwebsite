// npm run db:seed — creates (or resets) the owner account that can open /admin.
//
//   SEED_ADMIN_EMAIL=you@example.com SEED_ADMIN_PASSWORD='long passphrase' npm run db:seed
//
// Admin is only ever granted here, never by the public sign-up form, so
// knowing the owner's email address is not enough to get into /admin.
// Pass --sample to also add a few clearly-labelled sample leads for
// trying the dashboard; never use --sample against production.
import { connect, migrate, hashPassword } from "./db-lib.mjs";

const email = process.env.SEED_ADMIN_EMAIL;
const password = process.env.SEED_ADMIN_PASSWORD;
if (!email || !password || password.length < 12) {
  console.error("Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (12+ characters).");
  process.exit(1);
}

const db = await connect();
await migrate(db);
await db.query(
  `insert into users (name, email, password_hash, role) values ($1, $2, $3, 'admin')
   on conflict (lower(email)) do update set password_hash = excluded.password_hash, role = 'admin'`,
  ["Owner", email, await hashPassword(password)],
);
console.log(`[${db.kind}] admin ready: ${email}`);

if (process.argv.includes("--sample")) {
  const samples = [
    ["trial", "Sample Lead (delete me)", "sample1@example.com", null, { moduleTitle: "Esgrima Basics" }],
    ["trial-class", "Sample Lead (delete me)", "sample2@example.com", "2095550100", { preferred: "Weekday evenings" }],
    ["contact", "Sample Lead (delete me)", "sample3@example.com", null, { message: "Sample message." }],
  ];
  for (const [kind, name, mail, phone, payload] of samples) {
    await db.query(
      "insert into leads (kind, name, email, phone, payload) values ($1, $2, $3, $4, $5::jsonb)",
      [kind, name, mail, phone, JSON.stringify(payload)],
    );
  }
  console.log(`[${db.kind}] added ${samples.length} sample leads`);
}
await db.close();
