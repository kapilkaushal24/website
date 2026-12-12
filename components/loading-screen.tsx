"use client"

import { useState, useEffect } from "react"

/** Short film-leader countdown (3, 2, 1) shown once on load. Skipped for reduced motion. */
export function LoadingScreen() {
  const [count, setCount] = useState(3)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setIsLoading(false)
      return
    }
    const tick = window.setInterval(() => setCount((c) => Math.max(1, c - 1)), 330)
    const done = window.setTimeout(() => setIsLoading(false), 1000)
    return () => {
      window.clearInterval(tick)
      window.clearTimeout(done)
    }
  }, [])

  if (!isLoading) return null

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#07070a]" role="status" aria-label="Loading portfolio">
      <div className="relative flex h-56 w-56 items-center justify-center overflow-hidden rounded-full border border-white/15">
        <div className="leader-sweep absolute inset-0" aria-hidden="true" />
        <span className="absolute left-1/2 top-0 h-full w-px bg-white/15" aria-hidden="true" />
        <span className="absolute left-0 top-1/2 h-px w-full bg-white/15" aria-hidden="true" />
        <span className="absolute inset-6 rounded-full border border-white/10" aria-hidden="true" />
        <span className="relative text-8xl font-black text-foreground" style={{ fontVariantNumeric: "tabular-nums" }}>
          {count}
        </span>
      </div>
      <div className="hud absolute bottom-10 left-1/2 flex -translate-x-1/2 items-center gap-2 text-muted-foreground">
        <span className="rec-dot" aria-hidden="true" /> Ranveer<span className="text-accent">.vfx</span>
      </div>
    </div>
  )
}
