import { NextResponse } from "next/server";
import { contactSchema } from "@/lib/schema";
import { contactEmailHtml, sendMail, smtpConfigured } from "@/lib/mailer";
import { getContent } from "@/lib/content";

export const runtime = "nodejs";

// Best-effort in-memory rate limit: 5 messages / 10 minutes per IP (per server instance).
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-nf-client-connection-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) return NextResponse.json({ ok: false, error: "Too many messages — please try again in a few minutes." }, { status: 429 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors = Object.fromEntries(parsed.error.issues.map((i) => [i.path[0], i.message]));
    // A filled honeypot means a bot: pretend success so it learns nothing.
    if (fieldErrors.website) return NextResponse.json({ ok: true });
    return NextResponse.json({ ok: false, error: "Please check the highlighted fields.", fieldErrors }, { status: 422 });
  }
  const m = parsed.data;

  if (!smtpConfigured()) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[contact] SMTP not configured — message logged instead:\n", m);
      return NextResponse.json({ ok: true, simulated: true });
    }
    console.error("[contact] SMTP is not configured (SMTP_HOST / SMTP_USER / SMTP_PASS).");
    return NextResponse.json({ ok: false, error: "Email delivery isn't configured yet." }, { status: 503 });
  }

  const { profile } = await getContent();
  const to = process.env.CONTACT_TO || profile.email;
  const fields: [string, string][] = [
    ["Name", m.name],
    ["Email", m.email],
    ["Company", m.company],
    ["Project type", m.projectType],
    ["Budget", m.budget],
    ["Message", m.message],
  ];

  try {
    await sendMail({
      to,
      replyTo: `${m.name} <${m.email}>`,
      subject: `Portfolio: ${m.projectType} — ${m.name}`,
      text: fields.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n\n"),
      html: contactEmailHtml(fields),
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[contact] send failed", err);
    return NextResponse.json({ ok: false, error: "The message couldn't be sent." }, { status: 502 });
  }
}
