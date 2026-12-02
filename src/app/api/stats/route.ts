// GET /api/stats — aggregated, anonymous call statistics for the live dashboard.
import { connection } from "next/server";
import { store, usingDatabase } from "@/lib/db";

export async function GET() {
  await connection();
  try {
    const stats = await store().stats();
    return Response.json(
      { ...stats, source: usingDatabase() ? "postgres" : "memory" },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    console.error("stats failed", e);
    return Response.json({ error: "Call statistics are unavailable right now." }, { status: 500 });
  }
}
