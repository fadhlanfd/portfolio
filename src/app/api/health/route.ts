// GET /api/health — liveness plus a database round-trip.
import { connection } from "next/server";
import { store, usingDatabase } from "@/lib/db";

export async function GET() {
  await connection();
  const t = performance.now();
  let dbOk = true;
  try {
    await store().ping();
  } catch {
    dbOk = false;
  }
  const dbMs = Math.round((performance.now() - t) * 10) / 10;
  return Response.json(
    {
      status: dbOk ? "ok" : "degraded",
      database: { engine: usingDatabase() ? "postgres" : "memory", reachable: dbOk, roundTripMs: dbMs },
      runtime: { node: process.version, region: process.env.VERCEL_REGION ?? "local" },
      deploy: {
        commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "dev",
        message: process.env.VERCEL_GIT_COMMIT_MESSAGE ?? null,
      },
      time: new Date().toISOString(),
    },
    { status: dbOk ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
