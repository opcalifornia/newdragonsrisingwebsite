import { NextResponse } from "next/server";
import { unsubscribeByToken } from "@/lib/db/challenge";

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") ?? "";
  const ok = /^[0-9a-f-]{36}$/i.test(token) && (await unsubscribeByToken(token));
  return new NextResponse(
    `<!doctype html><meta charset="utf-8"><title>Unsubscribed</title><body style="font-family:system-ui;background:#000;color:#f5f3ef;display:grid;place-items:center;min-height:100vh;margin:0"><p>${
      ok ? "You won't get any more challenge emails." : "That link has expired or was already used."
    } <a href="/" style="color:#ff4a3d">Back to the site</a></p></body>`,
    { status: ok ? 200 : 404, headers: { "content-type": "text/html; charset=utf-8" } },
  );
}
