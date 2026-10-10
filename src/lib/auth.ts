// Stateless admin session: a signed, expiring token in an httpOnly cookie.
// Uses Web Crypto so it runs in both the Edge middleware and Node route handlers.
// Token format: `<expiry>.<passwordVersion>.<signature>`.

export const SESSION_COOKIE = "ar_admin";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

const enc = new TextEncoder();

function secret() {
  const s = process.env.ADMIN_SECRET || process.env.ADMIN_PASSWORD;
  if (!s) throw new Error("ADMIN_PASSWORD is not set");
  return s;
}

function b64url(buf: ArrayBuffer) {
  let bin = "";
  new Uint8Array(buf).forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function hmac(data: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}

/** Constant-time string comparison. */
function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Sessions can be signed (needs ADMIN_SECRET or ADMIN_PASSWORD in the environment). */
export function adminConfigured() {
  return Boolean(process.env.ADMIN_SECRET || process.env.ADMIN_PASSWORD);
}

/** Compares against ADMIN_PASSWORD (used when no dashboard-set password exists). */
export async function checkPassword(input: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  // Compare HMACs so timing doesn't leak the password length or prefix.
  return safeEqual(await hmac(`pw:${input}`), await hmac(`pw:${expected}`));
}

export async function createSession(pv: string) {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  return `${exp}.${pv}.${await hmac(`session:${exp}:${pv}`)}`;
}

/** Signature + expiry check (Edge-safe). Returns the password version the session was issued for. */
export async function verifySession(token: string | undefined | null): Promise<{ pv: string } | null> {
  if (!token || !adminConfigured()) return null;
  const [expStr, pv, sig] = token.split(".");
  const exp = Number(expStr);
  if (!exp || !pv || !sig || exp < Date.now() / 1000) return null;
  return safeEqual(sig, await hmac(`session:${exp}:${pv}`)) ? { pv } : null;
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_TTL_SECONDS,
};
