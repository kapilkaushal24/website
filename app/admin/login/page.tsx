import { redirect } from "next/navigation"
import { LoginForm } from "@/components/admin/login-form"
import { isAdminConfigured } from "@/lib/admin/credentials"
import { getAdminUser } from "@/lib/admin/guard"

export const dynamic = "force-dynamic"

export default async function AdminLoginPage() {
  if (await getAdminUser()) redirect("/admin")
  return <LoginForm configured={await isAdminConfigured()} />
}
