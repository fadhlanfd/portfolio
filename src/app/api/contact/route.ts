// Contact form backend.
// Sends the message by email through Resend (https://resend.com) when these
// environment variables are set in Vercel:
//   RESEND_API_KEY  — API key from resend.com
//   CONTACT_TO      — inbox that receives messages (e.g. your Gmail)
//   CONTACT_FROM    — optional sender, defaults to "Portfolio <onboarding@resend.dev>"

type Body = { name?: unknown; email?: unknown; message?: unknown; company_website?: unknown };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function str(v: unknown, max: number) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return Response.json({ error: "The request wasn't valid JSON." }, { status: 400 });
  }

  // Bots fill the hidden field; pretend success.
  if (str(body.company_website, 200)) return Response.json({ ok: true });

  const name = str(body.name, 100);
  const email = str(body.email, 200);
  const message = str(body.message, 4000);

  if (!name) return Response.json({ error: "Add your name." }, { status: 400 });
  if (!EMAIL_RE.test(email)) return Response.json({ error: "Add a valid email address." }, { status: 400 });
  if (message.length < 10) return Response.json({ error: "Write a message of at least 10 characters." }, { status: 400 });

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO;
  if (!apiKey || !to) {
    return Response.json({ error: "The contact form isn't connected to an inbox yet." }, { status: 503 });
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM ?? "Portfolio <onboarding@resend.dev>",
      to: [to],
      reply_to: email,
      subject: `Portfolio message from ${name}`,
      text: `${message}\n\n— ${name} <${email}>`,
      html: `<p>${escapeHtml(message).replace(/\n/g, "<br>")}</p><p>— ${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;</p>`,
    }),
  });

  if (!res.ok) {
    console.error("Resend error", res.status, await res.text().catch(() => ""));
    return Response.json({ error: "The email service didn't accept the message." }, { status: 502 });
  }

  return Response.json({ ok: true });
}
