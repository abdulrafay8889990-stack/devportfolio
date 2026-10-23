import "server-only";
import nodemailer, { type Transporter } from "nodemailer";

export function smtpConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

let transporter: Transporter | null = null;

function transport() {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT || 587);
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      connectionTimeout: 8_000,
      greetingTimeout: 8_000,
      socketTimeout: 12_000,
    });
  }
  return transporter;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function sendMail({ to, subject, text, html, replyTo }: { to: string; subject: string; text: string; html?: string; replyTo?: string }) {
  const from = process.env.SMTP_FROM || process.env.SMTP_USER!;
  await transport().sendMail({ from, to, subject, text, html, replyTo });
}

/** Branded HTML for the contact notification email. */
export function contactEmailHtml(fields: [string, string][]) {
  const rows = fields
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:10px 0;color:#6b6b72;font:12px/1.4 Arial;text-transform:uppercase;letter-spacing:.08em;vertical-align:top;width:130px">${esc(k)}</td><td style="padding:10px 0;color:#0a0a0b;font:15px/1.6 Arial;white-space:pre-wrap">${esc(v)}</td></tr>`,
    )
    .join("");
  return `<div style="background:#fafafa;padding:32px"><div style="max-width:620px;margin:auto;background:#fff;border-radius:20px;overflow:hidden;border:1px solid #ededf0"><div style="background:linear-gradient(135deg,#161619,#333338 55%,#52525b);padding:24px 28px;color:#fff;font:600 18px Arial">New portfolio message</div><table style="width:100%;padding:12px 28px 24px;border-collapse:collapse">${rows}</table></div></div>`;
}
