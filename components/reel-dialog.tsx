"use client"

import { useEffect, useRef } from "react"
import { X } from "lucide-react"

/** Full-screen viewer for the showreel, with sound and native controls. */
export function ReelDialog({ src, poster, startAt = 0, onClose }: { src: string; poster: string; startAt?: number; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const closeCb = useRef(onClose)
  closeCb.current = onClose
  const start = useRef(startAt)

  useEffect(() => {
    const trigger = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCb.current()
    }
    window.addEventListener("keydown", onKey)
    const v = videoRef.current
    if (v) {
      v.currentTime = start.current
      v.play().catch(() => {})
    }
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", onKey)
      trigger?.focus()
    }
  }, [])

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-3 backdrop-blur-md sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reel-dialog-title"
        className="panel w-full max-w-6xl shadow-[0_40px_140px_-20px_rgb(255_46_99/35%)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3">
          <h2 id="reel-dialog-title" className="hud flex items-center gap-2 text-[0.62rem] text-muted-foreground">
            <span className="rec-dot" aria-hidden="true" /> Showreel 2026 · 0:32 · sound on
          </h2>
          <button
            ref={closeRef}
            onClick={onClose}
            className="flex h-10 w-10 cursor-pointer items-center justify-center border border-white/15 text-foreground transition-colors hover:border-accent hover:text-accent"
            aria-label="Close showreel"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <video ref={videoRef} src={src} poster={poster} controls playsInline className="aspect-video w-full bg-black" />
      </div>
    </div>
  )
}
