import { NextResponse } from "next/server"
import { STORES, blobStore } from "@/lib/storage/blobs"
import { MEDIA_EXT } from "@/lib/storage/media"

export const dynamic = "force-dynamic"

/** Serves files uploaded through the admin on Netlify (stored in Netlify Blobs). */
export async function GET(_request: Request, { params }: { params: { name: string } }) {
  const name = decodeURIComponent(params.name)
  if (!MEDIA_EXT.test(name) || name.includes("/") || name.includes("\\")) {
    return new NextResponse("Not found", { status: 404 })
  }
  const store = blobStore(STORES.media)
  const result = store ? await store.getWithMetadata(name, { type: "arrayBuffer" }) : null
  if (!result) return new NextResponse("Not found", { status: 404 })

  const contentType = typeof result.metadata?.contentType === "string" ? result.metadata.contentType : "application/octet-stream"
  return new NextResponse(result.data, {
    headers: {
      "Content-Type": contentType,
      // File names include an upload timestamp, so a file never changes once stored.
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  })
}
