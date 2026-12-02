# CLAUDE.md — portfolio

Personal portfolio / online CV of Fadhlan Fadhlillah (Fullstack & Backend Software Engineer).
Deployed on Vercel from GitHub `fadhlanfd/portfolio`. Dev machine: Windows + VS Code (PowerShell).

@AGENTS.md

## Commands

```bash
npm run dev     # http://localhost:3000
npm run build   # must pass before every commit
npm run lint
```

## Where things are

- `src/data/profile.ts` — ALL content (summary, projects, experience, skills, links). Change content here, not in JSX.
- `src/app/page.tsx` — single page: hero, work, experience, skills, contact
- `src/components/SipLadder.tsx` — hero visual: a SIP call-flow ladder (INVITE → 200 OK → ACK), the site's signature element
- `src/components/demo/Softphone.tsx` — browser IVR softphone: WebAudio DTMF/ringback, speechSynthesis prompts, SIP trace, dialplan tab; posts a CDR to /api/calls on hang-up
- `src/components/demo/CallStats.tsx` — live dashboard reading /api/stats (refresh 20s + `cdr:logged` window event)
- `src/data/voice.ts` — recorded voice prompts (public/audio/ivr/*.mp3, `recorded` flag); TTS fallback.
- `src/components/demo/ApiConsole.tsx` — developer demo; endpoints /api/health, /api/stats, /api/openapi, /api/calls?dryRun=1. Keep the OpenAPI spec in sync when adding endpoints.
- `src/lib/ivr.ts` — IVR menus, prompts, key map, dialplan blocks (keep in sync with `telephony/asterisk/extensions.conf`)
- `src/lib/db.ts` — CDR store: Postgres when DATABASE_URL/POSTGRES_URL is set, memory otherwise; auto-creates table `calls`
- `src/app/api/calls`, `api/stats`, `api/admin/voicemails`, `app/admin` — CDR write, aggregates, private inbox (ADMIN_PASSWORD)
- `src/components/ContactForm.tsx` — client form → `POST /api/contact`
- `src/app/api/contact/route.ts` — backend: validation, honeypot, sends email via Resend (env: RESEND_API_KEY, CONTACT_TO, CONTACT_FROM)
- `src/app/globals.css` — Tailwind v4 `@theme` tokens + the SIP ladder animation
- `public/` — CV PDF and photo

## Design rules (keep the identity consistent)

- Palette "switchboard room": panel #e7ebef, paper #f6f8fa, ink #13243a, muted #55657a, line (teal links) #0b6e6d, lamp (amber, the ONE loud colour) #f2a900. Use theme names (`bg-ink`, `text-lamp`), not new hex values.
- Type: IBM Plex Sans everywhere; IBM Plex Mono only for protocol/code content (SIP ladder).
- Left-aligned layout, max-w-6xl, rows separated by rules — not grids of identical cards.
- Amber appears sparingly: status lamp, 200 OK, award badge, primary hero action.
- No all-caps eyebrow labels, no "→" on buttons, no fade-in on every section. Respect prefers-reduced-motion.
- Copy: plain English, sentence case, active voice. Client code is confidential — describe contributions, never invent metrics.

## Conventions

- TypeScript strict, Server Components by default; `"use client"` only where state is needed.
- GET route handlers must `await connection()` (Cache Components is on) so they run per request.
- Voicemail name/email/message are private: never return them from public endpoints.
- Never commit secrets; env vars live in Vercel. `.env.local` is git-ignored.
- Commit messages: `feat:`, `fix:`, `content:`, `style:`.

- Never commit voice recordings of the owner (no audio files in the repo).
