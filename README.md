# Fadhlan Fadhlillah — Portfolio

Personal portfolio and online CV. Fullstack & Backend Software Engineer (Java Spring Boot, Node.js, React, Angular).

## Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, IBM Plex fonts
- **Backend:** Next.js Route Handler `POST /api/contact` (validation, honeypot, email via Resend)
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

## Contact form

The form posts to `/api/contact`, which sends an email through [Resend](https://resend.com).
Set these in Vercel → Project → Settings → Environment Variables:

| Name | Value |
| --- | --- |
| `RESEND_API_KEY` | API key from resend.com |
| `CONTACT_TO` | Inbox that receives messages |
| `CONTACT_FROM` | Optional. Defaults to `Portfolio <onboarding@resend.dev>` |

Without them the form shows a message pointing visitors to the email link.
