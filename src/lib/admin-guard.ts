import "server-only";
import { NextResponse } from "next/server";
import { hasFreshSession } from "./credentials";

/** Returns a 401 response unless the request carries a current admin session. */
export async function adminGuard() {
  return (await hasFreshSession()) ? null : NextResponse.json({ ok: false, error: "Session expired — please sign in again." }, { status: 401 });
}
