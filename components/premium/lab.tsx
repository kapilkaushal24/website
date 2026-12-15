"use client"

import { useEffect, useRef, useState } from "react"
import { GradeCompare } from "@/components/grade-compare"
import { useStickyProgress } from "@/lib/motion"
import type { MotionLabItem } from "@/lib/content/types"

const PIPELINE = [
  ["Direct", "Scenes written as code. Every frame is a function of time."],
  ["Light", "A 3D lens modelled and lit in three.js, baked strip lights, real glass."],
  ["Render", "Headless Chrome renders every frame at 1080p, several workers at once."],
  ["Score", "Kick, bass, risers and foley synthesised in Python."],
  ["Master", "Two-pass loudnorm to −14 LUFS, true peak under −1 dB."],
]

function Loop({ item, index, total }: { item: MotionLabItem; index: number; total: number }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = ref.current
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.4 })
    io.observe(v)
    return () => io.disconnect()
  }, [])
  return (
    <article
      className="group relative w-[82vw] shrink-0 snap-center md:w-[46vw] lg:w-[38vw]"
      tabIndex={0}
      aria-label={`${item.title}: ${item.description}`}
      onFocus={() => ref.current?.play().catch(() => {})}
    >
      <div className="relative aspect-[16/10] overflow-hidden rounded-sm bg-[#0c0c0c]">
        <video ref={ref} src={item.video} poster={item.poster} muted loop playsInline preload="none" aria-hidden="true"
          className="h-full w-full scale-[1.02] object-cover transition-transform duration-[1.4s] [transition-timing-function:var(--ease-out)] group-hover:scale-100" />
        <span className="eyebrow absolute left-4 top-4 text-white/80">{String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</span>
      </div>
      <div className="mt-5 flex items-start justify-between gap-6">
        <h3 className="text-2xl font-medium tracking-[-0.03em] md:text-3xl">{item.title}</h3>
        <span className="eyebrow shrink-0 pt-2">{item.tags.slice(0, 2).join(" · ")}</span>
      </div>
      <p className="mt-2 max-w-md text-sm leading-6 text-[var(--muted-foreground)]">{item.description}</p>
    </article>
  )
}

/** Motion studies made in code, on a horizontal track pinned to the scroll (native swipe on touch screens). */
export function Lab({ items }: { items: MotionLabItem[] }) {
  const track = useRef<HTMLDivElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  const meter = useRef<HTMLSpanElement>(null)
  const [pin, setPin] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)")
    const on = () => setPin(mq.matches)
    on()
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])

  useStickyProgress(track, (p) => {
    if (!pin || !rail.current) return
    const max = rail.current.scrollWidth - window.innerWidth
    rail.current.style.transform = `translate3d(${-p * Math.max(0, max)}px,0,0)`
    if (meter.current) meter.current.style.transform = `scaleX(${p})`
  })

  return (
    <section id="lab" className="relative bg-[var(--panel)]">
      <div ref={track} style={{ height: pin ? `${100 + items.length * 32}vh` : "auto" }}>
        <div className={pin ? "sticky top-0 flex h-screen flex-col justify-center overflow-hidden pt-16" : "py-28"}>
          <div className="wrap mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between" data-reveal>
            <div>
              <div className="eyebrow mb-6 flex items-center gap-4"><span className="text-[var(--accent)]">(03)</span> Motion lab</div>
              <h2 className="display-sm">
                <span className="mask"><span>Made in <span className="serif-i">code,</span></span></span>
                <span className="mask"><span style={{ transitionDelay: "90ms" }}>not templates.</span></span>
              </h2>
            </div>
            <p className="fade-up max-w-sm text-base leading-7 text-[var(--muted-foreground)]">
              The lens you scrolled through, the showreel and every loop here were directed, animated, scored and mastered in code.
            </p>
          </div>

          <div
            ref={rail}
            className={pin ? "flex gap-8 pl-[max(3rem,calc((100vw-100rem)/2))] pr-[10vw] will-change-transform" : "flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-4 md:px-12"}
          >
            {items.map((it, i) => <Loop key={it.id} item={it} index={i} total={items.length} />)}
          </div>

          {pin && (
            <div className="wrap mt-10 h-px bg-[var(--line)]" aria-hidden="true">
              <span ref={meter} className="block h-full origin-left bg-[var(--bone)]" style={{ transform: "scaleX(0)" }} />
            </div>
          )}
        </div>
      </div>

      <div className="wrap grid gap-10 pb-28 pt-8 md:pb-40 lg:grid-cols-[1.4fr_1fr]" data-reveal>
        <div className="fade-up">
          <div className="eyebrow mb-4">Grade · drag the split</div>
          <GradeCompare before="/reel/grade-log.jpg" after="/reel/grade-final.jpg" />
        </div>
        <div className="fade-up" style={{ transitionDelay: "120ms" }}>
          <div className="eyebrow mb-4">Pipeline</div>
          <ol className="border-t border-[var(--line)]">
            {PIPELINE.map(([s, d], i) => (
              <li key={s} className="grid grid-cols-[2.5rem_1fr] gap-3 border-b border-[var(--line)] py-4">
                <span className="eyebrow pt-1 text-[var(--accent)]">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <div className="text-lg font-medium tracking-tight">{s}</div>
                  <p className="text-sm leading-6 text-[var(--muted-foreground)]">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
