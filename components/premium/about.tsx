"use client"

import { useRef } from "react"
import { clamp, useInViewFrame, usePrefersReducedMotion } from "@/lib/motion"
import type { PortfolioContent } from "@/lib/content/types"

/** Portrait opens like a shutter as it scrolls in; the story reads beside it. */
export function PremiumAbout({ about }: { about: PortfolioContent["about"] }) {
  const box = useRef<HTMLDivElement>(null)
  const img = useRef<HTMLImageElement>(null)
  const reduced = usePrefersReducedMotion()
  useInViewFrame(
    box,
    () => {
      const el = box.current
      if (!el || reduced) return
      const r = el.getBoundingClientRect(), vh = window.innerHeight
      return Math.round(clamp((vh - r.top) / (vh + r.height)) * 1000) / 1000
    },
    (p) => {
      const el = box.current, im = img.current
      if (!el || !im) return
      const inset = clamp(1 - p * 3) * 18
      el.style.clipPath = `inset(${inset}% ${inset * 0.6}% ${inset}% ${inset * 0.6}%)`
      im.style.transform = `scale(${1.25 - p * 0.25}) translateY(${(p - 0.5) * -6}%)`
    },
  )

  const words = about.title.trim().split(" ")
  const last = words.pop() ?? ""

  return (
    <section id="about" className="relative bg-[var(--ink)] py-28 md:py-40">
      <div className="wrap">
        <div className="eyebrow mb-10 flex items-center gap-4">
          <span className="text-[var(--accent)]">(05)</span> About
          <span className="h-px flex-1 bg-[var(--line)]" />
        </div>
        <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-24">
          <div>
            <div ref={box} className="relative aspect-[4/5] overflow-hidden rounded-sm bg-[#111]">
              <img ref={img} src={about.portrait || "/placeholder-user.jpg"} alt={`Portrait of ${about.name}`} className="h-full w-full object-cover object-top grayscale" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                <div>
                  <div className="text-2xl font-medium tracking-tight text-white">{about.name}</div>
                  <div className="eyebrow mt-1 text-white/70">{about.subtitle}</div>
                </div>
              </div>
            </div>
            <dl className="mt-8 grid grid-cols-2 gap-y-8 border-t border-[var(--line)] pt-8" data-reveal>
              {about.stats.map((s, i) => (
                <div key={s.label} className="fade-up flex flex-col" style={{ transitionDelay: `${i * 90}ms` }}>
                  <dt className="eyebrow order-2 mt-2">{s.label}</dt>
                  <dd className="serif text-6xl leading-none">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div data-reveal>
            <h2 className="display-sm mb-12">
              <span className="mask"><span>{words.join(" ")}</span></span>
              <span className="mask"><span className="serif-i text-[var(--accent)]" style={{ transitionDelay: "90ms" }}>{last}</span></span>
            </h2>
            <div className="space-y-6 text-lg leading-8 text-[var(--bone)]/75">
              {about.paragraphs.map((p, i) => <p key={i} className="fade-up" style={{ transitionDelay: `${150 + i * 90}ms` }}>{p}</p>)}
            </div>
            <div className="mt-14">
              <div className="eyebrow mb-5">Toolkit</div>
              <ul className="flex flex-wrap gap-2">
                {about.skills.map((s) => (
                  <li key={s} className="rounded-full border border-[var(--line)] px-4 py-2 text-sm text-[var(--bone)]/85 transition-colors duration-300 hover:border-[var(--bone)]">{s}</li>
                ))}
              </ul>
            </div>
            <figure className="mt-16 border-t border-[var(--line)] pt-10">
              <blockquote className="serif-i text-[clamp(1.8rem,3vw,2.8rem)] leading-[1.15]">&ldquo;{about.quote}&rdquo;</blockquote>
              <figcaption className="eyebrow mt-6">{about.name} · Director&apos;s note</figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  )
}
