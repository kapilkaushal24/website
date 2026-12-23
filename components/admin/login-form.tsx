"use client"

import { useState, type FormEvent } from "react"
import { Loader2, LockKeyhole } from "lucide-react"
import { inputClass } from "./fields"

export function LoginForm({ configured }: { configured: boolean }) {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError("")
    try {
      const res = await fetch("/admin/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || "Sign-in failed")
      const next = new URLSearchParams(window.location.search).get("next")
      window.location.href = next && /^\/admin(\/|$|#)/.test(next) ? next : "/admin"
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed")
      setBusy(false)
    }
  }

  return (
    <main className="admin relative flex min-h-screen items-center justify-center overflow-hidden px-4">
      <div className="admin-glow" aria-hidden="true" />
      <video className="admin-login-leak" src="/fx/light-leak.mp4" autoPlay muted loop playsInline aria-hidden="true" />
      <form onSubmit={submit} className="admin-card admin-enter relative w-full max-w-sm p-8">
        <div className="mb-8 flex items-center gap-2.5 text-sm">
          <span className="rec-dot" aria-hidden="true" />
          <span className="font-semibold tracking-tight">Ranveer<span className="font-serif italic font-normal text-accent">.vfx</span></span>
          <span className="ml-auto rounded-full border border-[var(--a-line-strong)] px-2.5 py-0.5 text-[0.6rem] uppercase tracking-[0.16em] text-muted-foreground">Studio</span>
        </div>
        <h1 className="admin-title mb-1">Welcome <em className="text-accent">back.</em></h1>
        <p className="mb-7 text-sm text-muted-foreground">Sign in to edit your portfolio.</p>

        {configured ? (
          <>
            <label htmlFor="username" className="hud mb-1.5 block text-[0.62rem] text-muted-foreground">
              Username
            </label>
            <input
              id="username"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              autoFocus
              required
              className={inputClass}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              aria-invalid={Boolean(error)}
            />
            <label htmlFor="password" className="hud mb-1.5 mt-4 block text-[0.62rem] text-muted-foreground">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              className={inputClass}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "login-error" : undefined}
            />
            {error && (
              <p id="login-error" role="alert" className="mt-2 text-sm text-red-400">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={busy || !password || !username}
              className="admin-btn admin-btn-solid mt-7 h-12 w-full justify-center"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <LockKeyhole className="h-4 w-4" />} Sign in
            </button>
          </>
        ) : (
          <div className="space-y-3 text-sm leading-6 text-muted-foreground">
            <p className="text-amber-300">The admin login isn&apos;t set up yet.</p>
            <p>
              Add <code className="bg-black/50 px-1.5 py-0.5 text-foreground">ADMIN_USERNAME</code> and{" "}
              <code className="bg-black/50 px-1.5 py-0.5 text-foreground">ADMIN_PASSWORD</code> to{" "}
              <code className="bg-black/50 px-1.5 py-0.5 text-foreground">.env.local</code> (on your computer) or to your Netlify
              site&apos;s environment variables, then restart or redeploy.
            </p>
          </div>
        )}
      </form>
    </main>
  )
}
