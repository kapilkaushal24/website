import { revalidateTag } from "next/cache"
import { getStore, type Store } from "@netlify/blobs"

/**
 * Netlify Blobs stores used when the site runs on Netlify.
 * getStore() throws when there is no Blobs context (local `pnpm dev`), so callers fall back to the file system.
 */
export const STORES = {
  content: "portfolio-content",
  media: "portfolio-media",
  admin: "portfolio-admin",
} as const

/** Next.js caches fetch() results. Blob reads are tagged so every write can invalidate them. */
export const BLOBS_CACHE_TAG = "netlify-blobs"

const taggedFetch: typeof fetch = (input, init) => {
  const method = (init?.method ?? "GET").toUpperCase()
  if (method === "GET" || method === "HEAD") {
    return fetch(input, { ...init, next: { tags: [BLOBS_CACHE_TAG], revalidate: 3600 } })
  }
  return fetch(input, { ...init, cache: "no-store" })
}

export function blobStore(name: (typeof STORES)[keyof typeof STORES]): Store | null {
  if (process.env.PORTFOLIO_STORAGE === "local") return null
  try {
    return getStore({ name, consistency: "strong", fetch: taggedFetch })
  } catch {
    return null
  }
}

export function usingBlobs(): boolean {
  return blobStore(STORES.content) !== null
}

/** Call after every write to Blobs so cached reads (and pages built from them) refresh. */
export function invalidateBlobReads() {
  try {
    revalidateTag(BLOBS_CACHE_TAG)
  } catch {
    // Outside a request (e.g. during build) there is nothing to invalidate.
  }
}
