import { NextResponse } from "next/server"
import { SESSION_COOKIE } from "@/lib/admin/session"

export async function POST() {
  const response = NextResponse.json({ ok: true })
  response.cookies.set(SESSION_COOKIE, "", { path: "/admin", maxAge: 0, httpOnly: true, sameSite: "strict" })
  return response
}
