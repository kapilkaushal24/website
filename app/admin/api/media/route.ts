import { NextResponse, type NextRequest } from "next/server"
import { requireAdmin } from "@/lib/admin/guard"
import { getContent, isWritable } from "@/lib/content/store"
import { deleteUpload, listMedia } from "@/lib/storage/media"

export const dynamic = "force-dynamic"

export async function GET() {
  const denied = await requireAdmin()
  if (denied) return denied
  const content = await getContent()
  return NextResponse.json({ media: await listMedia(JSON.stringify(content)) })
}

export async function DELETE(request: NextRequest) {
  const denied = await requireAdmin({ mutating: true })
  if (denied) return denied
  if (!(await isWritable())) return NextResponse.json({ error: "Read-only server" }, { status: 409 })

  const ok = await deleteUpload(request.nextUrl.searchParams.get("url") ?? "")
  if (!ok) return NextResponse.json({ error: "Only uploaded files can be deleted" }, { status: 400 })
  return NextResponse.json({ ok: true })
}
