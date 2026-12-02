import Image from "next/image";
import { SipLadder } from "@/components/SipLadder";
import { ContactForm } from "@/components/ContactForm";
import { Softphone } from "@/components/demo/Softphone";
import { CallStats } from "@/components/demo/CallStats";
import { ApiConsole } from "@/components/demo/ApiConsole";
import { CommitFeed } from "@/components/demo/CommitFeed";
import { certifications, education, experience, profile, projects, skills } from "@/data/profile";

const nav = [
  { href: "#demo", label: "Live demo" },
  { href: "#api", label: "API" },
  { href: "#work", label: "Work" },
  { href: "#experience", label: "Experience" },
  { href: "#skills", label: "Skills" },
  { href: "#contact", label: "Contact" },
];

function SectionHeading({ id, title, intro }: { id: string; title: string; intro?: string }) {
  return (
    <div className="max-w-2xl">
      <h2 id={id} className="text-3xl font-semibold tracking-tight sm:text-4xl">
        {title}
      </h2>
      {intro && <p className="mt-3 text-lg leading-relaxed text-muted">{intro}</p>}
    </div>
  );
}

export default function Home() {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-paper focus:px-3 focus:py-2"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-rule/70 bg-panel/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <a href="#top" className="font-semibold tracking-tight">
            {profile.name}
          </a>
          <nav aria-label="Sections" className="flex items-center gap-5 text-sm">
            <ul className="hidden items-center gap-5 md:flex">
              {nav.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className="text-muted transition-colors hover:text-ink">
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
            <a
              href={profile.cv}
              download
              className="rounded-sm border border-ink px-3 py-1.5 font-medium transition-colors hover:bg-ink hover:text-paper"
            >
              Download CV
            </a>
          </nav>
        </div>
      </header>

      <main id="main">
        {/* Hero */}
        <section id="top" className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-14 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:pt-24">
          <div>
            <p className="flex items-center gap-2.5 text-sm font-medium text-line">
              <span className="inline-block size-2 rounded-full bg-lamp" aria-hidden />
              {profile.availability}
            </p>
            <h1 className="mt-5 text-5xl font-semibold leading-[1.02] tracking-[-0.03em] sm:text-6xl lg:text-7xl">
              {profile.name}
            </h1>
            <p className="mt-4 text-xl font-medium text-ink-2 sm:text-2xl">{profile.role}</p>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">{profile.summary}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${profile.email}`}
                className="rounded-sm bg-ink px-5 py-3 font-semibold text-paper transition-colors hover:bg-ink-2"
              >
                Email me
              </a>
              <a
                href="#work"
                className="rounded-sm border border-ink/25 px-5 py-3 font-semibold transition-colors hover:border-ink"
              >
                See my work
              </a>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {profile.links.map((l) => (
                <li key={l.label}>
                  <a href={l.href} target="_blank" rel="noreferrer" className="font-medium text-line underline-offset-4 hover:underline">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <SipLadder />
        </section>

        {/* Live demo */}
        <section aria-labelledby="demo" className="border-t border-rule py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <SectionHeading
              id="demo"
              title="Call me from this page"
              intro="A small call center in your browser. Dial in, pick options on the keypad, leave a message. The console beside the phone shows the SIP signalling and the Asterisk dialplan behind each step."
            />
            <div className="mt-10">
              <Softphone />
            </div>

            <div className="mt-20">
              <h3 id="call-stats" className="text-2xl font-semibold tracking-tight">Live call records</h3>
              <p className="mt-2 max-w-2xl text-muted">
                Every call above becomes a call detail record in Postgres, the same way a PBX logs traffic. This dashboard reads them back.
              </p>
              <div className="mt-8">
                <CallStats />
              </div>
            </div>
          </div>
        </section>

        {/* API console */}
        <section aria-labelledby="api" className="border-t border-rule py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <SectionHeading
              id="api"
              title="Try my API"
              intro="The backend behind this page is live. Pick an endpoint, send a real request, and see the response, timing and the same call in cURL, JavaScript or Java."
            />
            <div className="mt-10">
              <ApiConsole />
            </div>
            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              <CommitFeed />
              <div className="rounded-md border border-rule bg-paper p-5">
                <h3 className="font-semibold">How a call reaches the database</h3>
                <ol className="mt-4 space-y-4">
                  {[
                    ["Browser", "The softphone plays tones and prompts locally and tracks the menu path."],
                    ["Next.js route handler", "POST /api/calls validates the record and rate-limits by IP on Vercel."],
                    ["PostgreSQL on Neon", "The record is inserted into the calls table; voicemail details stay private."],
                    ["Dashboard", "GET /api/stats aggregates with SQL (FILTER, unnest, date_trunc) and the page refreshes it."],
                  ].map(([title, text], i) => (
                    <li key={title} className="grid grid-cols-[1.75rem_1fr] gap-3">
                      <span className="flex size-7 items-center justify-center rounded-full border border-ink/30 text-sm font-medium" aria-hidden>
                        {i + 1}
                      </span>
                      <div>
                        <p className="font-medium">{title}</p>
                        <p className="text-sm leading-relaxed text-muted">{text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>

        {/* Work */}
        <section aria-labelledby="work" className="bg-paper py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <SectionHeading
              id="work"
              title="Selected work"
              intro="Production systems in public safety, telecom and banking, plus what I build on my own time. Client code is confidential, so these describe my part of each system."
            />
            <ul className="mt-12 border-b border-rule">
              {projects.map((p) => (
                <li key={p.slug} className="grid gap-4 border-t border-rule py-10 md:grid-cols-[15rem_1fr] md:gap-10">
                  <div className="text-sm leading-relaxed text-muted">
                    <p className="font-medium text-ink">{p.client}</p>
                    <p>{p.sector}</p>
                    <p>{p.period}</p>
                  </div>
                  <div className="max-w-3xl">
                    <h3 className="flex flex-wrap items-center gap-3 text-2xl font-semibold tracking-tight">
                      {p.title}
                      {p.highlight && (
                        <span className="rounded-sm bg-lamp px-2 py-0.5 text-xs font-semibold tracking-normal text-ink">
                          {p.highlight}
                        </span>
                      )}
                    </h3>
                    <p className="mt-3 text-lg leading-relaxed text-ink-2">{p.summary}</p>
                    <ul className="mt-4 space-y-2 leading-relaxed text-muted">
                      {p.contributions.map((c) => (
                        <li key={c} className="relative pl-5 before:absolute before:left-0 before:top-[0.7em] before:h-px before:w-2.5 before:bg-ink/40">
                          {c}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-5 text-sm text-muted">
                      <span className="sr-only">Stack: </span>
                      {p.stack.join(", ")}
                    </p>
                    {p.links && (
                      <div className="mt-5 flex flex-wrap gap-3">
                        {p.links.map((l, i) => (
                          <a
                            key={l.href}
                            href={l.href}
                            target={l.href.startsWith("#") ? undefined : "_blank"}
                            rel={l.href.startsWith("#") ? undefined : "noreferrer"}
                            className={
                              i === 0
                                ? "rounded-sm bg-ink px-4 py-2 text-sm font-semibold text-paper transition-colors hover:bg-ink-2"
                                : "rounded-sm border border-ink/25 px-4 py-2 text-sm font-semibold transition-colors hover:border-ink"
                            }
                          >
                            {l.label}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Experience */}
        <section aria-labelledby="experience" className="py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <SectionHeading id="experience" title="Experience" />
            <ol className="relative mt-12 max-w-4xl">
              <span className="absolute bottom-2 left-[5px] top-2 w-px bg-rule md:left-[calc(11rem+5px)]" aria-hidden />
              {experience.map((e, i) => (
                <li key={e.company} className="relative grid gap-1 pb-10 pl-8 last:pb-0 md:grid-cols-[11rem_1fr] md:gap-0 md:pl-0">
                  <span
                    className={`absolute left-0 top-[0.45rem] size-[11px] rounded-full border-2 md:left-[11rem] ${
                      i === 0 ? "border-lamp bg-lamp" : "border-ink/50 bg-panel"
                    }`}
                    aria-hidden
                  />
                  <p className="text-sm font-medium text-muted md:pr-8 md:pt-0.5">{e.period}</p>
                  <div className="md:pl-8">
                    <h3 className="text-lg font-semibold">{e.role}</h3>
                    <p className="text-ink-2">{e.company}</p>
                    <p className="mt-1 text-sm text-muted">
                      {e.project}, {e.place}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Skills + education */}
        <section aria-labelledby="skills" className="bg-paper py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <SectionHeading id="skills" title="Skills" />
            <dl className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {skills.map((s) => (
                <div key={s.group} className="border-t-2 border-ink pt-4">
                  <dt className="font-semibold">{s.group}</dt>
                  <dd className="mt-2 leading-relaxed text-muted">{s.items.join(", ")}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-16 grid gap-10 md:grid-cols-2">
              <div>
                <h3 className="text-xl font-semibold">Education</h3>
                <p className="mt-3 font-medium">{education.degree}</p>
                <p className="text-muted">
                  {education.school}, {education.period}
                </p>
              </div>
              <div>
                <h3 className="text-xl font-semibold">Certifications</h3>
                <ul className="mt-3 space-y-1.5 text-muted">
                  {certifications.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Contact */}
        <section aria-labelledby="contact" className="py-20 sm:py-24">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_1.3fr]">
            <div>
              <div className="flex items-center gap-5">
                <Image
                  src="/fadhlan.jpg"
                  alt="Portrait of Fadhlan Fadhlillah"
                  width={96}
                  height={124}
                  className="h-28 w-[5.5rem] rounded-sm object-cover object-top grayscale contrast-110"
                />
                <div>
                  <h2 id="contact" className="text-3xl font-semibold tracking-tight sm:text-4xl">
                    Let&apos;s talk
                  </h2>
                  <p className="mt-1 text-muted">{profile.location}</p>
                </div>
              </div>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">
                Hiring for a backend or fullstack role? Send me a message here or by email and I&apos;ll get back to you.
              </p>
              <dl className="mt-8 space-y-3">
                <div>
                  <dt className="text-sm text-muted">Email</dt>
                  <dd>
                    <a href={`mailto:${profile.email}`} className="font-medium text-line underline-offset-4 hover:underline">
                      {profile.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-muted">Elsewhere</dt>
                  <dd className="flex flex-wrap gap-x-5">
                    {profile.links.map((l) => (
                      <a key={l.label} href={l.href} target="_blank" rel="noreferrer" className="font-medium text-line underline-offset-4 hover:underline">
                        {l.label}
                      </a>
                    ))}
                  </dd>
                </div>
              </dl>
            </div>
            <div className="rounded-md bg-paper p-6 sm:p-8">
              <ContactForm email={profile.email} />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-rule">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-8 text-sm text-muted sm:px-8">
          <p>© {2026} {profile.name}</p>
          <p>Built with Next.js, Tailwind CSS and Postgres, hosted on Vercel.</p>
        </div>
      </footer>
    </>
  );
}
