"use client";

import { useState, useSyncExternalStore } from "react";

const SITE = "https://fadhlan-fadhlillah.vercel.app";
const noop = () => () => {};

type Endpoint = {
  id: string;
  method: "GET" | "POST";
  path: string;
  summary: string;
  body?: string;
  hint?: string;
};

const ENDPOINTS: Endpoint[] = [
  { id: "health", method: "GET", path: "/api/health", summary: "Health check with a live database round-trip and the commit that's deployed." },
  { id: "stats", method: "GET", path: "/api/stats", summary: "The aggregates behind the call dashboard, computed in SQL." },
  {
    id: "calls",
    method: "POST",
    path: "/api/calls?dryRun=1",
    summary: "Validates a call detail record. dryRun=1 checks it without saving.",
    body: JSON.stringify({ durationMs: 42000, path: ["main", "fullstack"], disposition: "completed" }, null, 2),
    hint: 'Try "disposition": "voicemail" without a voicemail object, or a menu that doesn\'t exist, to see the validation errors.',
  },
  { id: "github", method: "GET", path: "/api/github", summary: "My latest repositories and commits, fetched from the GitHub API and cached for 30 minutes." },
  { id: "openapi", method: "GET", path: "/api/openapi", summary: "OpenAPI 3.1 description of every endpoint on this site." },
];

type Result = { status: number; ms: number; bytes: number; body: string } | { error: string };

function snippets(ep: Endpoint, body: string, origin: string) {
  const url = `${origin}${ep.path}`;
  const oneLine = (() => {
    try {
      return JSON.stringify(JSON.parse(body));
    } catch {
      return body.replace(/\s+/g, " ");
    }
  })();
  const esc = oneLine.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  return {
    cURL:
      ep.method === "GET"
        ? `curl -s ${url}`
        : `curl -s -X POST '${url}' \\\n  -H 'Content-Type: application/json' \\\n  -d '${oneLine}'`,
    JavaScript:
      ep.method === "GET"
        ? `const res = await fetch("${url}");\nconst data = await res.json();`
        : `const res = await fetch("${url}", {\n  method: "POST",\n  headers: { "Content-Type": "application/json" },\n  body: JSON.stringify(${body.trim()}),\n});\nconst data = await res.json();`,
    Java:
      ep.method === "GET"
        ? `HttpClient client = HttpClient.newHttpClient();\nHttpRequest req = HttpRequest.newBuilder(URI.create("${url}")).GET().build();\nHttpResponse<String> res = client.send(req, BodyHandlers.ofString());\nSystem.out.println(res.statusCode() + " " + res.body());`
        : `HttpClient client = HttpClient.newHttpClient();\nHttpRequest req = HttpRequest.newBuilder(URI.create("${url}"))\n    .header("Content-Type", "application/json")\n    .POST(BodyPublishers.ofString("${esc}"))\n    .build();\nHttpResponse<String> res = client.send(req, BodyHandlers.ofString());\nSystem.out.println(res.statusCode() + " " + res.body());`,
  };
}

export function ApiConsole() {
  const [active, setActive] = useState(ENDPOINTS[0]);
  const [bodies, setBodies] = useState<Record<string, string>>(() =>
    Object.fromEntries(ENDPOINTS.filter((e) => e.body).map((e) => [e.id, e.body!])),
  );
  const [result, setResult] = useState<Result | null>(null);
  const [sending, setSending] = useState(false);
  const [lang, setLang] = useState<"cURL" | "JavaScript" | "Java">("cURL");
  const [copied, setCopied] = useState(false);

  const body = bodies[active.id] ?? "";
  const origin = useSyncExternalStore(noop, () => window.location.origin, () => SITE);
  const code = snippets(active, body, origin)[lang];

  function choose(ep: Endpoint) {
    setActive(ep);
    setResult(null);
  }

  async function send() {
    setSending(true);
    setResult(null);
    const t = performance.now();
    try {
      const res = await fetch(active.path, {
        method: active.method,
        headers: active.method === "POST" ? { "Content-Type": "application/json" } : undefined,
        body: active.method === "POST" ? body : undefined,
        cache: "no-store",
      });
      const text = await res.text();
      const ms = Math.round(performance.now() - t);
      let pretty = text;
      try {
        pretty = JSON.stringify(JSON.parse(text), null, 2);
      } catch {
        /* not JSON */
      }
      setResult({ status: res.status, ms, bytes: new Blob([text]).size, body: pretty });
    } catch (e) {
      setResult({ error: e instanceof Error ? e.message : "The request failed." });
    } finally {
      setSending(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked */
    }
  }

  const statusColor = (s: number) => (s < 300 ? "text-[#57d3a3]" : s < 500 ? "text-lamp" : "text-[#ff8a7a]");

  return (
    <div className="grid gap-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
      <ul className="space-y-1" aria-label="Endpoints">
        {ENDPOINTS.map((ep) => (
          <li key={ep.id}>
            <button
              type="button"
              onClick={() => choose(ep)}
              aria-current={active.id === ep.id}
              className={`flex w-full items-baseline gap-2.5 rounded-sm px-3 py-2.5 text-left transition-colors ${
                active.id === ep.id ? "bg-ink text-paper" : "hover:bg-paper"
              }`}
            >
              <span className={`w-10 shrink-0 font-mono text-xs font-medium ${ep.method === "POST" ? "text-lamp" : active.id === ep.id ? "text-[#57d3a3]" : "text-line"}`}>
                {ep.method}
              </span>
              <span className="font-mono text-sm">{ep.path.split("?")[0]}</span>
            </button>
          </li>
        ))}
      </ul>

      <div className="min-w-0 overflow-hidden rounded-md bg-ink text-paper">
        <div className="border-b border-[#2c4262] p-5">
          <div className="flex flex-wrap items-center gap-3">
            <span className={`font-mono text-sm font-medium ${active.method === "POST" ? "text-lamp" : "text-[#57d3a3]"}`}>{active.method}</span>
            <code className="min-w-0 flex-1 truncate font-mono text-sm">{active.path}</code>
            <button
              type="button"
              onClick={send}
              disabled={sending}
              className="rounded-sm bg-lamp px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-[#ffc233] disabled:opacity-60"
            >
              {sending ? "Sending…" : "Send request"}
            </button>
          </div>
          <p className="mt-2 text-sm text-[#9fb0c6]">{active.summary}</p>
          {active.method === "POST" && (
            <>
              <label className="mt-4 block text-xs text-[#9fb0c6]" htmlFor="api-body">
                Request body (JSON)
              </label>
              <textarea
                id="api-body"
                value={body}
                onChange={(e) => setBodies((b) => ({ ...b, [active.id]: e.target.value }))}
                spellCheck={false}
                rows={7}
                className="mt-1.5 block w-full rounded-sm border border-[#2c4262] bg-[#0e1b2d] p-3 font-mono text-[0.8rem] leading-relaxed text-[#dbe5f1] focus:border-lamp focus:outline-none"
              />
              {active.hint && <p className="mt-2 text-xs leading-relaxed text-[#9fb0c6]">{active.hint}</p>}
            </>
          )}
        </div>

        <div className="border-b border-[#2c4262] p-5" aria-live="polite">
          {!result ? (
            <p className="text-sm text-[#9fb0c6]">Send the request to see the live response from this site&apos;s backend.</p>
          ) : "error" in result ? (
            <p className="text-sm text-[#ff8a7a]">{result.error}</p>
          ) : (
            <>
              <p className="flex flex-wrap gap-x-5 gap-y-1 font-mono text-xs text-[#9fb0c6]">
                <span>
                  Status <span className={`font-medium ${statusColor(result.status)}`}>{result.status}</span>
                </span>
                <span>Time {result.ms} ms</span>
                <span>Size {result.bytes.toLocaleString("en")} B</span>
              </p>
              <pre className="mt-3 max-h-80 overflow-auto rounded-sm bg-[#0e1b2d] p-3 font-mono text-[0.78rem] leading-relaxed text-[#dbe5f1]">
                {result.body}
              </pre>
            </>
          )}
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div role="tablist" aria-label="Code snippet language" className="flex gap-1">
              {(["cURL", "JavaScript", "Java"] as const).map((l) => (
                <button
                  key={l}
                  role="tab"
                  type="button"
                  aria-selected={lang === l}
                  onClick={() => setLang(l)}
                  className={`rounded-sm px-2.5 py-1 text-xs font-medium transition-colors ${lang === l ? "bg-[#1f3656] text-paper" : "text-[#9fb0c6] hover:text-paper"}`}
                >
                  {l}
                </button>
              ))}
            </div>
            <button type="button" onClick={copy} className="text-xs font-medium text-[#9fb0c6] hover:text-paper">
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <pre className="mt-3 overflow-x-auto rounded-sm bg-[#0e1b2d] p-3 font-mono text-[0.78rem] leading-relaxed text-[#c9d5e4]">{code}</pre>
        </div>
      </div>
    </div>
  );
}
