"use client"

import { useEffect, useRef } from "react"
import { GradeCompare } from "@/components/grade-compare"
import type { MotionLabItem } from "@/lib/content/types"

/** A looping motion study: plays while it is on screen (or only on hover/focus when reduced motion is requested). */
function LabCard({ item, index }: { item: MotionLabItem; index: number }) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) v.play().catch(() => {})
        else v.pause()
      },
      { threshold: 0.55 },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [])

  const play = () => ref.current?.play().catch(() => {})

  return (
    <article className="clip-card group" onMouseEnter={play} onFocus={play} tabIndex={0} aria-label={`${item.title}: ${item.description}`}>
      <div className="clip-thumb viewfinder relative aspect-video overflow-hidden border border-white/10 bg-black transition-colors duration-300 group-hover:border-accent/70 group-focus-visible:border-accent/70">
        <video ref={ref} src={item.video} poster={item.poster} muted loop playsInline preload="none" aria-hidden="true" className="h-full w-full object-cover" />
        <span className="vf-corner tl" /><span className="vf-corner br" />
        <div className="hud absolute left-3 top-3 z-[3] bg-black/55 px-2 py-1 text-[0.56rem] text-white backdrop-blur">LAB {String(index + 1).padStart(2, "0")}</div>
        <div className="absolute inset-x-0 bottom-0 z-[3] h-[3px] bg-white/10">
          <div className="scrub h-full bg-accent" />
        </div>
      </div>
      <div className="mt-4">
        <div className="hud mb-2 flex flex-wrap gap-x-3 gap-y-1 text-[0.58rem] text-accent">
          {item.tags.map((t) => <span key={t}>{t}</span>)}
        </div>
        <h3 className="text-lg font-bold leading-snug text-foreground transition-colors group-hover:text-accent">{item.title}</h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.description}</p>
      </div>
    </article>
  )
}

const PIPELINE = [
  ["Direct", "Scenes written as code: every frame is a function of time"],
  ["Render", "Headless Chrome renders 960 frames at 1080p30, five workers"],
  ["Score", "Kick, bass, stabs, risers and foley synthesised in Python"],
  ["Master", "Two-pass loudnorm to -14 LUFS, true peak under -1 dB"],
  ["Deliver", "H.264 for the web, loops at 960p, posters pulled with FFmpeg"],
]

export function MotionLab({ items }: { items: MotionLabItem[] }) {
  return (
    <section id="lab" className="relative overflow-hidden border-t border-white/10 py-24 md:py-32">
      <div className="glow-cyan pointer-events-none absolute -right-60 top-20 -z-10 h-[36rem] w-[36rem]" aria-hidden="true" />
      <div className="site-container">
        <div className="mb-12 flex flex-col justify-between gap-8 md:mb-16 lg:flex-row lg:items-end">
          <div>
            <div className="section-kicker mb-5">Bin 03 / Made in code</div>
            <h2 className="section-title text-foreground">
              Motion <span className="text-outline">lab.</span>
            </h2>
          </div>
          <p className="max-w-md text-base leading-7 text-muted-foreground">
            The showreel up top and every loop below were directed, animated, scored and mastered in code: no templates, no stock motion packs.
            Hover a clip to play it.
          </p>
        </div>

        <div className="mb-16 grid gap-6 lg:grid-cols-[1.35fr_1fr]">
          <GradeCompare before="/reel/grade-log.jpg" after="/reel/grade-final.jpg" />

          <div className="panel flex flex-col p-6 md:p-8">
            <div className="hud mb-6 flex items-center gap-2 text-[0.62rem] text-muted-foreground">
              <span className="rec-dot" aria-hidden="true" /> Render log · showreel_2026
            </div>
            <ol className="flex-1 space-y-4">
              {PIPELINE.map(([step, detail], i) => (
                <li key={step} className="grid grid-cols-[2.25rem_1fr] gap-3">
                  <span className="hud pt-0.5 text-[0.62rem] text-accent">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <div className="font-bold uppercase tracking-tight text-foreground">{step}</div>
                    <p className="text-sm leading-6 text-muted-foreground">{detail}</p>
                  </div>
                </li>
              ))}
            </ol>
            <dl className="mt-8 grid grid-cols-3 border-t border-white/10 pt-5">
              {[["0:32", "Reel"], ["8", "Loops"], ["-14", "LUFS"]].map(([v, l]) => (
                <div key={l} className="flex flex-col">
                  <dt className="hud order-2 mt-1 text-[0.58rem] text-muted-foreground">{l}</dt>
                  <dd className="text-2xl font-black tracking-tight text-foreground">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item, i) => (
            <LabCard key={item.id} item={item} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
