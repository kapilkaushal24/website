import { NextResponse, type NextRequest } from "next/server"
import { isAdminConfigured, verifyLogin } from "@/lib/admin/credentials"
import { SESSION_COOKIE, createSessionToken, sessionCookieOptions } from "@/lib/admin/session"

export const dynamic = "force-dynamic"

// Brute-force brake: 5 failed tries per IP per 10 minutes (per server instance).
const attempts = new Map<string, { count: number; first: number }>()
const WINDOW_MS = 10 * 60 * 1000
const MAX_FAILS = 5

export async function POST(request: NextRequest) {
  if (!(await isAdminConfigured())) {
    return NextResponse.json({ error: "Admin login isn't set up. Add ADMIN_USERNAME and ADMIN_PASSWORD." }, { status: 503 })
  }

  const ip = request.headers.get("x-nf-client-connection-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.ip || "local"
  const now = Date.now()
  const record = attempts.get(ip)
  if (record && now - record.first < WINDOW_MS && record.count >= MAX_FAILS) {
    return NextResponse.json({ error: "Too many attempts. Try again in 10 minutes." }, { status: 429 })
  }

  const body = await request.json().catch(() => null)
  const username = typeof body?.username === "string" ? body.username.slice(0, 100) : ""
  const password = typeof body?.password === "string" ? body.password.slice(0, 200) : ""

  const user = await verifyLogin(username, password)
  if (!user) {
    const fresh = !record || now - record.first >= WINDOW_MS
    attempts.set(ip, { count: fresh ? 1 : record!.count + 1, first: fresh ? now : record!.first })
    return NextResponse.json({ error: "Wrong username or password" }, { status: 401 })
  }

  attempts.delete(ip)
  const response = NextResponse.json({ ok: true })
  response.cookies.set(SESSION_COOKIE, await createSessionToken(user), sessionCookieOptions)
  return response
}
