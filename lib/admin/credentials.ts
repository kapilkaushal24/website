import { promises as fs } from "fs"
import path from "path"
import { STORES, blobStore, invalidateBlobReads } from "@/lib/storage/blobs"

/**
 * Admin credentials.
 * - First sign-in uses ADMIN_USERNAME / ADMIN_PASSWORD from the environment.
 * - "Change password" stores a salted PBKDF2 hash (Netlify Blobs on Netlify, .admin/credentials.json locally),
 *   which then replaces the environment values. Set ADMIN_RESET_CREDENTIALS=true to ignore the stored login.
 */
export type StoredCredentials = {
  username: string
  salt: string
  hash: string
  iterations: number
  /** Random per-password secret mixed into session signatures, so changing the password signs everyone out. */
  sessionSecret: string
  updatedAt: number
}

const KEY = "credentials"
const LOCAL_FILE = path.join(process.cwd(), ".admin", "credentials.json")
const ITERATIONS = 210_000

const enc = new TextEncoder()

export function toBase64(bytes: ArrayBuffer | Uint8Array): string {
  return Buffer.from(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)).toString("base64")
}

export function randomBase64(size = 32): string {
  return toBase64(crypto.getRandomValues(new Uint8Array(size)))
}

async function pbkdf2(password: string, saltB64: string, iterations: number): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"])
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: Buffer.from(saltB64, "base64"), iterations },
    key,
    256,
  )
  return toBase64(bits)
}

export function safeEqual(a: string, b: string): boolean {
  const x = enc.encode(a)
  const y = enc.encode(b)
  let diff = x.length ^ y.length
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0)
  return diff === 0
}

export async function getStoredCredentials(): Promise<StoredCredentials | null> {
  if (process.env.ADMIN_RESET_CREDENTIALS === "true") return null
  const store = blobStore(STORES.admin)
  try {
    if (store) return ((await store.get(KEY, { type: "json" })) as StoredCredentials | null) ?? null
    return JSON.parse(await fs.readFile(LOCAL_FILE, "utf8")) as StoredCredentials
  } catch {
    return null
  }
}

async function saveStoredCredentials(record: StoredCredentials) {
  const store = blobStore(STORES.admin)
  if (store) {
    await store.setJSON(KEY, record)
    invalidateBlobReads()
    return
  }
  await fs.mkdir(path.dirname(LOCAL_FILE), { recursive: true })
  await fs.writeFile(LOCAL_FILE, JSON.stringify(record, null, 2), { encoding: "utf8", mode: 0o600 })
}

export async function isAdminConfigured(): Promise<boolean> {
  return Boolean((await getStoredCredentials()) || (process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD))
}

/** Returns the canonical username when the username and password are correct, else null. */
export async function verifyLogin(username: string, password: string): Promise<string | null> {
  const stored = await getStoredCredentials()
  if (stored) {
    const hash = await pbkdf2(password, stored.salt, stored.iterations)
    const ok = Number(safeEqual(username.trim().toLowerCase(), stored.username.toLowerCase())) & Number(safeEqual(hash, stored.hash))
    return ok ? stored.username : null
  }
  const envUser = process.env.ADMIN_USERNAME
  const envPass = process.env.ADMIN_PASSWORD
  if (!envUser || !envPass) return null
  const ok = Number(safeEqual(username.trim().toLowerCase(), envUser.toLowerCase())) & Number(safeEqual(password, envPass))
  return ok ? envUser : null
}

export function validateNewPassword(password: string, username: string): string | null {
  if (password.length < 10) return "Use at least 10 characters."
  if (password.length > 200) return "That password is too long."
  if (!/[a-zA-Z]/.test(password) || !/[^a-zA-Z]/.test(password)) return "Mix letters with numbers or symbols."
  if (password.toLowerCase().includes(username.toLowerCase())) return "Don't include your username in the password."
  return null
}

export async function setCredentials(username: string, password: string): Promise<StoredCredentials> {
  const salt = randomBase64(16)
  const record: StoredCredentials = {
    username,
    salt,
    hash: await pbkdf2(password, salt, ITERATIONS),
    iterations: ITERATIONS,
    sessionSecret: randomBase64(32),
    updatedAt: Date.now(),
  }
  await saveStoredCredentials(record)
  return record
}
