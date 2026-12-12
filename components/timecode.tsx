"use client"

import { useEffect, useState } from "react"

const FPS = 24

function format(totalFrames: number) {
  const frames = totalFrames % FPS
  const totalSeconds = Math.floor(totalFrames / FPS)
  const s = totalSeconds % 60
  const m = Math.floor(totalSeconds / 60) % 60
  const h = Math.floor(totalSeconds / 3600)
  return [h, m, s, frames].map((n) => String(n).padStart(2, "0")).join(":")
}

/** A running SMPTE-style timecode (HH:MM:SS:FF at 24fps). Static when reduced motion is requested. */
export function Timecode({ className }: { className?: string }) {
  const [frames, setFrames] = useState(0)

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const start = performance.now()
    const id = window.setInterval(() => {
      setFrames(Math.floor(((performance.now() - start) / 1000) * FPS))
    }, 1000 / FPS)
    return () => window.clearInterval(id)
  }, [])

  return <span className={className} style={{ fontVariantNumeric: "tabular-nums" }}>{format(frames)}</span>
}
