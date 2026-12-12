import { promises as fs, constants } from "fs"
import path from "path"
import { STORES, blobStore, invalidateBlobReads } from "@/lib/storage/blobs"
import { contentSchema, type PortfolioContent } from "./types"

const CONTENT_FILE = path.join(process.cwd(), "content", "portfolio.json")
const CONTENT_KEY = "content"
export const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads")

async function readFileContent(): Promise<PortfolioContent> {
  const raw = await fs.readFile(CONTENT_FILE, "utf8")
  return contentSchema.parse(JSON.parse(raw))
}

/**
 * Reads the portfolio content.
 * - On Netlify: from Netlify Blobs; until the first save there, from the bundled content/portfolio.json.
 * - Locally: from content/portfolio.json (read with fs, not imported, so saving doesn't make the dev server reload).
 */
export async function getContent(): Promise<PortfolioContent> {
  const store = blobStore(STORES.content)
  if (store) {
    try {
      const data = await store.get(CONTENT_KEY, { type: "json" })
      if (data) {
        const parsed = contentSchema.safeParse(data)
        if (parsed.success) return parsed.data
        console.error("Stored content is invalid, using content/portfolio.json", parsed.error.issues.slice(0, 3))
      }
    } catch (error) {
      console.error("Could not read content from Netlify Blobs, using content/portfolio.json", error)
    }
  }
  return readFileContent()
}

/** True when edits can be saved: Netlify Blobs is available, or the content file is writable on this machine. */
export async function isWritable(): Promise<boolean> {
  if (blobStore(STORES.content)) return true
  if (process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME) return false
  try {
    await fs.access(path.dirname(CONTENT_FILE), constants.W_OK)
    return true
  } catch {
    return false
  }
}

/** Validates and saves content to Netlify Blobs (on Netlify) or the JSON file (locally, written atomically). */
export async function saveContent(content: unknown): Promise<PortfolioContent> {
  const data = contentSchema.parse(content)
  const store = blobStore(STORES.content)
  if (store) {
    await store.setJSON(CONTENT_KEY, data)
    invalidateBlobReads()
    return data
  }
  const tmp = `${CONTENT_FILE}.${process.pid}.tmp`
  await fs.writeFile(tmp, JSON.stringify(data, null, 2) + "\n", "utf8")
  await fs.rename(tmp, CONTENT_FILE)
  return data
}
