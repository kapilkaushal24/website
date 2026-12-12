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
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#07070a] px-4">
      <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="glow-pink pointer-events-none absolute -left-40 top-0 h-[36rem] w-[36rem]" aria-hidden="true" />
      <form onSubmit={submit} className="panel viewfinder relative w-full max-w-sm p-8">
        <span className="vf-corner tl" /><span className="vf-corner tr" /><span className="vf-corner bl" /><span className="vf-corner br" />
        <div className="hud mb-6 flex items-center gap-2 text-muted-foreground">
          <span className="rec-dot" aria-hidden="true" />
          <span>Ranveer<span className="text-accent">.vfx</span> · Admin</span>
        </div>
        <h1 className="mb-6 text-3xl font-black uppercase tracking-tight text-foreground">Sign in</h1>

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
              className="hud mt-6 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 bg-accent font-bold text-accent-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <LockKeyhole className="h-4 w-4" />} Enter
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
