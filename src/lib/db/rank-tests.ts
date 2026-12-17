import "server-only";
import { sql, toIso } from "./client";

export type RankTestStatus = "submitted" | "passed" | "needs-work";

export type RankTest = {
  id: string;
  userId: string;
  moduleSlug: string;
  mode: "video" | "in-person";
  videoUrl: string | null;
  notes: string | null;
  status: RankTestStatus;
  reviewerNotes: string | null;
  createdAt: string;
  reviewedAt: string | null;
};

type Row = {
  id: string;
  user_id: string;
  module_slug: string;
  mode: RankTest["mode"];
  video_url: string | null;
  notes: string | null;
  status: RankTestStatus;
  reviewer_notes: string | null;
  created_at: Date | string;
  reviewed_at: Date | string | null;
};

function toRankTest(row: Row): RankTest {
  return {
    id: row.id,
    userId: row.user_id,
    moduleSlug: row.module_slug,
    mode: row.mode,
    videoUrl: row.video_url,
    notes: row.notes,
    status: row.status,
    reviewerNotes: row.reviewer_notes,
    createdAt: toIso(row.created_at),
    reviewedAt: row.reviewed_at ? toIso(row.reviewed_at) : null,
  };
}

export async function submitRankTest(input: {
  userId: string;
  moduleSlug: string;
  mode: RankTest["mode"];
  videoUrl?: string;
  notes?: string;
}): Promise<RankTest> {
  const rows = await sql<Row>(
    `insert into rank_tests (user_id, module_slug, mode, video_url, notes)
     values ($1, $2, $3, $4, $5) returning *`,
    [input.userId, input.moduleSlug, input.mode, input.videoUrl ?? null, input.notes ?? null],
  );
  return toRankTest(rows[0]);
}

export async function getRankTestsForUser(userId: string): Promise<RankTest[]> {
  const rows = await sql<Row>(
    "select * from rank_tests where user_id = $1 order by created_at desc",
    [userId],
  );
  return rows.map(toRankTest);
}

export async function listRankTests(limit = 100) {
  const rows = await sql<Row & { name: string; email: string }>(
    `select t.*, u.name, u.email from rank_tests t join users u on u.id = t.user_id
     order by (t.status = 'submitted') desc, t.created_at desc limit $1`,
    [limit],
  );
  return rows.map((r) => ({ ...toRankTest(r), name: r.name, email: r.email }));
}

export async function reviewRankTest(
  id: string,
  status: Exclude<RankTestStatus, "submitted">,
  reviewerNotes?: string,
): Promise<void> {
  await sql(
    "update rank_tests set status = $2, reviewer_notes = $3, reviewed_at = now() where id = $1",
    [id, status, reviewerNotes ?? null],
  );
}
