import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";

/** Guards the dashboard and the admin API behind the signed session cookie. */
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/dashboard/login" || pathname === "/api/admin/login") return NextResponse.next();

  const ok = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
  if (ok) return NextResponse.next();

  if (pathname.startsWith("/api/")) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  const url = req.nextUrl.clone();
  url.pathname = "/dashboard/login";
  url.search = pathname === "/dashboard" ? "" : `?next=${encodeURIComponent(pathname)}`;
  return NextResponse.redirect(url);
}

// Node runtime: reads ADMIN_SECRET/ADMIN_PASSWORD from the same environment as the login route,
// so a session signed there always verifies here (the Edge runtime could see different env values).
export const config = { runtime: "nodejs", matcher: ["/dashboard/:path*", "/api/admin/:path*"] };
