"use client"

import { useEffect, useRef } from "react"

/** Section tops where a light leak burns through as they cross the middle of the screen, like a film splice. */
const CUTS = ["intro", "lab", "testimonials", "contact"]

/**
 * A light-leak loop (rendered in code with Lemo-Opuscar, reel-src/leak) composited over the page at each cut.
 * Plays only while it is visible; skipped for reduced motion and on touch screens to save battery.
 */
export function LightLeak() {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !window.matchMedia("(hover: hover)").matches) return
    let raf = 0
    let last = -1
    const update = () => {
      raf = 0
      const vh = window.innerHeight
      let o = 0
      for (const id of CUTS) {
        const el = document.getElementById(id)
        if (!el) continue
        const d = (el.getBoundingClientRect().top - vh * 0.5) / vh
        const b = Math.max(0, 1 - Math.abs(d) / 0.42)
        o = Math.max(o, b * b * 0.9)
      }
      o = Math.round(o * 100) / 100
      if (o !== last) {
        last = o
        v.style.opacity = String(o)
        if (o > 0.01 && v.paused) v.play().catch(() => {})
        else if (o <= 0.01 && !v.paused) v.pause()
      }
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(update) }
    window.addEventListener("scroll", on, { passive: true })
    update()
    return () => { window.removeEventListener("scroll", on); cancelAnimationFrame(raf) }
  }, [])

  return <video ref={ref} className="leak" src="/fx/light-leak.mp4" muted loop playsInline preload="auto" aria-hidden="true" />
}
