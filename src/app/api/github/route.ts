// GET /api/github — recently pushed repositories and their latest commits.
// Cached in memory for 30 minutes to stay inside GitHub's rate limit.
// Optional: set GITHUB_TOKEN in Vercel for a higher limit.
import { connection } from "next/server";

const USER = "fadhlanfd";
const TTL = 30 * 60 * 1000;

type Repo = { name: string; description: string | null; language: string | null; stars: number; pushedAt: string; url: string };
type Commit = { repo: string; sha: string; message: string; date: string; url: string };
type Payload = { user: string; repos: Repo[]; commits: Commit[]; fetchedAt: string };

let cache: { at: number; data: Payload } | null = null;

async function gh<T>(path: string): Promise<T> {
  const res = await fetch(`https://api.github.com${path}`, {
    headers: {
      Accept: "application/vnd.github+json",
      "User-Agent": "fadhlan-portfolio",
      ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
    },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`GitHub ${res.status}`);
  return res.json() as Promise<T>;
}

export async function GET() {
  await connection();
  if (cache && Date.now() - cache.at < TTL) {
    return Response.json({ ...cache.data, cached: true }, { headers: { "Cache-Control": "public, s-maxage=300" } });
  }
  try {
    const raw = await gh<
      { name: string; description: string | null; language: string | null; stargazers_count: number; pushed_at: string; html_url: string; fork: boolean; private: boolean }[]
    >(`/users/${USER}/repos?sort=pushed&per_page=10`);
    const repos: Repo[] = raw
      .filter((r) => !r.fork && !r.private)
      .slice(0, 6)
      .map((r) => ({ name: r.name, description: r.description, language: r.language, stars: r.stargazers_count, pushedAt: r.pushed_at, url: r.html_url }));

    const perRepo = await Promise.all(
      repos.slice(0, 3).map(async (r) => {
        try {
          const cs = await gh<{ sha: string; html_url: string; commit: { message: string; author: { date: string } } }[]>(
            `/repos/${USER}/${r.name}/commits?per_page=4`,
          );
          return cs.map((c) => ({ repo: r.name, sha: c.sha.slice(0, 7), message: c.commit.message.split("\n")[0], date: c.commit.author.date, url: c.html_url }));
        } catch {
          return [];
        }
      }),
    );
    const commits = perRepo.flat().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);
    const data: Payload = { user: USER, repos, commits, fetchedAt: new Date().toISOString() };
    cache = { at: Date.now(), data };
    return Response.json({ ...data, cached: false }, { headers: { "Cache-Control": "public, s-maxage=300" } });
  } catch (e) {
    if (cache) return Response.json({ ...cache.data, cached: true, stale: true });
    console.error("github fetch failed", e);
    return Response.json({ error: "GitHub didn't respond. Try again in a minute." }, { status: 502 });
  }
}
