import "server-only";
import { sql, toIso } from "./client";

export type UserRole = "student" | "instructor" | "admin";

export type User = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
};

type UserRow = {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  created_at: Date | string;
};

function toUser(row: UserRow): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.password_hash,
    role: row.role,
    createdAt: toIso(row.created_at),
  };
}

export async function findUserByEmail(email: string): Promise<User | null> {
  const rows = await sql<UserRow>("select * from users where lower(email) = lower($1)", [email]);
  return rows[0] ? toUser(rows[0]) : null;
}

export async function findUserById(id: string): Promise<User | null> {
  const rows = await sql<UserRow>("select * from users where id = $1", [id]);
  return rows[0] ? toUser(rows[0]) : null;
}

export async function createUser(input: {
  name: string;
  email: string;
  passwordHash: string;
  role?: UserRole;
}): Promise<User> {
  const rows = await sql<UserRow>(
    "insert into users (name, email, password_hash, role) values ($1, $2, $3, $4) returning *",
    [input.name, input.email, input.passwordHash, input.role ?? "student"],
  );
  return toUser(rows[0]);
}

export async function countUsers(): Promise<number> {
  const rows = await sql<{ n: string | number }>("select count(*) as n from users");
  return Number(rows[0]?.n ?? 0);
}
