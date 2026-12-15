"use client"

import { useEffect, useState } from "react"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Testimonial } from "@/lib/content/types"

/** One quote at a time, set large in the serif; the names act as the index. */
export function PremiumTestimonials({ testimonials }: { testimonials: Testimonial[] }) {
  const [i, setI] = useState(0)
  const [auto, setAuto] = useState(true)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setAuto(false)
  }, [])
  useEffect(() => {
    if (!auto || testimonials.length < 2) return
    const t = setInterval(() => setI((x) => (x + 1) % testimonials.length), 7000)
    return () => clearInterval(t)
  }, [auto, testimonials.length])
  if (!testimonials.length) return null
  const go = (n: number) => { setI((n + testimonials.length) % testimonials.length); setAuto(false) }
  const t = testimonials[Math.min(i, testimonials.length - 1)]

  return (
    <section id="testimonials" className="relative overflow-hidden bg-[var(--bone)] py-28 text-[var(--ink)] md:py-40">
      <div className="wrap">
        <div className="eyebrow mb-14 flex items-center gap-4 text-[var(--ink)]/50">
          <span className="text-[var(--accent)]">(06)</span> Client notes
          <span className="h-px flex-1 bg-[var(--ink)]/15" />
          <span aria-live="polite">{String(i + 1).padStart(2, "0")} / {String(testimonials.length).padStart(2, "0")}</span>
        </div>

        <figure key={t.id} className="min-h-[22rem] animate-fade-in-up md:min-h-[26rem]">
          <blockquote className="serif max-w-[26ch] text-[clamp(2rem,4.6vw,4.6rem)] leading-[1.05] tracking-[-0.02em]">
            &ldquo;{t.content}&rdquo;
          </blockquote>
          <figcaption className="mt-10 flex items-center gap-4">
            {t.avatar ? <img src={t.avatar} alt="" className="h-12 w-12 rounded-full object-cover grayscale" /> : null}
            <div>
              <div className="font-medium">{t.name}</div>
              <div className="eyebrow mt-1 text-[var(--ink)]/55">{t.role} · {t.company}</div>
            </div>
          </figcaption>
        </figure>

        <div className="mt-14 flex flex-col gap-6 border-t border-[var(--ink)]/10 pt-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-x-6 gap-y-2" role="group" aria-label="Choose a testimonial">
            {testimonials.map((x, k) => (
              <button
                key={x.id}
                onClick={() => go(k)}
                aria-pressed={k === i}
                className={cn("cursor-pointer text-sm transition-colors duration-300", k === i ? "text-[var(--ink)]" : "text-[var(--ink)]/40 hover:text-[var(--ink)]/75")}
              >
                {x.name}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button onClick={() => go(i - 1)} aria-label="Previous testimonial" className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-[var(--ink)]/20 transition-colors hover:bg-[var(--ink)] hover:text-[var(--bone)]">
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button onClick={() => go(i + 1)} aria-label="Next testimonial" className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-[var(--ink)]/20 transition-colors hover:bg-[var(--ink)] hover:text-[var(--bone)]">
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
