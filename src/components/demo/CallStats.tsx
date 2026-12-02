"use client";

import { useCallback, useEffect, useState } from "react";
import { MENU_LABEL, type Disposition, type MenuId } from "@/lib/ivr";

type Stats = {
  total: number;
  last7d: number;
  avgDurationSec: number;
  voicemails: number;
  byMenu: { menu: MenuId; calls: number }[];
  daily: { date: string; calls: number }[];
  recent: { id: string; startedAt: string; durationMs: number; path: MenuId[]; disposition: Disposition }[];
  source: "postgres" | "memory";
};

const KEY_FOR: Partial<Record<MenuId, string>> = { backend: "1", fullstack: "2", voicemail: "3" };

const RESULT: Record<Disposition, string> = {
  completed: "Completed",
  voicemail: "Left a message",
  abandoned: "Hung up while ringing",
};

function ago(iso: string) {
  const s = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 1000));
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return `${Math.floor(s / 86400)} d ago`;
}

const dur = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.round(ms / 1000) % 60).padStart(2, "0")}`;
const day = (d: string) => new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

export function CallStats() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");
  const [hover, setHover] = useState<number | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/stats", { cache: "no-store" });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? "Call statistics are unavailable right now.");
      setStats(body);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Call statistics are unavailable right now.");
    }
  }, []);

  useEffect(() => {
    const first = setTimeout(load, 0);
    const id = setInterval(load, 20_000);
    window.addEventListener("cdr:logged", load);
    return () => {
      clearTimeout(first);
      clearInterval(id);
      window.removeEventListener("cdr:logged", load);
    };
  }, [load]);

  if (error && !stats) return <p className="text-muted">{error}</p>;
  if (!stats) return <p className="text-muted">Loading call records…</p>;

  const maxDay = Math.max(1, ...stats.daily.map((d) => d.calls));
  const maxMenu = Math.max(1, ...stats.byMenu.map((m) => m.calls));
  const tiles = [
    { label: "Calls, all time", value: stats.total.toLocaleString("en") },
    { label: "Calls, last 7 days", value: stats.last7d.toLocaleString("en") },
    { label: "Average talk time", value: `${stats.avgDurationSec}s` },
    { label: "Messages left", value: stats.voicemails.toLocaleString("en") },
  ];

  return (
    <div className="space-y-8">
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-rule bg-rule lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="bg-paper p-5">
            <dt className="text-sm text-muted">{t.label}</dt>
            <dd className="mt-1 text-3xl font-semibold tabular-nums tracking-tight">{t.value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        {/* Calls per day */}
        <figure className="rounded-md border border-rule bg-paper p-5">
          <figcaption className="font-semibold">Calls per day, last 14 days</figcaption>
          <div className="relative mt-5 h-40">
            <div className="absolute inset-x-0 bottom-0 h-px bg-rule" aria-hidden />
            <ol className="flex h-full items-end gap-[2px]">
              {stats.daily.map((d, i) => (
                <li
                  key={d.date}
                  className="group relative flex h-full flex-1 items-end"
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  tabIndex={0}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                  aria-label={`${day(d.date)}: ${d.calls} calls`}
                >
                  <span
                    className={`block w-full rounded-t-[4px] transition-colors ${hover === i ? "bg-ink" : "bg-line"}`}
                    style={{ height: d.calls ? `${Math.max(4, (d.calls / maxDay) * 100)}%` : "0%" }}
                  />
                  {hover === i && (
                    <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap rounded-sm bg-ink px-2 py-1 text-xs text-paper">
                      {day(d.date)}: {d.calls} {d.calls === 1 ? "call" : "calls"}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </div>
          <div className="mt-2 flex justify-between text-xs text-muted">
            <span>{day(stats.daily[0].date)}</span>
            <span>Today</span>
          </div>
        </figure>

        {/* Menu choices */}
        <figure className="rounded-md border border-rule bg-paper p-5">
          <figcaption className="font-semibold">What callers chose</figcaption>
          <ul className="mt-5 space-y-4">
            {stats.byMenu.map((m) => (
              <li key={m.menu}>
                <div className="flex justify-between text-sm">
                  <span>
                    {MENU_LABEL[m.menu]} <span className="text-muted">(key {KEY_FOR[m.menu]})</span>
                  </span>
                  <span className="tabular-nums text-muted">{m.calls}</span>
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-panel">
                  <div className="h-2 rounded-full bg-line" style={{ width: `${(m.calls / maxMenu) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-xs leading-relaxed text-muted">
            Each bar counts calls that reached that menu. Call, then press the key shown after the welcome message.
          </p>
        </figure>
      </div>

      {/* Recent CDRs */}
      <div className="overflow-x-auto rounded-md border border-rule bg-paper">
        <table className="w-full min-w-[36rem] text-left text-sm">
          <caption className="px-5 pt-5 text-left font-semibold">Latest call records</caption>
          <thead className="text-muted">
            <tr>
              <th scope="col" className="px-5 py-3 font-medium">When</th>
              <th scope="col" className="px-5 py-3 font-medium">Duration</th>
              <th scope="col" className="px-5 py-3 font-medium">Menu path</th>
              <th scope="col" className="px-5 py-3 font-medium">Result</th>
            </tr>
          </thead>
          <tbody>
            {stats.recent.length === 0 ? (
              <tr>
                <td colSpan={4} className="border-t border-rule px-5 py-6 text-muted">
                  No calls yet. Make the first one above.
                </td>
              </tr>
            ) : (
              stats.recent.map((r) => (
                <tr key={r.id} className="border-t border-rule">
                  <td className="px-5 py-3 text-muted">{ago(r.startedAt)}</td>
                  <td className="px-5 py-3 tabular-nums">{dur(r.durationMs)}</td>
                  <td className="px-5 py-3">{r.path.length ? r.path.map((p) => MENU_LABEL[p]).join(", then ") : "Not answered"}</td>
                  <td className="px-5 py-3">{RESULT[r.disposition]}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-muted">
        {stats.source === "postgres"
          ? "Read from Postgres through /api/stats, refreshed every 20 seconds and after each call."
          : "Running without a database: records live in memory until the server restarts."}{" "}
        Messages stay private; only anonymous call data is shown.
      </p>
    </div>
  );
}
