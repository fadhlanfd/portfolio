"use client";

import Link from "next/link";
import { useState } from "react";

type Voicemail = { id: string; startedAt: string; name: string; email: string; message: string };

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [items, setItems] = useState<Voicemail[] | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function open(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/voicemails", { headers: { Authorization: `Bearer ${password}` }, cache: "no-store" });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? "The inbox couldn't be loaded.");
      setItems(body.voicemails);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The inbox couldn't be loaded.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
      <Link href="/" className="text-sm font-medium text-line underline-offset-4 hover:underline">
        Back to portfolio
      </Link>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">Voicemail inbox</h1>
      <p className="mt-2 text-muted">Messages left through the IVR demo. Only you can see these.</p>

      {items === null ? (
        <form onSubmit={open} className="mt-8 flex max-w-sm flex-col gap-3">
          <label className="text-sm font-medium">
            Admin password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="mt-1.5 block w-full rounded-sm border border-rule bg-paper px-3 py-2.5 focus:border-ink focus:outline-none"
            />
          </label>
          {error && (
            <p role="alert" className="text-sm text-[#a3261b]">
              {error}
            </p>
          )}
          <button type="submit" disabled={loading} className="rounded-sm bg-ink px-5 py-2.5 font-semibold text-paper hover:bg-ink-2 disabled:opacity-60">
            {loading ? "Opening…" : "Open inbox"}
          </button>
        </form>
      ) : items.length === 0 ? (
        <p className="mt-8 text-muted">No messages yet.</p>
      ) : (
        <ul className="mt-8 divide-y divide-rule border-y border-rule">
          {items.map((v) => (
            <li key={v.id} className="py-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-semibold">
                  {v.name}{" "}
                  <a href={`mailto:${v.email}`} className="font-normal text-line underline-offset-4 hover:underline">
                    {v.email}
                  </a>
                </p>
                <time className="text-sm text-muted" dateTime={v.startedAt}>
                  {new Date(v.startedAt).toLocaleString("en-GB", { timeZone: "Asia/Jakarta" })} WIB
                </time>
              </div>
              <p className="mt-2 whitespace-pre-wrap leading-relaxed text-ink-2">{v.message}</p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
