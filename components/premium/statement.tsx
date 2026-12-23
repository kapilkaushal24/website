"use client"

import { useEffect, useRef } from "react"
import { clamp, useInViewFrame, usePrefersReducedMotion } from "@/lib/motion"
import type { PortfolioContent } from "@/lib/content/types"

/** The intro read like a subtitle track: each word lights up as it scrolls past, then the numbers. */
export function Statement({ hero }: { hero: PortfolioContent["hero"] }) {
  const para = useRef<HTMLParagraphElement>(null)
  const spans = useRef<HTMLSpanElement[]>([])
  const lastOp = useRef<number[]>([])
  const reduced = usePrefersReducedMotion()
  const words = hero.intro.split(/\s+/).filter(Boolean)

  useEffect(() => {
    const el = para.current
    if (!el) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.querySelectorAll<HTMLSpanElement>("[data-w]").forEach((w) => (w.style.opacity = "1"))
      return
    }
    spans.current = Array.from(el.querySelectorAll<HTMLSpanElement>("[data-w]"))
    lastOp.current = spans.current.map(() => -1)
  }, [hero.intro])

  useInViewFrame(
    para,
    () => {
      const el = para.current
      if (!el || reduced) return
      const r = el.getBoundingClientRect(), vh = window.innerHeight
      return Math.round(clamp((vh * 0.82 - r.top) / (r.height + vh * 0.25)) * 1000) / 1000
    },
    (p) => {
      const list = spans.current, lit = p * list.length
      list.forEach((s, i) => {
        const o = Math.round((0.14 + 0.86 * clamp(lit - i)) * 100) / 100
        if (o !== lastOp.current[i]) {
          lastOp.current[i] = o
          s.style.opacity = String(o)
        }
      })
    },
  )

  return (
    <section id="intro" aria-label="About the work" className="relative bg-[var(--ink)] py-28 md:py-44">
      <div className="wrap">
        <div className="eyebrow mb-10 flex items-center gap-4">
          <span className="text-[var(--accent)]">(01)</span> The cut
          <span className="h-px flex-1 bg-[var(--line)]" />
        </div>
        <p ref={para} className="max-w-[22ch] text-[clamp(2rem,4.6vw,5rem)] font-medium leading-[1.04] tracking-[-0.04em] text-[var(--bone)] md:max-w-[24ch]">
          {words.map((w, i) => (
            <span key={i} data-w className="transition-opacity duration-300" style={{ opacity: 0.14 }}>
              {w}{" "}
            </span>
          ))}
        </p>

        <dl className="mt-24 grid grid-cols-1 border-t border-[var(--line)] sm:grid-cols-3" data-reveal>
          {hero.stats.map((s, i) => (
            <div key={s.label} className="fade-up flex flex-col border-b border-[var(--line)] py-8 sm:border-b-0 sm:border-l sm:px-8 sm:first:border-l-0 sm:first:pl-0" style={{ transitionDelay: `${i * 120}ms` }}>
              <dt className="eyebrow order-2 mt-3">{s.label}</dt>
              <dd className="serif text-[clamp(4rem,8vw,8.5rem)] leading-[0.85] text-[var(--bone)]">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
