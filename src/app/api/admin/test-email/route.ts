import { NextResponse } from "next/server";
import { adminGuard } from "@/lib/admin-guard";
import { sendMail, smtpConfigured } from "@/lib/mailer";
import { getContent } from "@/lib/content";

export const runtime = "nodejs";

export async function POST() {
  const denied = await adminGuard();
  if (denied) return denied;
  if (!smtpConfigured()) return NextResponse.json({ ok: false, error: "SMTP_HOST, SMTP_USER and SMTP_PASS are not set." }, { status: 503 });
  const { profile } = await getContent();
  const to = process.env.CONTACT_TO || profile.email;
  try {
    await sendMail({ to, subject: "Portfolio SMTP test", text: "SMTP is configured correctly — contact form messages will arrive here." });
    return NextResponse.json({ ok: true, message: `Test email sent to ${to}.` });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err instanceof Error ? err.message : "Send failed" }, { status: 502 });
  }
}
