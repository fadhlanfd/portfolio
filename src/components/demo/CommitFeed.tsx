"use client";

import { useEffect, useState } from "react";

type Data = {
  repos: { name: string; description: string | null; language: string | null; pushedAt: string; url: string }[];
  commits: { repo: string; sha: string; message: string; date: string; url: string }[];
};

function ago(iso: string) {
  const d = Math.max(0, Date.now() - Date.parse(iso));
  const m = Math.floor(d / 60000);
  if (m < 60) return `${Math.max(1, m)} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} h ago`;
  return `${Math.floor(h / 24)} d ago`;
}

export function CommitFeed() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    fetch("/api/github")
      .then(async (r) => {
        const body = await r.json();
        if (!r.ok) throw new Error(body.error ?? "GitHub activity is unavailable right now.");
        if (alive) setData(body);
      })
      .catch((e) => alive && setError(e instanceof Error ? e.message : "GitHub activity is unavailable right now."));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="rounded-md border border-rule bg-paper p-5">
      <h3 className="font-semibold">Latest commits</h3>
      <p className="mt-1 text-sm text-muted">Pulled live from GitHub through /api/github.</p>
      {error ? (
        <p className="mt-4 text-sm text-muted">{error}</p>
      ) : !data ? (
        <p className="mt-4 text-sm text-muted">Loading commits…</p>
      ) : data.commits.length === 0 ? (
        <p className="mt-4 text-sm text-muted">No public commits yet.</p>
      ) : (
        <ol className="mt-4 divide-y divide-rule">
          {data.commits.map((c) => (
            <li key={c.repo + c.sha} className="py-3">
              <a href={c.url} target="_blank" rel="noreferrer" className="group block">
                <span className="block truncate text-sm font-medium group-hover:text-line">{c.message}</span>
                <span className="mt-0.5 block text-xs text-muted">
                  {c.repo}, <span className="font-mono">{c.sha}</span>, {ago(c.date)}
                </span>
              </a>
            </li>
          ))}
        </ol>
      )}
      {data && data.repos.length > 0 && (
        <p className="mt-3 border-t border-rule pt-3 text-xs text-muted">
          Recently active:{" "}
          {data.repos.slice(0, 4).map((r, i) => (
            <span key={r.name}>
              {i > 0 && ", "}
              <a href={r.url} target="_blank" rel="noreferrer" className="text-line underline-offset-4 hover:underline">
                {r.name}
              </a>
            </span>
          ))}
        </p>
      )}
    </div>
  );
}
