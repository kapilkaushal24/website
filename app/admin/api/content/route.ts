import { revalidatePath } from "next/cache"
import { NextResponse, type NextRequest } from "next/server"
import { ZodError } from "zod"
import { requireAdmin } from "@/lib/admin/guard"
import { getContent, isWritable, saveContent } from "@/lib/content/store"

export const dynamic = "force-dynamic"

export async function GET() {
  const denied = await requireAdmin()
  if (denied) return denied
  return NextResponse.json({ content: await getContent(), writable: await isWritable() })
}

export async function PUT(request: NextRequest) {
  const denied = await requireAdmin({ mutating: true })
  if (denied) return denied
  if (!(await isWritable())) {
    return NextResponse.json(
      { error: "This server can't save content." },
      { status: 409 },
    )
  }

  try {
    const body = await request.json()
    const saved = await saveContent(body?.content)
    revalidatePath("/") // rebuild the public page with the new content
    return NextResponse.json({ ok: true, content: saved })
  } catch (error) {
    if (error instanceof ZodError) {
      const issue = error.issues[0]
      return NextResponse.json({ error: `Check ${issue.path.join(" › ")}: ${issue.message}` }, { status: 400 })
    }
    console.error("Failed to save content", error)
    return NextResponse.json({ error: "Could not save. Check the server log." }, { status: 500 })
  }
}
