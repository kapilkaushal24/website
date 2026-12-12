import { NextResponse, type NextRequest } from "next/server"
import { requireAdmin } from "@/lib/admin/guard"
import { isWritable } from "@/lib/content/store"
import { maxUploadMb, saveUpload } from "@/lib/storage/media"

export const dynamic = "force-dynamic"

const ALLOWED: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "image/gif": ".gif",
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov",
}

function slugify(name: string) {
  return (
    name
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "file"
  )
}

export async function POST(request: NextRequest) {
  const denied = await requireAdmin({ mutating: true })
  if (denied) return denied
  if (!(await isWritable())) return NextResponse.json({ error: "Uploads aren't available on this server." }, { status: 409 })

  const form = await request.formData().catch(() => null)
  const file = form?.get("file")
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file received. On the live site files must be under about 5 MB." }, { status: 400 })
  }

  const ext = ALLOWED[file.type]
  if (!ext) return NextResponse.json({ error: "Use JPG, PNG, WebP, AVIF, GIF, MP4, WebM or MOV." }, { status: 415 })
  const isVideo = file.type.startsWith("video/")
  const limit = maxUploadMb(isVideo)
  if (file.size > limit * 1024 * 1024) {
    return NextResponse.json(
      { error: `That file is over ${limit} MB.${isVideo ? " For videos, upload to YouTube or Google Drive and paste the link." : ""}` },
      { status: 413 },
    )
  }

  const filename = `${Date.now()}-${slugify(file.name)}${ext}`
  const url = await saveUpload(filename, await file.arrayBuffer(), file.type)
  return NextResponse.json({ ok: true, url, kind: isVideo ? "video" : "image" })
}
