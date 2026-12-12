"use client"

import { useState, type FormEvent } from "react"
import { Check, Loader2 } from "lucide-react"
import { TextField } from "./fields"

export function AccountSettings({ username, onUsernameChange }: { username: string; onUsernameChange: (u: string) => void }) {
  const [newUsername, setNewUsername] = useState(username)
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [done, setDone] = useState(false)

  const mismatch = confirm.length > 0 && confirm !== newPassword

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError("")
    setDone(false)
    if (newPassword !== confirm) return setError("The new passwords don't match.")
    setBusy(true)
    try {
      const res = await fetch("/admin/api/account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword, newUsername }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || "Could not change the password")
      onUsernameChange(data.username)
      setCurrentPassword("")
      setNewPassword("")
      setConfirm("")
      setDone(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not change the password")
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-2xl font-black uppercase tracking-tight text-foreground">Account</h2>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
          Change your admin username or password. Other devices that are signed in will be signed out.
        </p>
      </div>
      <form onSubmit={submit} className="panel max-w-lg space-y-4 p-5" noValidate>
        <TextField label="Username" value={newUsername} onChange={setNewUsername} hint="Letters, numbers, dots, dashes, underscores or @." />
        <PasswordField label="Current password" value={currentPassword} onChange={setCurrentPassword} autoComplete="current-password" />
        <PasswordField
          label="New password"
          value={newPassword}
          onChange={setNewPassword}
          autoComplete="new-password"
          hint="At least 10 characters, with letters and numbers or symbols."
        />
        <PasswordField
          label="Confirm new password"
          value={confirm}
          onChange={setConfirm}
          autoComplete="new-password"
          error={mismatch ? "Doesn't match the new password." : undefined}
        />
        {error && (
          <p role="alert" className="text-sm text-red-400">
            {error}
          </p>
        )}
        {done && (
          <p role="status" className="flex items-center gap-2 text-sm text-emerald-400">
            <Check className="h-4 w-4" aria-hidden="true" /> Saved. Use the new password next time you sign in.
          </p>
        )}
        <button
          type="submit"
          disabled={busy || !currentPassword || !newPassword || mismatch}
          className="hud inline-flex h-11 cursor-pointer items-center gap-2 bg-accent px-5 text-[0.62rem] font-bold text-accent-foreground disabled:cursor-not-allowed disabled:opacity-40"
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />} Change password
        </button>
      </form>
    </section>
  )
}

function PasswordField({
  label,
  value,
  onChange,
  autoComplete,
  hint,
  error,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  autoComplete: string
  hint?: string
  error?: string
}) {
  const id = `pw-${label.replace(/\W+/g, "-").toLowerCase()}`
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="hud block text-[0.62rem] text-muted-foreground">
        {label}
      </label>
      <input
        id={id}
        type="password"
        autoComplete={autoComplete}
        className="w-full border border-white/10 bg-[#07070a] px-3 py-2.5 text-sm text-foreground focus:border-accent focus:outline-none"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? `${id}-help` : undefined}
      />
      {(error || hint) && (
        <p id={`${id}-help`} className={error ? "text-xs text-red-400" : "text-xs text-muted-foreground/80"}>
          {error || hint}
        </p>
      )}
    </div>
  )
}
