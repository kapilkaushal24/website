"use client"

import { useEffect, useRef, useState } from "react"
import { Pause, Play, Volume2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { REEL_FX, REEL_LENGTH, REEL_SECTIONS } from "@/lib/content/reel"
import type { Showreel } from "@/lib/content/types"

const FPS = 30
const pad = (n: number) => String(n).padStart(2, "0")
function timecode(sec: number) {
  const f = Math.floor(sec * FPS)
  return `00:${pad(Math.floor(f / FPS / 60))}:${pad(Math.floor(f / FPS) % 60)}:${pad(f % FPS)}`
}
const pct = (s: number) => `${(s / REEL_LENGTH) * 100}%`

/**
 * The hero's program monitor: plays the rendered showreel muted, and a timeline below it whose playhead follows the
 * video. Clicking a clip on V1 jumps the monitor there; "Sound on" opens the full viewer at the same moment.
 */
export function ReelMonitor({ showreel, onOpen, active = true }: { showreel: Showreel; onOpen: (at: number) => void; active?: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const headRef = useRef<HTMLSpanElement>(null)
  const tcRef = useRef<HTMLSpanElement>(null)
  const [section, setSection] = useState(0)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!reduced) v.play().catch(() => {})
    let raf = 0
    const tick = () => {
      const t = v.currentTime
      if (headRef.current) headRef.current.style.left = pct(Math.min(t, REEL_LENGTH))
      if (tcRef.current) tcRef.current.textContent = timecode(t)
      const i = REEL_SECTIONS.findIndex((s) => t >= s.start && t < s.end)
      setSection((prev) => (i >= 0 && i !== prev ? i : prev))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    v.addEventListener("play", onPlay)
    v.addEventListener("pause", onPause)
    return () => {
      cancelAnimationFrame(raf)
      v.removeEventListener("play", onPlay)
      v.removeEventListener("pause", onPause)
    }
  }, [])

  // Hold the muted preview while the full viewer plays, and pick it up again afterwards.
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    const v = videoRef.current
    if (!v) return
    if (!active) v.pause()
    else if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) v.play().catch(() => {})
  }, [active])

  const seek = (s: number) => {
    const v = videoRef.current
    if (!v) return
    v.currentTime = s
    v.play().catch(() => {})
  }
  const toggle = () => {
    const v = videoRef.current
    if (!v) return
    if (v.paused) v.play().catch(() => {})
    else v.pause()
  }
  const current = REEL_SECTIONS[section]

  return (
    <div className="panel relative p-2 shadow-[0_40px_120px_-30px_rgb(255_46_99/35%)]">
      <div className="hud flex items-center justify-between px-2 pb-2 pt-1 text-[0.6rem] text-muted-foreground">
        <span>Program: Showreel_2026_v7</span>
        <span className="hidden sm:inline">1080p · 30 · REC.709 · -14 LUFS</span>
      </div>

      <div className="viewfinder relative aspect-video overflow-hidden bg-black">
        <video
          ref={videoRef}
          src={showreel.src}
          poster={showreel.poster}
          muted
          loop
          playsInline
          preload="metadata"
          aria-label="Showreel preview, muted"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <span className="vf-corner tl" /><span className="vf-corner tr" /><span className="vf-corner bl" /><span className="vf-corner br" />

        <div className="hud absolute left-4 top-4 z-[3] flex items-center gap-2 bg-black/50 px-2 py-1 text-[0.6rem] text-white backdrop-blur">
          <span className="rec-dot" aria-hidden="true" /> SC_{pad(section + 1)} · {current.label}
        </div>
        <div className="hud absolute right-4 top-4 z-[3] bg-black/50 px-2 py-1 text-[0.6rem] text-white/90 backdrop-blur">
          <span ref={tcRef} style={{ fontVariantNumeric: "tabular-nums" }}>00:00:00:00</span>
        </div>
        <div className="absolute bottom-4 left-4 right-4 z-[3] flex items-end justify-between gap-3">
          <button
            type="button"
            onClick={toggle}
            className="flex h-9 w-9 cursor-pointer items-center justify-center bg-black/60 text-white backdrop-blur transition-colors hover:text-accent"
            aria-label={playing ? "Pause preview" : "Play preview"}
          >
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
          </button>
          <button
            type="button"
            onClick={() => onOpen(videoRef.current?.currentTime ?? 0)}
            className="hud inline-flex h-9 cursor-pointer items-center gap-2 bg-accent px-3 text-[0.62rem] text-accent-foreground transition-transform hover:-translate-y-0.5"
          >
            <Volume2 className="h-4 w-4" aria-hidden="true" /> Sound on
          </button>
        </div>
      </div>

      {/* Timeline, synced to the video */}
      <div className="mt-2 border border-white/5 bg-[#09090d] p-2">
        <div className="timeline-ruler hud mb-1 flex h-5 justify-between pl-9 text-[0.5rem] text-muted-foreground/70" aria-hidden="true">
          <span>00:00</span><span>00:08</span><span>00:16</span><span>00:24</span><span>00:32</span>
        </div>
        <div className="relative">
          <div className="flex h-7 items-stretch gap-1" aria-hidden="true">
            <span className="hud flex w-8 shrink-0 items-center justify-center bg-white/5 text-[0.55rem] text-muted-foreground">V2</span>
            <div className="relative flex-1 border-b border-white/5">
              {REEL_FX.map((c) => (
                <span key={c.label} className="clip clip-fx" style={{ left: pct(c.start), width: `calc(${pct(c.end - c.start)} - 2px)` }}>{c.label}</span>
              ))}
            </div>
          </div>
          <div className="flex h-7 items-stretch gap-1">
            <span className="hud flex w-8 shrink-0 items-center justify-center bg-white/5 text-[0.55rem] text-muted-foreground" aria-hidden="true">V1</span>
            <div className="relative flex-1 border-b border-white/5" role="group" aria-label="Jump to a part of the showreel">
              {REEL_SECTIONS.map((c, i) => (
                <button
                  key={c.label}
                  type="button"
                  onClick={() => seek(c.start)}
                  title={`${c.label} · ${timecode(c.start).slice(3, 8)}`}
                  aria-label={`Jump to ${c.label.toLowerCase()} at ${Math.floor(c.start)} seconds`}
                  className={cn("clip clip-v cursor-pointer text-left transition-[filter] hover:brightness-125", i === section && "outline outline-1 outline-white")}
                  style={{ left: pct(c.start), width: `calc(${pct(c.end - c.start)} - 2px)` }}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex h-7 items-stretch gap-1" aria-hidden="true">
            <span className="hud flex w-8 shrink-0 items-center justify-center bg-white/5 text-[0.55rem] text-muted-foreground">A1</span>
            <div className="relative flex-1 border-b border-white/5">
              <span className="clip clip-a" style={{ left: 0, width: "100%" }}>SCORE · 120 BPM</span>
            </div>
          </div>
          <div className="pointer-events-none absolute inset-y-0 left-9 right-0" aria-hidden="true">
            <span ref={headRef} className="playhead playhead-live" />
          </div>
        </div>
      </div>
    </div>
  )
}
