"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { ArrowDown, Volume2 } from "lucide-react"
import { ReelDialog } from "@/components/reel-dialog"
import { DEFAULT_SHOWREEL } from "@/lib/content/reel"
import { clamp, easeInOut, seg, usePrefersReducedMotion, useStickyProgress, useInViewFrame } from "@/lib/motion"
import type { PortfolioContent } from "@/lib/content/types"

const FRAMES = 120
const STOPS = [16, 11, 8, 5.6, 4, 2.8, 2, 1.4]
const pad = (n: number, l = 3) => String(n).padStart(l, "0")

/**
 * "Aperture": a 3D cine lens rendered in code (reel-src/lens) scrubbed frame by frame with scroll. The camera swings
 * round to face it, the iris opens, and the showreel grows out of the light until it fills the screen.
 */
export function ApertureHero({ hero }: { hero: PortfolioContent["hero"] }) {
  const showreel = hero.showreel ?? DEFAULT_SHOWREEL
  const reduced = usePrefersReducedMotion()
  const track = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const reveal = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  const reelUi = useRef<HTMLDivElement>(null)
  const stopRef = useRef<HTMLSpanElement>(null)
  const hud = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLSpanElement>(null)
  const scrollCue = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLSpanElement>(null)
  const frames = useRef<HTMLImageElement[]>([])
  const drawn = useRef(-1)
  const want = useRef(0)
  const ready = useRef<boolean[]>([])
  const [reelAt, setReelAt] = useState<number | null>(null)
  const closeReel = useCallback(() => setReelAt(null), [])

  // load the frame sequence (small set on narrow screens) and decode each frame off the main thread, so
  // scrubbing never waits on a synchronous image decode
  useEffect(() => {
    const dir = window.innerWidth < 900 ? "sm" : "lg"
    const list: HTMLImageElement[] = []
    const ok: boolean[] = []
    let settled = 0
    // tell the intro slate how far loading has got
    const report = () => {
      settled++
      const f = settled / FRAMES
      ;(window as unknown as { __apertureProgress?: number }).__apertureProgress = f
      window.dispatchEvent(new CustomEvent("aperture:progress", { detail: f }))
    }
    for (let i = 0; i < FRAMES; i++) {
      const im = new Image()
      im.decoding = "async"
      im.src = `/aperture/${dir}/${pad(i)}.webp`
      im.decode().then(
        () => {
          ok[i] = true
          if (i === 0 || i === want.current) { drawn.current = -1; draw(want.current) }
          report()
        },
        report,
      )
      list.push(im)
    }
    frames.current = list
    ready.current = ok
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // The canvas keeps the frames' own size (1:1 blit, no per-frame scaling) and CSS object-fit covers the screen.
  const draw = (i: number) => {
    want.current = i
    const c = canvas.current
    if (!c) return
    // nearest decoded frame at or before the wanted one
    let k = i
    const ok = ready.current
    while (k > 0 && !ok[k]) k--
    const im = frames.current[k]
    if (!ok[k] || !im) return
    if (drawn.current === k) return
    if (c.width !== im.naturalWidth || c.height !== im.naturalHeight) { c.width = im.naturalWidth; c.height = im.naturalHeight }
    c.getContext("2d")!.drawImage(im, 0, 0)
    drawn.current = k
  }

  useStickyProgress(track, (p) => {
    if (reduced) return
    const fp = seg(p, 0, 0.72)
    const idx = Math.round(fp * (FRAMES - 1))
    draw(idx)
    // copy drifts up and out as the lens turns
    if (copy.current) {
      const o = 1 - seg(p, 0.08, 0.34)
      copy.current.style.opacity = String(o)
      copy.current.style.transform = `translate3d(0, ${-p * 120}px, 0)`
      copy.current.style.visibility = o <= 0 ? "hidden" : "visible"
    }
    if (scrollCue.current) scrollCue.current.style.opacity = String(1 - seg(p, 0.02, 0.1))
    // lens readouts
    const open = easeInOut(seg(fp, 0.38, 0.9))
    if (stopRef.current) stopRef.current.textContent = `ƒ/${STOPS[Math.round(open * (STOPS.length - 1))]}`
    if (hud.current) hud.current.style.opacity = String(1 - seg(p, 0.7, 0.8))
    if (frameRef.current) frameRef.current.textContent = `${pad(idx)}/${FRAMES - 1}`
    // the reel grows out of the light
    const r = easeInOut(seg(p, 0.6, 0.96))
    const el = reveal.current, v = video.current
    if (el) {
      const vw = el.clientWidth, vh = el.clientHeight, full = Math.hypot(vw, vh) / 2
      const r0 = Math.min(vw, vh) * 0.2
      el.style.clipPath = `circle(${r <= 0 ? 0 : r0 + (full - r0) * r}px at 50% 50%)`
      el.style.opacity = String(seg(p, 0.6, 0.68))
    }
    if (v) {
      if (p > 0.58 && v.paused) v.play().catch(() => {})
      else if (p <= 0.58 && !v.paused) v.pause()
    }
    if (reelUi.current) {
      const a = seg(p, 0.9, 0.98)
      reelUi.current.style.opacity = String(a)
      reelUi.current.style.pointerEvents = a > 0.5 ? "auto" : "none"
    }
  })

  // progress bar of the reel
  useInViewFrame(
    track,
    () => {
      const v = video.current
      if (!v || v.paused || !v.duration) return
      return Math.round(clamp(v.currentTime / v.duration) * 1000) / 1000
    },
    (f) => { if (bar.current) bar.current.style.transform = `scaleX(${f})` },
  )

  // pause the background reel while the full viewer plays
  useEffect(() => {
    const v = video.current
    if (!v) return
    if (reelAt !== null) v.pause()
  }, [reelAt])

  const [l1, l2, l3, hl] = [hero.line1, hero.line2, hero.line3, hero.highlight]

  return (
    <section
      id="hero"
      ref={track}
      aria-label="Intro and showreel"
      className="force-dark relative bg-black"
      style={{ height: reduced ? "100svh" : "420svh" }}
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <canvas ref={canvas} className="absolute inset-0 h-full w-full object-cover" aria-hidden="true" style={{ display: reduced ? "none" : "block" }} />

        {/* the showreel, revealed through the iris */}
        <div
          ref={reveal}
          className="absolute inset-0"
          style={reduced ? undefined : { clipPath: "circle(0px at 50% 50%)", opacity: 0 }}
          data-cursor="Sound"
          onClick={() => setReelAt(video.current?.currentTime ?? 0)}
        >
          <video
            ref={video}
            src={showreel.src}
            poster={showreel.poster}
            muted
            loop
            playsInline
            preload="metadata"
            aria-label="Showreel, muted"
            className="h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />
        </div>

        {/* reel UI */}
        <div ref={reelUi} className="absolute inset-x-0 bottom-0 z-[3]" style={reduced ? undefined : { opacity: 0, pointerEvents: "none" }}>
          <div className="wrap flex flex-col items-start gap-6 pb-8 md:flex-row md:items-end md:justify-between md:pb-12">
            <div>
              <div className="eyebrow mb-3 text-white/70">Showreel 2026 · 0:32</div>
              <p className="display-sm max-w-[14ch] text-white">
                Thirty-two seconds, <span className="serif-i">every</span> cut on the beat.
              </p>
            </div>
            <button type="button" data-magnetic className="pill pill-solid shrink-0" onClick={() => setReelAt(video.current?.currentTime ?? 0)}>
              <Volume2 className="h-4 w-4" aria-hidden="true" /> Watch with sound
            </button>
          </div>
          <div className="h-px w-full bg-white/15">
            <span ref={bar} className="block h-full origin-left bg-[var(--accent)]" style={{ transform: "scaleX(0)" }} />
          </div>
        </div>

        {/* opening copy */}
        <div ref={copy} className="pointer-events-none absolute inset-0 z-[2] flex flex-col justify-between pb-10 pt-28 md:pb-14 md:pt-32">
          <div className="wrap flex items-start justify-between gap-6" data-reveal>
            <div className="fade-up eyebrow max-w-[22rem] leading-6">
              {hero.eyebrow.join(" · ")}
            </div>
            <div className="fade-up eyebrow hidden text-right leading-6 md:block">
              RK Cine Prime · 35 mm T1.5<br />Modelled, lit &amp; rendered in code
            </div>
          </div>

          <div className="wrap" data-reveal>
            <h1 className="display text-[var(--bone)]">
              <span className="mask"><span>{l1}</span></span>
              <span className="mask"><span style={{ transitionDelay: "90ms" }}>{l2}</span></span>
              <span className="mask">
                <span style={{ transitionDelay: "180ms" }}>
                  {l3} <span className="serif-i text-[var(--accent)]">{hl}</span>
                </span>
              </span>
            </h1>
          </div>
        </div>

        {/* lens HUD */}
        {!reduced && (
          <div ref={hud} className="pointer-events-none absolute inset-y-0 right-0 z-[2] hidden flex-col justify-center pr-8 md:flex" aria-hidden="true">
            <div className="eyebrow space-y-2 text-right text-white/55">
              <div>Iris <span ref={stopRef} className="text-white">ƒ/16</span></div>
              <div>Frame <span ref={frameRef} className="text-white">000/119</span></div>
            </div>
          </div>
        )}

        {!reduced && (
          <div ref={scrollCue} className="pointer-events-none absolute bottom-12 right-8 z-[2] hidden flex-col items-end gap-3 md:flex">
            <span className="eyebrow text-white/60">Scroll to open the aperture</span>
            <ArrowDown className="h-4 w-4 animate-bounce text-white/60" aria-hidden="true" />
          </div>
        )}
      </div>

      {reelAt !== null && <ReelDialog src={showreel.src} poster={showreel.poster} startAt={reelAt} onClose={closeReel} />}
    </section>
  )
}

