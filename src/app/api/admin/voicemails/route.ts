// GET /api/admin/voicemails — private. Requires `Authorization: Bearer <ADMIN_PASSWORD>`.
import { timingSafeEqual } from "node:crypto";
import { connection } from "next/server";
import { store } from "@/lib/db";

function authorized(request: Request) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  const given = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(request: Request) {
  await connection();
  if (!process.env.ADMIN_PASSWORD)
    return Response.json({ error: "Set ADMIN_PASSWORD in Vercel to use the inbox." }, { status: 503 });
  if (!authorized(request)) return Response.json({ error: "Wrong password." }, { status: 401 });
  const voicemails = await store().voicemails();
  return Response.json({ voicemails }, { headers: { "Cache-Control": "no-store" } });
}
