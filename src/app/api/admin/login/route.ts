import { NextResponse } from "next/server";
import { adminConfigured, createSession, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";
import { passwordVersion, readCredentials, verifyPassword } from "@/lib/credentials";

export const runtime = "nodejs";

// Best-effort brute-force protection: 8 attempts / 10 minutes per IP (per server instance).
const attempts = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now();
  const recent = (attempts.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  attempts.set(ip, recent);
  return recent.length >= 8;
}

export async function POST(req: Request) {
  if (!adminConfigured() || (!process.env.ADMIN_PASSWORD && !(await readCredentials()))) {
    return NextResponse.json({ ok: false, error: "Set ADMIN_PASSWORD in your environment (.env.local) to enable the dashboard." }, { status: 503 });
  }
  const ip = req.headers.get("x-nf-client-connection-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (tooMany(ip)) return NextResponse.json({ ok: false, error: "Too many attempts — try again in a few minutes." }, { status: 429 });

  const { password } = (await req.json().catch(() => ({}))) as { password?: string };
  await new Promise((r) => setTimeout(r, 300));
  if (!password || !(await verifyPassword(password))) {
    attempts.get(ip)!.push(Date.now());
    return NextResponse.json({ ok: false, error: "Incorrect password." }, { status: 401 });
  }
  attempts.delete(ip);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, await createSession(await passwordVersion()), sessionCookieOptions);
  return res;
}
