// npm run db:migrate — applies db/migrations/*.sql that haven't run yet.
import { connect, migrate } from "./db-lib.mjs";

const db = await connect();
const ran = await migrate(db);
console.log(`[${db.kind}] ${ran.length ? `applied: ${ran.join(", ")}` : "schema already current"}`);
await db.close();
