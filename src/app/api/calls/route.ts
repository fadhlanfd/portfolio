// POST /api/calls — the softphone sends one call detail record (CDR) per call.
import { store } from "@/lib/db";
import { DISPOSITIONS, MENU_IDS, type Disposition, type MenuId } from "@/lib/ivr";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Best-effort per-instance throttle: 10 calls per minute per IP.
const hits = new Map<string, number[]>();
function throttled(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 10;
}

const s = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (throttled(ip)) return Response.json({ error: "Too many calls. Try again in a minute." }, { status: 429 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "The request wasn't valid JSON." }, { status: 400 });
  }

  const durationMs = Number(body.durationMs);
  const disposition = body.disposition as Disposition;
  const path = Array.isArray(body.path) ? (body.path as unknown[]).slice(0, 50) : [];

  if (!Number.isFinite(durationMs) || durationMs < 0 || durationMs > 60 * 60 * 1000)
    return Response.json({ error: "durationMs is out of range." }, { status: 400 });
  if (!DISPOSITIONS.includes(disposition)) return Response.json({ error: "Unknown disposition." }, { status: 400 });
  if (!path.every((p): p is MenuId => MENU_IDS.includes(p as MenuId)))
    return Response.json({ error: "Unknown menu in path." }, { status: 400 });

  let voicemail: { name: string; email: string; message: string } | undefined;
  if (disposition === "voicemail") {
    const vm = (body.voicemail ?? {}) as Record<string, unknown>;
    voicemail = { name: s(vm.name, 100), email: s(vm.email, 200), message: s(vm.message, 2000) };
    if (!voicemail.name || !EMAIL_RE.test(voicemail.email) || voicemail.message.length < 5)
      return Response.json({ error: "Add your name, a valid email and a message." }, { status: 400 });
  }

  // ?dryRun=1 validates and echoes the record without saving it (used by the API console).
  if (new URL(request.url).searchParams.get("dryRun") === "1") {
    return Response.json({
      ok: true,
      dryRun: true,
      record: { durationMs: Math.round(durationMs), path, disposition, voicemail: voicemail ? { ...voicemail, email: "(hidden)" } : null },
    });
  }

  try {
    await store().insert({ durationMs: Math.round(durationMs), path, disposition, voicemail });
  } catch (e) {
    console.error("CDR insert failed", e);
    return Response.json({ error: "The call record couldn't be saved." }, { status: 500 });
  }
  return Response.json({ ok: true }, { status: 201 });
}
