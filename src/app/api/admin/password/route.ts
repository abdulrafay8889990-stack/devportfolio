import { NextResponse } from "next/server";
import { createSession, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";
import { setPassword, verifyPassword } from "@/lib/credentials";
import { adminGuard } from "@/lib/admin-guard";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const denied = await adminGuard();
  if (denied) return denied;

  const { current, next, confirm } = (await req.json().catch(() => ({}))) as { current?: string; next?: string; confirm?: string };
  const fieldErrors: Record<string, string> = {};
  if (!current) fieldErrors.current = "Enter your current password.";
  if (!next || next.length < 10) fieldErrors.next = "Use at least 10 characters.";
  else if (next === current) fieldErrors.next = "Choose a password different from the current one.";
  if (next !== confirm) fieldErrors.confirm = "Passwords don't match.";
  if (Object.keys(fieldErrors).length) return NextResponse.json({ ok: false, error: "Please fix the highlighted fields.", fieldErrors }, { status: 422 });

  await new Promise((r) => setTimeout(r, 300));
  if (!(await verifyPassword(current!))) {
    return NextResponse.json({ ok: false, error: "Current password is incorrect.", fieldErrors: { current: "Incorrect password." } }, { status: 401 });
  }

  try {
    const version = await setPassword(next!);
    // Keep this browser signed in; every other session is now invalid.
    const res = NextResponse.json({ ok: true, message: "Password updated. Other devices have been signed out." });
    res.cookies.set(SESSION_COOKIE, await createSession(version), sessionCookieOptions);
    return res;
  } catch (err) {
    console.error("[admin] password change failed", err);
    return NextResponse.json({ ok: false, error: err instanceof Error ? err.message : "Could not save the new password." }, { status: 500 });
  }
}
