import { promises as fs } from "fs"
import path from "path"
import { STORES, blobStore, invalidateBlobReads } from "./blobs"
import { UPLOAD_DIR } from "@/lib/content/store"

export type MediaItem = { url: string; name: string; size: number; modified: number; kind: "image" | "video"; source: "upload" | "site" }

export const MEDIA_EXT = /\.(jpe?g|png|webp|avif|gif|svg|mp4|webm|mov)$/i
const VIDEO_EXT = /\.(mp4|webm|mov)$/i
const PUBLIC_DIR = path.join(process.cwd(), "public")

/** URL prefix for files stored in Netlify Blobs (served by app/media/[name]/route.ts). */
export const BLOB_MEDIA_PREFIX = "/media/"

export function kindOf(name: string): "image" | "video" {
  return VIDEO_EXT.test(name) ? "video" : "image"
}

/** Upload size limits. Netlify functions accept request bodies up to about 6 MB. */
export function maxUploadMb(isVideo: boolean): number {
  if (blobStore(STORES.media)) return 5.5
  return isVideo ? 500 : 15
}

export async function saveUpload(filename: string, data: ArrayBuffer, contentType: string): Promise<string> {
  const store = blobStore(STORES.media)
  if (store) {
    await store.set(filename, data, { metadata: { contentType, size: data.byteLength, uploaded: Date.now() } })
    invalidateBlobReads()
    return `${BLOB_MEDIA_PREFIX}${filename}`
  }
  await fs.mkdir(UPLOAD_DIR, { recursive: true })
  await fs.writeFile(path.join(UPLOAD_DIR, filename), Buffer.from(data))
  return `/uploads/${filename}`
}

async function listDir(dir: string, urlPrefix: string, source: MediaItem["source"]): Promise<MediaItem[]> {
  try {
    const names = (await fs.readdir(dir)).filter((n) => MEDIA_EXT.test(n) && !n.startsWith("placeholder"))
    return Promise.all(
      names.map(async (name) => {
        const stat = await fs.stat(path.join(dir, name))
        return { url: `${urlPrefix}${name}`, name, size: stat.size, modified: stat.mtimeMs, kind: kindOf(name), source }
      }),
    )
  } catch {
    return []
  }
}

/** Lists uploads plus the site's own images. On Netlify the public folder isn't readable, so site images come from the content. */
export async function listMedia(contentJson: string): Promise<MediaItem[]> {
  const store = blobStore(STORES.media)
  let uploads: MediaItem[]
  let site: MediaItem[]

  if (store) {
    const { blobs } = await store.list()
    uploads = await Promise.all(
      blobs.map(async ({ key }) => {
        const meta = (await store.getMetadata(key))?.metadata ?? {}
        return {
          url: `${BLOB_MEDIA_PREFIX}${key}`,
          name: key,
          size: Number(meta.size) || 0,
          modified: Number(meta.uploaded) || 0,
          kind: kindOf(key),
          source: "upload" as const,
        }
      }),
    )
    const referenced = new Set(Array.from(contentJson.matchAll(/"(\/[^"/]+\.(?:jpe?g|png|webp|avif|gif|svg|mp4|webm|mov))"/gi), (m) => m[1]))
    site = Array.from(referenced).map((url) => ({ url, name: url.slice(1), size: 0, modified: 0, kind: kindOf(url), source: "site" as const }))
  } else {
    uploads = await listDir(UPLOAD_DIR, "/uploads/", "upload")
    site = await listDir(PUBLIC_DIR, "/", "site")
  }

  uploads.sort((a, b) => b.modified - a.modified)
  return [...uploads, ...site]
}

/** Deletes one uploaded file. Only names (no paths) of uploaded media are accepted. */
export async function deleteUpload(url: string): Promise<boolean> {
  const prefix = url.startsWith(BLOB_MEDIA_PREFIX) ? BLOB_MEDIA_PREFIX : url.startsWith("/uploads/") ? "/uploads/" : null
  const name = prefix ? url.slice(prefix.length) : ""
  if (!name || name !== path.basename(name) || !MEDIA_EXT.test(name)) return false

  const store = blobStore(STORES.media)
  if (store && prefix === BLOB_MEDIA_PREFIX) {
    await store.delete(name)
    invalidateBlobReads()
  }
  else if (!store && prefix === "/uploads/") await fs.rm(path.join(UPLOAD_DIR, name), { force: true })
  else return false
  return true
}
