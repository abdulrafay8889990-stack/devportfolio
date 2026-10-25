import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth";

/**
 * Optimistic gate only: bounces visitors without a session cookie straight to the login page.
 * The real check (signature, expiry, password version) runs server-side in every dashboard page
 * (requireAdmin) and admin API route (adminGuard). Verifying here too made the dashboard depend on
 * the middleware function seeing the same secrets as the login route, which isn't guaranteed on
 * Vercel — a mismatch silently sent every successful login back to /dashboard/login.
 */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/dashboard/login" || pathname === "/api/admin/login") return NextResponse.next();
  if (req.cookies.has(SESSION_COOKIE)) return NextResponse.next();

  if (pathname.startsWith("/api/")) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  const url = req.nextUrl.clone();
  url.pathname = "/dashboard/login";
  url.search = pathname === "/dashboard" ? "" : `?next=${encodeURIComponent(pathname)}`;
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/dashboard/:path*", "/api/admin/:path*"] };
