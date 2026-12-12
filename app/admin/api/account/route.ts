import { NextResponse, type NextRequest } from "next/server"
import { getAdminUser, requireAdmin } from "@/lib/admin/guard"
import { setCredentials, validateNewPassword, verifyLogin } from "@/lib/admin/credentials"
import { SESSION_COOKIE, createSessionToken, sessionCookieOptions } from "@/lib/admin/session"

export const dynamic = "force-dynamic"

/** Change the admin username and/or password. Signs out every other session. */
export async function POST(request: NextRequest) {
  const denied = await requireAdmin({ mutating: true })
  if (denied) return denied
  const currentUser = (await getAdminUser())!

  const body = await request.json().catch(() => null)
  const currentPassword = typeof body?.currentPassword === "string" ? body.currentPassword : ""
  const newPassword = typeof body?.newPassword === "string" ? body.newPassword : ""
  const newUsername = (typeof body?.newUsername === "string" ? body.newUsername : "").trim() || currentUser

  if (!(await verifyLogin(currentUser, currentPassword))) {
    return NextResponse.json({ error: "Your current password is wrong." }, { status: 400 })
  }
  if (!/^[a-zA-Z0-9._@-]{3,64}$/.test(newUsername)) {
    return NextResponse.json({ error: "Username: 3–64 letters, numbers, dots, dashes, underscores or @." }, { status: 400 })
  }
  const problem = validateNewPassword(newPassword, newUsername)
  if (problem) return NextResponse.json({ error: problem }, { status: 400 })
  if (newPassword === currentPassword) return NextResponse.json({ error: "Pick a password you haven't used here." }, { status: 400 })

  try {
    await setCredentials(newUsername, newPassword)
  } catch (error) {
    console.error("Could not save admin credentials", error)
    return NextResponse.json({ error: "Could not save the new password." }, { status: 500 })
  }

  const response = NextResponse.json({ ok: true, username: newUsername })
  response.cookies.set(SESSION_COOKIE, await createSessionToken(newUsername), sessionCookieOptions)
  return response
}
