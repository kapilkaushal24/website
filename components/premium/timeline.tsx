"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { cn } from "@/lib/utils"
import { smoothScrollTo } from "@/lib/smooth-scroll"

/** The page as an edit: every section is a clip on V1, the viewport is the playhead. */
const CLIPS = [
  { id: "hero", label: "Aperture" },
  { id: "intro", label: "The cut" },
  { id: "portfolio", label: "Work" },
  { id: "lab", label: "Lab" },
  { id: "services", label: "Services" },
  { id: "about", label: "About" },
  { id: "testimonials", label: "Notes" },
  { id: "contact", label: "Contact" },
]
const RUNTIME = 150 // seconds the whole page "plays" for, for the timecode
const FPS = 24

type Box = { id: string; label: string; x: number; w: number }

function tc(sec: number) {
  const f = Math.floor((sec % 1) * FPS)
  const s = Math.floor(sec) % 60
  const m = Math.floor(sec / 60) % 60
  const p = (n: number) => String(n).padStart(2, "0")
  return `00:${p(m)}:${p(s)}:${p(f)}`
}

// a fixed pseudo-waveform for the A1 track (seeded, so server and client agree)
function wave(n: number) {
  let a = 7
  const r = () => ((a = (a * 16807) % 2147483647) / 2147483647)
  return Array.from({ length: n }, (_, i) => 0.18 + 0.82 * Math.abs(Math.sin(i * 0.33) * 0.5 + (r() - 0.5) * 0.9))
}

export function Timeline() {
  const [boxes, setBoxes] = useState<Box[]>([])
  const [active, setActive] = useState("hero")
  const [shown, setShown] = useState(false)
  const bar = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const head = useRef<HTMLDivElement>(null)
  const code = useRef<HTMLSpanElement>(null)
  const dragging = useRef(false)
  const bars = useMemo(() => wave(120), [])

  // measure the sections as clips (again whenever the page height changes)
  useEffect(() => {
    const measure = () => {
      const H = document.documentElement.scrollHeight
      const out: Box[] = []
      for (const c of CLIPS) {
        const el = document.getElementById(c.id)
        if (!el) continue
        const r = el.getBoundingClientRect()
        out.push({ ...c, x: (r.top + window.scrollY) / H, w: r.height / H })
      }
      setBoxes(out)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(document.body)
    return () => ro.disconnect()
  }, [])

  // playhead + timecode follow the scroll
  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const H = document.documentElement.scrollHeight, vh = window.innerHeight, y = window.scrollY
      const p = Math.min(1, (y + vh / 2) / H)
      if (head.current) head.current.style.transform = `translate3d(${p * (track.current?.clientWidth ?? 0)}px,0,0)`
      if (code.current) code.current.textContent = tc((y / Math.max(1, H - vh)) * RUNTIME)
      const hero = document.getElementById("hero")
      const heroEnd = hero ? hero.offsetTop + hero.offsetHeight - vh * 0.6 : 0
      const foot = document.querySelector("footer")
      const footTop = foot ? foot.getBoundingClientRect().top + y - vh * 0.85 : Infinity
      setShown(y > heroEnd && y < footTop)
      let cur = "hero"
      for (const b of boxes) if (b.x * H <= y + vh / 2) cur = b.id
      setActive(cur)
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener("scroll", on, { passive: true })
    window.addEventListener("resize", on)
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf) }
  }, [boxes])

  // click or drag on the track scrubs the page, like scrubbing a sequence
  const seek = (clientX: number, smooth: boolean) => {
    const t = track.current
    if (!t) return
    const r = t.getBoundingClientRect()
    const f = Math.min(1, Math.max(0, (clientX - r.left) / r.width))
    const H = document.documentElement.scrollHeight
    const y = f * H - window.innerHeight / 2
    if (smooth) smoothScrollTo(y)
    else window.scrollTo(0, y)
  }

  return (
    <div
      ref={bar}
      className={cn(
        "timeline fixed bottom-4 left-1/2 z-30 hidden w-[min(100%-3rem,60rem)] -translate-x-1/2 items-stretch gap-4 rounded-2xl border border-[var(--line)] bg-[color-mix(in_srgb,var(--panel)_82%,transparent)] px-4 py-2.5 shadow-[0_20px_60px_-20px_rgb(0_0_0/0.6)] backdrop-blur-xl transition-[opacity,transform] duration-700 [transition-timing-function:var(--ease-out)] lg:flex",
        shown ? "opacity-100" : "pointer-events-none translate-y-[140%] opacity-0",
      )}
      aria-label="Page timeline"
      role="navigation"
    >
      <div className="flex w-[7.5rem] shrink-0 flex-col justify-center">
        <span ref={code} className="font-mono text-[0.78rem] tabular-nums tracking-wider text-[var(--bone)]">00:00:00:00</span>
        <span className="eyebrow mt-0.5 text-[0.56rem]">
          <span className="mr-1.5 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--accent)] align-middle" />
          {CLIPS.find((c) => c.id === active)?.label}
        </span>
      </div>

      <div className="flex shrink-0 flex-col justify-center gap-1 text-[0.55rem] font-mono text-[var(--muted-foreground)]" aria-hidden="true">
        <span>V1</span>
        <span>A1</span>
      </div>

      <div
        ref={track}
        className="relative flex-1 cursor-ew-resize select-none"
        data-cursor="Scrub"
        onPointerDown={(e) => { dragging.current = true; (e.target as HTMLElement).setPointerCapture?.(e.pointerId); seek(e.clientX, true) }}
        onPointerMove={(e) => { if (dragging.current) seek(e.clientX, false) }}
        onPointerUp={() => { dragging.current = false }}
        onPointerCancel={() => { dragging.current = false }}
      >
        {/* V1: one clip per section */}
        <div className="relative h-[22px]">
          {boxes.map((b) => (
            <button
              key={b.id}
              type="button"
              tabIndex={shown ? 0 : -1}
              onClick={(e) => { e.stopPropagation(); smoothScrollTo(b.id === "hero" ? 0 : b.x * document.documentElement.scrollHeight - 72) }}
              onPointerDown={(e) => e.stopPropagation()}
              className={cn(
                "absolute top-0 h-full overflow-hidden rounded-[5px] border px-1.5 text-left text-[0.58rem] font-medium tracking-wide transition-colors duration-500",
                active === b.id
                  ? "border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_28%,transparent)] text-[var(--bone)]"
                  : "border-[var(--line-strong)] bg-[color-mix(in_srgb,var(--bone)_7%,transparent)] text-[var(--muted-foreground)] hover:text-[var(--bone)]",
              )}
              style={{ left: `calc(${b.x * 100}% + 1px)`, width: `calc(${b.w * 100}% - 2px)` }}
              aria-label={`Go to ${b.label}`}
            >
              <span className="block truncate leading-[20px]">{b.label}</span>
            </button>
          ))}
        </div>
        {/* A1: a waveform in the grade's teal */}
        <div className="mt-1 flex h-[12px] items-center gap-[2px] overflow-hidden opacity-70" aria-hidden="true">
          {bars.map((v, i) => (
            <span key={i} className="block flex-1 rounded-full bg-[var(--teal)]" style={{ height: `${Math.round(v * 100)}%` }} />
          ))}
        </div>
        {/* playhead */}
        <div ref={head} className="pointer-events-none absolute -top-2.5 bottom-[-6px] left-0 w-0 will-change-transform" aria-hidden="true">
          <span className="absolute -left-[5px] top-0 h-0 w-0 border-x-[5px] border-t-[7px] border-x-transparent border-t-[var(--accent)]" />
          <span className="absolute -left-px top-1 bottom-0 w-[2px] rounded bg-[var(--accent)] shadow-[0_0_10px_var(--accent)]" />
        </div>
      </div>
    </div>
  )
}
