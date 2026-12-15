"use client"

import { useEffect, useState } from "react"
import { useTheme } from "next-themes"
import { Moon, Sun } from "lucide-react"

function useMounted() {
  const [m, setM] = useState(false)
  useEffect(() => setM(true), [])
  return m
}

/** One-click switch between light and dark. Until the visitor clicks, the site follows the device theme. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme()
  const mounted = useMounted()
  const dark = !mounted || resolvedTheme !== "light"
  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      title={dark ? "Light theme" : "Dark theme"}
      className={`relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/40 transition-transform duration-500 hover:rotate-45 ${className}`}
    >
      {dark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
    </button>
  )
}

const OPTIONS = [
  ["system", "Auto"],
  ["light", "Light"],
  ["dark", "Dark"],
] as const

/** Auto / Light / Dark. Auto follows the device setting and changes with it. */
export function ThemeSegment({ tabIndex }: { tabIndex?: number }) {
  const { theme, setTheme } = useTheme()
  const mounted = useMounted()
  const current = mounted ? theme ?? "system" : "system"
  return (
    <div className="theme-seg" role="group" aria-label="Theme">
      {OPTIONS.map(([value, label]) => (
        <button key={value} type="button" tabIndex={tabIndex} aria-pressed={current === value} onClick={() => setTheme(value)}>
          {label}
        </button>
      ))}
    </div>
  )
}
