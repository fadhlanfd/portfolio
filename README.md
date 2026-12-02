# Fadhlan Fadhlillah — Portfolio

Personal portfolio and online CV. Fullstack & Backend Software Engineer (Java Spring Boot, Node.js, React, Angular).

## Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, IBM Plex fonts
- **Backend:** Next.js Route Handlers
  - `POST /api/calls` — stores a call detail record (CDR) for each demo call
  - `GET /api/stats` — anonymous aggregates for the live dashboard
  - `GET /api/admin/voicemails` — private voicemail inbox (`/admin`, bearer password)
  - `POST /api/contact` — contact form email via Resend
- **Database:** PostgreSQL (Neon on Vercel) via `postgres`; table is created on first use. Falls back to memory without `DATABASE_URL`.
- **Telephony demo:** browser softphone with DTMF tones (Web Audio, ITU-T Q.23), voice prompts (Web Speech), a live SIP ladder trace, and the matching Asterisk dialplan in `telephony/asterisk/extensions.conf`.
- **Hosting:** Vercel

## Run locally

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
```

## Edit content

Everything on the page comes from `src/data/profile.ts`: summary, projects, experience, skills, links.
Replace `public/Fadhlan_Fadhlillah_CV.pdf` and `public/fadhlan.jpg` to update the CV download and photo.

## Developer demo

The "Try my API" section is a live API console: `GET /api/health`, `GET /api/stats`,
`POST /api/calls?dryRun=1`, `GET /api/github` (repos and commits, cached 30 min) and
`GET /api/openapi` (OpenAPI 3.1). Each request shows status, time and size, plus cURL,
JavaScript and Java snippets.

## Your own voice in the IVR

Record the lines in `telephony/voice-script.md`, save them to `public/audio/ivr/<name>.mp3`,
then set `recorded: true` in `src/data/voice.ts`. Missing files fall back to text-to-speech.

## Environment variables

| Name | What it does |
| --- | --- |
| `DATABASE_URL` | Postgres connection string. Set automatically when you add Neon from Vercel → Storage. |
| `ADMIN_PASSWORD` | Password for the `/admin` voicemail inbox. |
| `GITHUB_TOKEN` | Optional. Raises the GitHub API rate limit for `/api/github`. |

## Contact form

The form posts to `/api/contact`, which sends an email through [Resend](https://resend.com).
Set these in Vercel → Project → Settings → Environment Variables:

| Name | Value |
| --- | --- |
| `RESEND_API_KEY` | API key from resend.com |
| `CONTACT_TO` | Inbox that receives messages |
| `CONTACT_FROM` | Optional. Defaults to `Portfolio <onboarding@resend.dev>` |

Without them the form shows a message pointing visitors to the email link.
