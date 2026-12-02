// Call detail record (CDR) storage.
// Uses Postgres when DATABASE_URL is set (Neon on Vercel), otherwise an
// in-memory store so `npm run dev` works with zero setup.
import "server-only";
import postgres from "postgres";
import type { Disposition, MenuId } from "./ivr";

export type NewCall = {
  durationMs: number;
  path: MenuId[];
  disposition: Disposition;
  voicemail?: { name: string; email: string; message: string };
};

export type CallRow = {
  id: string;
  startedAt: string;
  durationMs: number;
  path: MenuId[];
  disposition: Disposition;
};

export type Voicemail = CallRow & { name: string; email: string; message: string };

export type Stats = {
  total: number;
  last7d: number;
  avgDurationSec: number;
  voicemails: number;
  byMenu: { menu: MenuId; calls: number }[];
  daily: { date: string; calls: number }[];
  recent: CallRow[];
};

interface Store {
  ping(): Promise<void>;
  insert(c: NewCall): Promise<void>;
  stats(): Promise<Stats>;
  voicemails(): Promise<Voicemail[]>;
}

const DAYS = 14;

function lastDays(n: number) {
  const out: string[] = [];
  const today = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - i));
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

// ---------- Postgres ----------
class PgStore implements Store {
  private sql: postgres.Sql;
  private ready: Promise<void> | null = null;

  constructor(url: string) {
    const local = /localhost|127\.0\.0\.1/.test(url);
    this.sql = postgres(url, { ssl: local ? false : "require", max: 3, idle_timeout: 20, prepare: false });
  }

  private ensure() {
    this.ready ??= (async () => {
      await this.sql`
        create table if not exists calls (
          id uuid primary key default gen_random_uuid(),
          started_at timestamptz not null default now(),
          duration_ms integer not null check (duration_ms >= 0),
          path text[] not null,
          disposition text not null,
          vm_name text,
          vm_email text,
          vm_message text
        )`;
      await this.sql`create index if not exists calls_started_at_idx on calls (started_at desc)`;
    })().catch((e) => {
      this.ready = null;
      throw e;
    });
    return this.ready;
  }

  async ping() {
    await this.sql`select 1`;
  }

  async insert(c: NewCall) {
    await this.ensure();
    await this.sql`
      insert into calls (duration_ms, path, disposition, vm_name, vm_email, vm_message)
      values (${c.durationMs}, ${c.path}, ${c.disposition},
              ${c.voicemail?.name ?? null}, ${c.voicemail?.email ?? null}, ${c.voicemail?.message ?? null})`;
  }

  async stats(): Promise<Stats> {
    await this.ensure();
    const [agg] = await this.sql<{ total: string; last7d: string; avg: string | null; vms: string }[]>`
      select count(*) as total,
             count(*) filter (where started_at > now() - interval '7 days') as last7d,
             avg(duration_ms) filter (where disposition <> 'abandoned') as avg,
             count(*) filter (where disposition = 'voicemail') as vms
      from calls`;
    const menus = await this.sql<{ menu: MenuId; calls: string }[]>`
      select m as menu, count(distinct id) as calls
      from calls, unnest(path) as m
      where m <> 'main'
      group by m`;
    const daily = await this.sql<{ date: string; calls: string }[]>`
      select to_char(date_trunc('day', started_at at time zone 'UTC'), 'YYYY-MM-DD') as date, count(*) as calls
      from calls
      where started_at > now() - ${DAYS} * interval '1 day'
      group by 1`;
    const recent = await this.sql<{ id: string; started_at: Date; duration_ms: number; path: MenuId[]; disposition: Disposition }[]>`
      select id, started_at, duration_ms, path, disposition
      from calls order by started_at desc limit 8`;

    const dayMap = new Map(daily.map((d) => [d.date, Number(d.calls)]));
    const menuMap = new Map(menus.map((m) => [m.menu, Number(m.calls)]));
    return {
      total: Number(agg.total),
      last7d: Number(agg.last7d),
      avgDurationSec: agg.avg ? Math.round(Number(agg.avg) / 1000) : 0,
      voicemails: Number(agg.vms),
      byMenu: (["backend", "fullstack", "voicemail"] as MenuId[]).map((menu) => ({ menu, calls: menuMap.get(menu) ?? 0 })),
      daily: lastDays(DAYS).map((date) => ({ date, calls: dayMap.get(date) ?? 0 })),
      recent: recent.map((r) => ({
        id: r.id,
        startedAt: r.started_at.toISOString(),
        durationMs: r.duration_ms,
        path: r.path,
        disposition: r.disposition,
      })),
    };
  }

  async voicemails(): Promise<Voicemail[]> {
    await this.ensure();
    const rows = await this.sql<
      { id: string; started_at: Date; duration_ms: number; path: MenuId[]; disposition: Disposition; vm_name: string; vm_email: string; vm_message: string }[]
    >`select * from calls where disposition = 'voicemail' order by started_at desc limit 200`;
    return rows.map((r) => ({
      id: r.id,
      startedAt: r.started_at.toISOString(),
      durationMs: r.duration_ms,
      path: r.path,
      disposition: r.disposition,
      name: r.vm_name,
      email: r.vm_email,
      message: r.vm_message,
    }));
  }
}

// ---------- In-memory (dev fallback) ----------
type MemRow = CallRow & { vm?: NewCall["voicemail"] };

class MemoryStore implements Store {
  private rows: MemRow[] = [];

  async ping() {}

  async insert(c: NewCall) {
    this.rows.unshift({
      id: crypto.randomUUID(),
      startedAt: new Date().toISOString(),
      durationMs: c.durationMs,
      path: c.path,
      disposition: c.disposition,
      vm: c.voicemail,
    });
    this.rows = this.rows.slice(0, 1000);
  }

  async stats(): Promise<Stats> {
    const weekAgo = Date.now() - 7 * 864e5;
    const answered = this.rows.filter((r) => r.disposition !== "abandoned");
    const count = (m: MenuId) => this.rows.filter((r) => r.path.includes(m)).length;
    return {
      total: this.rows.length,
      last7d: this.rows.filter((r) => Date.parse(r.startedAt) > weekAgo).length,
      avgDurationSec: answered.length ? Math.round(answered.reduce((s, r) => s + r.durationMs, 0) / answered.length / 1000) : 0,
      voicemails: this.rows.filter((r) => r.disposition === "voicemail").length,
      byMenu: (["backend", "fullstack", "voicemail"] as MenuId[]).map((menu) => ({ menu, calls: count(menu) })),
      daily: lastDays(DAYS).map((date) => ({ date, calls: this.rows.filter((r) => r.startedAt.startsWith(date)).length })),
      recent: this.rows.slice(0, 8).map((r) => ({ id: r.id, startedAt: r.startedAt, durationMs: r.durationMs, path: r.path, disposition: r.disposition })),
    };
  }

  async voicemails(): Promise<Voicemail[]> {
    return this.rows
      .filter((r) => r.disposition === "voicemail" && r.vm)
      .map(({ vm, ...r }) => ({ ...r, name: vm!.name, email: vm!.email, message: vm!.message }));
  }
}

const g = globalThis as unknown as { __cdrStore?: Store };
export function store(): Store {
  if (!g.__cdrStore) {
    const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
    g.__cdrStore = url ? new PgStore(url) : new MemoryStore();
  }
  return g.__cdrStore;
}

export const usingDatabase = () => Boolean(process.env.DATABASE_URL ?? process.env.POSTGRES_URL);
