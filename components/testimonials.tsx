"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Star, ChevronLeft, ChevronRight } from "lucide-react"
import { useState, useEffect } from "react"
import { cn } from "@/lib/utils"
import type { Testimonial } from "@/lib/content/types"

function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
}

export function Testimonials({ testimonials }: { testimonials: Testimonial[] }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setIsAutoPlaying(false)
  }, [])

  useEffect(() => {
    if (!isAutoPlaying) return
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonials.length)
    }, 6000)
    return () => clearInterval(interval)
  }, [isAutoPlaying, testimonials.length])

  const goTo = (index: number) => {
    setCurrentIndex((index + testimonials.length) % testimonials.length)
    setIsAutoPlaying(false)
  }

  const renderStars = (rating: number) => (
    <div className="flex items-center gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} className={cn("h-3.5 w-3.5", i < rating ? "fill-accent text-accent" : "text-muted-foreground")} aria-hidden="true" />
      ))}
    </div>
  )

  if (!testimonials.length) return null
  const current = testimonials[Math.min(currentIndex, testimonials.length - 1)]

  return (
    <section id="testimonials" className="relative border-y border-white/5 bg-[#0a0a0e] py-24 md:py-32">
      <div className="site-container">
        <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="section-kicker mb-5">Dailies / Client notes</div>
            <h2 className="section-title text-foreground">
              Signed off <span className="text-outline">on</span>
              <br />
              the <span className="text-accent">first cut.</span>
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => goTo(currentIndex - 1)}
              className="flex h-12 w-12 cursor-pointer items-center justify-center border border-white/15 text-foreground transition-colors hover:border-accent hover:text-accent"
              aria-label="Previous testimonial"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <span className="hud w-16 text-center text-muted-foreground" aria-live="polite">
              {String(currentIndex + 1).padStart(2, "0")} / {String(testimonials.length).padStart(2, "0")}
            </span>
            <button
              onClick={() => goTo(currentIndex + 1)}
              className="flex h-12 w-12 cursor-pointer items-center justify-center border border-white/15 text-foreground transition-colors hover:border-accent hover:text-accent"
              aria-label="Next testimonial"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Featured quote as a subtitle-style frame */}
        <figure className="panel viewfinder relative overflow-hidden px-6 py-14 md:px-16 md:py-20">
          <span className="vf-corner tl" /><span className="vf-corner tr" /><span className="vf-corner bl" /><span className="vf-corner br" />
          <div className="hud mb-8 flex items-center gap-3 text-[0.6rem] text-muted-foreground">
            <span className="rec-dot" aria-hidden="true" /> Take {String(currentIndex + 1).padStart(2, "0")}
            <span className="h-px flex-1 bg-white/10" aria-hidden="true" />
            {renderStars(current.rating)}
          </div>
          <blockquote key={current.id} className="animate-fade-in-up max-w-4xl text-2xl font-bold leading-snug tracking-tight text-foreground md:text-4xl">
            &ldquo;{current.content}&rdquo;
          </blockquote>
          <figcaption className="mt-10 flex items-center gap-4">
            <Avatar className="h-12 w-12 rounded-none border border-white/15">
              <AvatarImage src={current.avatar || "/placeholder.svg"} alt="" className="object-cover" />
              <AvatarFallback className="rounded-none">{initials(current.name)}</AvatarFallback>
            </Avatar>
            <div>
              <div className="font-bold text-foreground">{current.name}</div>
              <div className="hud mt-1 text-[0.6rem] text-muted-foreground">
                {current.role} · <span className="text-[var(--vfx-cyan)]">{current.company}</span>
              </div>
            </div>
          </figcaption>
          {/* Progress segments */}
          <div className="absolute inset-x-0 bottom-0 flex gap-1 px-2 pb-2" aria-hidden="true">
            {testimonials.map((t, index) => (
              <span key={t.id} className={cn("h-[3px] flex-1 transition-colors duration-500", index <= currentIndex ? "bg-accent" : "bg-white/10")} />
            ))}
          </div>
        </figure>

        {/* Thumbnails */}
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {testimonials.map((t, index) => (
            <button
              key={t.id}
              onClick={() => goTo(index)}
              aria-label={`Show testimonial from ${t.name}`}
              aria-pressed={index === currentIndex}
              className={cn(
                "flex cursor-pointer items-center gap-3 border p-3 text-left transition-colors duration-200",
                index === currentIndex ? "border-accent bg-accent/10" : "border-white/10 hover:border-white/30",
              )}
            >
              <Avatar className="h-9 w-9 shrink-0 rounded-none">
                <AvatarImage src={t.avatar || "/placeholder.svg"} alt="" className="object-cover" />
                <AvatarFallback className="rounded-none text-xs">{initials(t.name)}</AvatarFallback>
              </Avatar>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-foreground">{t.name}</span>
                <span className="hud block truncate text-[0.55rem] text-muted-foreground">{t.role}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
