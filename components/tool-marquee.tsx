"use client"

import { useEffect, useRef } from "react"
import type { PortfolioContent } from "@/lib/content/types"

/**
 * Endless strip of tools and disciplines, like a title crawl between sections. It speeds up and leans with the
 * scroll (faster scroll, faster crawl, reversing when you scroll up), then settles back to its idle drift.
 */
export function ToolMarquee({ items }: { items: PortfolioContent["marquee"] }) {
  const track = useRef<HTMLDivElement>(null)
  const skew = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = track.current, sk = skew.current
    if (!el || !sk || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const anim = el.getAnimations()[0]
    let lastY = window.scrollY, lastT = performance.now(), vel = 0, raf = 0, visible = false
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(tick) })
    io.observe(sk)
    const tick = (now: number) => {
      raf = 0
      const dt = Math.max(1, now - lastT)
      const y = window.scrollY
      const v = (y - lastY) / dt // px per ms
      lastY = y
      lastT = now
      vel += (v - vel) * 0.12
      if (anim) anim.playbackRate = 1 + Math.max(-4, Math.min(6, vel * 3.2)) * (vel < 0 ? 1.2 : 1)
      sk.style.transform = `skewX(${Math.max(-8, Math.min(8, -vel * 4))}deg)`
      if (visible) raf = requestAnimationFrame(tick)
    }
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [])

  if (!items.length) return null
  const row = [...items, ...items]
  return (
    <div className="marquee-wrap relative overflow-hidden border-y border-[var(--line)] bg-[var(--ink)] py-8 text-[var(--bone)]" aria-label="Tools and skills">
      <ul className="sr-only">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <div ref={skew} className="marquee-skew" aria-hidden="true">
        <div ref={track} className="marquee marquee-slow">
          {row.map((item, i) => (
            <span key={i} className="flex items-center gap-10 pr-10 text-4xl tracking-tight sm:text-6xl">
              <span className={i % 2 ? "serif-i text-[var(--bone)]/55" : "font-medium tracking-[-0.04em]"}>{item}</span>
              <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
