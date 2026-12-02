"use client";

import { useState } from "react";

type State =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent" }
  | { kind: "error"; message: string };

export function ContactForm({ email }: { email: string }) {
  const [state, setState] = useState<State>({ kind: "idle" });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setState({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(body.error ?? "The message couldn't be sent.");
      form.reset();
      setState({ kind: "sent" });
    } catch (err) {
      setState({ kind: "error", message: err instanceof Error ? err.message : "The message couldn't be sent." });
    }
  }

  const field =
    "mt-1.5 block w-full rounded-sm border border-rule bg-paper px-3 py-2.5 text-ink placeholder:text-[#8a98a9] focus:border-ink focus:outline-none focus-visible:outline-lamp";

  if (state.kind === "sent") {
    return (
      <div role="status" className="rounded-md border border-line/30 bg-paper p-6">
        <p className="font-semibold">Message sent.</p>
        <p className="mt-1 text-muted">I&apos;ll reply to the email you gave, usually within a day.</p>
        <button
          type="button"
          onClick={() => setState({ kind: "idle" })}
          className="mt-4 text-sm font-medium text-line underline underline-offset-4"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate={false}>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium">
          Your name
          <input name="name" required maxLength={100} autoComplete="name" className={field} />
        </label>
        <label className="block text-sm font-medium">
          Your email
          <input name="email" type="email" required maxLength={200} autoComplete="email" className={field} />
        </label>
      </div>
      <label className="block text-sm font-medium">
        Message
        <textarea
          name="message"
          required
          minLength={10}
          maxLength={4000}
          rows={5}
          placeholder="The role, the team, and how to reach you."
          className={field}
        />
      </label>
      {/* honeypot for bots */}
      <input name="company_website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

      {state.kind === "error" && (
        <p role="alert" className="text-sm text-[#a3261b]">
          {state.message} You can also email{" "}
          <a href={`mailto:${email}`} className="font-medium underline underline-offset-4">
            {email}
          </a>
          .
        </p>
      )}

      <button
        type="submit"
        disabled={state.kind === "sending"}
        className="rounded-sm bg-ink px-5 py-2.5 font-semibold text-paper transition-colors hover:bg-ink-2 disabled:opacity-60"
      >
        {state.kind === "sending" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
