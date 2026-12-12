import { redirect } from "next/navigation"
import { AdminApp } from "@/components/admin/admin-app"
import { getAdminUser } from "@/lib/admin/guard"
import { getContent, isWritable } from "@/lib/content/store"
import { usingBlobs } from "@/lib/storage/blobs"

export const dynamic = "force-dynamic"

export default async function AdminPage() {
  const user = await getAdminUser()
  if (!user) redirect("/admin/login")
  const [content, writable] = await Promise.all([getContent(), isWritable()])
  return <AdminApp initialContent={content} writable={writable} username={user} storage={usingBlobs() ? "netlify" : "local"} />
}
