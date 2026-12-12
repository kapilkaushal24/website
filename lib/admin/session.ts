import { getStoredCredentials, safeEqual } from "./credentials"

/**
 * Admin session cookie: "<username>.<expiry-ms>.<HMAC-SHA256>".
 * Signed with ADMIN_SESSION_SECRET plus the stored per-password secret (or ADMIN_PASSWORD before the first
 * password change), so changing the password invalidates every existing session.
 */
export const SESSION_COOKIE = "rv_admin_session"
export const SESSION_TTL_MS = 12 * 60 * 60 * 1000

async function getSigningSecret(): Promise<string | null> {
  const stored = await getStoredCredentials()
  const base = stored?.sessionSecret ?? process.env.ADMIN_PASSWORD
  if (!base) return null
  return `${process.env.ADMIN_SESSION_SECRET ?? ""}:${base}`
}

function toBase64Url(bytes: ArrayBuffer): string {
  return Buffer.from(new Uint8Array(bytes)).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

async function hmac(message: string, secret: string): Promise<string> {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"])
  return toBase64Url(await crypto.subtle.sign("HMAC", key, enc.encode(message)))
}

export async function createSessionToken(username: string): Promise<string> {
  const secret = await getSigningSecret()
  if (!secret) throw new Error("Admin login is not configured")
  const user = Buffer.from(username, "utf8").toString("base64url") // base64url has no dots
  const exp = String(Date.now() + SESSION_TTL_MS)
  return `${user}.${exp}.${await hmac(`admin:${user}:${exp}`, secret)}`
}

/** Returns the signed-in username, or null. */
export async function verifySessionToken(token: string | undefined | null): Promise<string | null> {
  if (!token) return null
  const parts = token.split(".")
  if (parts.length !== 3) return null
  const [user, exp, sig] = parts
  if (!user || !exp || !sig || !/^\d+$/.test(exp) || Number(exp) < Date.now()) return null
  const secret = await getSigningSecret()
  if (!secret) return null
  return safeEqual(sig, await hmac(`admin:${user}:${exp}`, secret)) ? Buffer.from(user, "base64url").toString("utf8") : null
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "strict" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/admin",
  maxAge: SESSION_TTL_MS / 1000,
}
