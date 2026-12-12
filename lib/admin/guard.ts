import { cookies, headers } from "next/headers"
import { NextResponse } from "next/server"
import { SESSION_COOKIE, verifySessionToken } from "./session"

/** The signed-in admin's username, or null. For server components. */
export async function getAdminUser(): Promise<string | null> {
  return verifySessionToken(cookies().get(SESSION_COOKIE)?.value)
}

/** Returns an error response unless the request comes from a signed-in admin on this site, else null. */
export async function requireAdmin(options: { mutating?: boolean } = {}): Promise<NextResponse | null> {
  if (!(await getAdminUser())) return NextResponse.json({ error: "Not signed in" }, { status: 401 })

  if (options.mutating) {
    // CSRF defence on top of the SameSite=Strict cookie: the request must come from this site.
    const h = headers()
    const origin = h.get("origin")
    const host = h.get("x-forwarded-host") ?? h.get("host")
    let originHost = ""
    try {
      originHost = origin ? new URL(origin).host : ""
    } catch {}
    if (!originHost || !host || originHost !== host) {
      return NextResponse.json({ error: "Cross-site request blocked" }, { status: 403 })
    }
  }
  return null
}
