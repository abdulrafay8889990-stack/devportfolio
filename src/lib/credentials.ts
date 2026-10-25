import "server-only";
import { randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { checkPassword, SESSION_COOKIE, verifySession } from "./auth";
import { readFile, writeFile } from "./storage";

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, keylen: number) => Promise<Buffer>;

/**
 * Dashboard password set from the Settings page. Stored as a salted scrypt hash; when present it
 * takes priority over ADMIN_PASSWORD. Delete the file to fall back to ADMIN_PASSWORD again.
 */
export const CREDENTIALS_FILE = ".admin/credentials.json";

type Credentials = { algo: "scrypt"; salt: string; hash: string; version: string; updatedAt: string };

export async function readCredentials(): Promise<Credentials | null> {
  try {
    const parsed = JSON.parse((await readFile(CREDENTIALS_FILE)).toString("utf8")) as Credentials;
    return parsed.algo === "scrypt" && parsed.salt && parsed.hash && parsed.version ? parsed : null;
  } catch {
    return null;
  }
}

/** Identifies the current password; embedded in sessions so a change signs out other devices. */
export async function passwordVersion() {
  return (await readCredentials())?.version ?? "env";
}

export async function verifyPassword(input: string) {
  const creds = await readCredentials();
  if (!creds) return checkPassword(input);
  const expected = Buffer.from(creds.hash, "base64");
  const actual = await scrypt(input, Buffer.from(creds.salt, "base64"), expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export async function setPassword(next: string) {
  const salt = randomBytes(16);
  const hash = await scrypt(next, salt, 64);
  const creds: Credentials = {
    algo: "scrypt",
    salt: salt.toString("base64"),
    hash: hash.toString("base64"),
    version: randomBytes(6).toString("hex"),
    updatedAt: new Date().toISOString(),
  };
  await writeFile(CREDENTIALS_FILE, JSON.stringify(creds, null, 2) + "\n", "chore: update dashboard password");
  return creds.version;
}

/** Full session check (signature, expiry and password version). Use in Node routes and pages. */
export async function hasFreshSession() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = await verifySession(token);
  return Boolean(session && session.pv === (await passwordVersion()));
}

/**
 * Page guard for the dashboard. Call it in every panel page (not only the layout): layouts are
 * skipped on client-side navigations, so a layout-only check doesn't protect a page's RSC payload.
 */
export async function requireAdmin() {
  if (await hasFreshSession()) return;
  // A cookie that's present but rejected means the session expired or was revoked — say so on the login page.
  const stale = (await cookies()).has(SESSION_COOKIE);
  redirect(stale ? "/dashboard/login?expired=1" : "/dashboard/login");
}
