"use client"

import { useEffect, useState } from "react"
import { ArrowDownRight, Play } from "lucide-react"
import { cn } from "@/lib/utils"
import { scrollToSection } from "@/lib/scroll"
import { Timecode } from "@/components/timecode"
import type { PortfolioContent } from "@/lib/content/types"

const tracks = [
  { name: "V2", clips: [{ cls: "clip-fx", left: 8, width: 18, text: "ROTO" }, { cls: "clip-fx", left: 52, width: 22, text: "3D TRACK" }] },
  { name: "V1", clips: [{ cls: "clip-v", left: 0, width: 30, text: "A-CAM" }, { cls: "clip-v", left: 31, width: 19, text: "B-ROLL" }, { cls: "clip-v", left: 51, width: 34, text: "HERO SHOT" }, { cls: "clip-v", left: 86, width: 14, text: "END" }] },
  { name: "A1", clips: [{ cls: "clip-a", left: 0, width: 62, text: "" }, { cls: "clip-a", left: 64, width: 36, text: "" }] },
]

export function Hero({ hero }: { hero: PortfolioContent["hero"] }) {
  const reel = hero.reel.length ? hero.reel : [{ src: "/placeholder.jpg", label: "", shot: "" }]
  const stats = hero.stats
  const [active, setActive] = useState(0)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const t = window.setTimeout(() => setIsVisible(true), 80)
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => window.clearTimeout(t)
    const id = window.setInterval(() => setActive((i) => (i + 1) % reel.length), 2600)
    return () => {
      window.clearTimeout(t)
      window.clearInterval(id)
    }
  }, [reel.length])

  const frame = reel[active % reel.length]

  return (
    <section id="hero" aria-label="Intro" className="relative isolate overflow-hidden pt-[72px]">
      {/* Atmosphere */}
      <div className="bg-grid pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
      <div className="glow-pink pointer-events-none absolute -left-40 top-10 -z-10 h-[40rem] w-[40rem]" aria-hidden="true" />
      <div className="glow-cyan pointer-events-none absolute -right-40 bottom-0 -z-10 h-[36rem] w-[36rem]" aria-hidden="true" />

      <div className="site-container grid min-h-[calc(100svh-72px)] items-center gap-12 py-12 lg:grid-cols-[1fr_1.05fr] lg:gap-10 lg:py-16">
        {/* Copy */}
        <div className={cn("transition-all duration-700", isVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0")}>
          <div className="hud mb-7 flex flex-wrap items-center gap-3 text-muted-foreground">
            <span className="flex items-center gap-2 border border-accent/40 bg-accent/10 px-2.5 py-1.5 text-accent">
              <span className="rec-dot" aria-hidden="true" /> REC
            </span>
            {hero.eyebrow.map((item, i) => (
              <span key={i} className="flex items-center gap-3">
                {i > 0 && <span className="text-accent" aria-hidden="true">×</span>}
                {item}
              </span>
            ))}
          </div>

          <h1 className="text-[clamp(2.4rem,10.5vw,6rem)] lg:text-[clamp(2.4rem,5.4vw,6rem)] font-black uppercase leading-[0.88] tracking-[-0.045em] text-foreground">
            <span className="block whitespace-nowrap">{hero.line1}</span>
            <span className="block whitespace-nowrap text-outline">{hero.line2}</span>
            <span className="block">
              {hero.line3}{" "}
              <span className="chroma text-accent" data-text={hero.highlight}>
                {hero.highlight}
              </span>
            </span>
          </h1>

          <p className="mt-8 max-w-[34rem] text-base leading-7 text-muted-foreground sm:text-lg">
            {hero.intro}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <button
              onClick={() => scrollToSection("portfolio")}
              className="group inline-flex h-14 cursor-pointer items-center gap-3 bg-accent pl-2 pr-6 text-sm font-bold uppercase tracking-wider text-accent-foreground transition-transform duration-200 hover:-translate-y-0.5"
            >
              <span className="flex h-10 w-10 items-center justify-center bg-black/90 text-accent transition-transform duration-300 group-hover:scale-110">
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              </span>
              Watch the work
            </button>
            <button
              onClick={() => scrollToSection("contact")}
              className="inline-flex h-14 cursor-pointer items-center gap-2 border border-white/20 px-6 text-sm font-bold uppercase tracking-wider text-foreground transition-colors duration-200 hover:border-accent hover:text-accent"
            >
              Hire me <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <dl className="mt-12 grid max-w-[34rem] grid-cols-3 border-y border-white/10">
            {stats.map((s, i) => (
              <div key={s.label} className={cn("flex flex-col py-5", i > 0 && "border-l border-white/10 pl-5")}>
                <dt className="hud order-2 mt-1 text-[0.62rem] text-muted-foreground">{s.label}</dt>
                <dd className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Program monitor + timeline */}
        <div className={cn("transition-all delay-150 duration-700", isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0")}>
          <div className="panel relative p-2 shadow-[0_40px_120px_-30px_rgb(255_46_99/35%)]">
            <div className="hud flex items-center justify-between px-2 pb-2 pt-1 text-[0.6rem] text-muted-foreground">
              <span>Program: Showreel_2026_v7</span>
              <span className="hidden sm:inline">4K · 23.976 · REC.709</span>
            </div>

            <div className="viewfinder scanlines relative aspect-video overflow-hidden bg-black" aria-roledescription="carousel" aria-label="Showreel frames">
              {reel.map((frame, i) => (
                <img
                  key={`${frame.src}-${i}`}
                  src={frame.src}
                  alt={i === active % reel.length ? `Showreel frame: ${frame.label.toLowerCase()}` : ""}
                  aria-hidden={i !== active % reel.length}
                  className={cn(
                    "absolute inset-0 h-full w-full object-cover transition-all duration-700",
                    i === active % reel.length ? "scale-100 opacity-100" : "scale-105 opacity-0",
                  )}
                  loading={i === 0 ? "eager" : "lazy"}
                />
              ))}
              <div className="absolute inset-0 z-[1] bg-gradient-to-t from-black/70 via-transparent to-black/40" aria-hidden="true" />
              <span className="vf-corner tl" /><span className="vf-corner tr" /><span className="vf-corner bl" /><span className="vf-corner br" />

              {/* Safe-area guides */}
              <div className="pointer-events-none absolute inset-[10%] z-[2] border border-dashed border-white/15" aria-hidden="true" />
              <div className="pointer-events-none absolute left-1/2 top-1/2 z-[2] h-6 w-6 -translate-x-1/2 -translate-y-1/2" aria-hidden="true">
                <span className="absolute left-1/2 top-0 h-full w-px bg-white/50" />
                <span className="absolute left-0 top-1/2 h-px w-full bg-white/50" />
              </div>

              <div className="hud absolute left-5 top-5 z-[3] flex items-center gap-2 text-[0.6rem] text-white">
                <span className="rec-dot" aria-hidden="true" /> {frame.shot}
              </div>
              <div className="hud absolute right-5 top-5 z-[3] text-[0.6rem] text-white/90">
                <Timecode />
              </div>
              <div className="absolute bottom-5 left-5 right-5 z-[3] flex items-end justify-between gap-3">
                <span className="hud bg-black/60 px-2 py-1 text-[0.6rem] text-[var(--vfx-cyan)] backdrop-blur">{frame.label}</span>
                <span className="hud hidden text-[0.6rem] text-white/70 sm:inline">ISO 800 · 180° · ƒ/2.8</span>
              </div>
            </div>

            {/* Timeline */}
            <div className="mt-2 border border-white/5 bg-[#09090d] p-2" aria-hidden="true">
              <div className="timeline-ruler hud mb-1 flex h-5 justify-between pl-9 text-[0.5rem] text-muted-foreground/70">
                <span>00:00</span><span>00:15</span><span>00:30</span><span>00:45</span><span>01:00</span>
              </div>
              <div className="relative">
                {tracks.map((track) => (
                  <div key={track.name} className="flex h-7 items-stretch gap-1">
                    <span className="hud flex w-8 shrink-0 items-center justify-center bg-white/5 text-[0.55rem] text-muted-foreground">{track.name}</span>
                    <div className="relative flex-1 border-b border-white/5">
                      {track.clips.map((c, i) => (
                        <span key={i} className={cn("clip", c.cls)} style={{ left: `${c.left}%`, width: `${c.width}%` }}>{c.text}</span>
                      ))}
                    </div>
                  </div>
                ))}
                <div className="pointer-events-none absolute inset-y-0 left-9 right-0">
                  <span className="playhead" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
