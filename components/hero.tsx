"use client"

import { useCallback, useEffect, useState } from "react"
import { ArrowDownRight, Play } from "lucide-react"
import { cn } from "@/lib/utils"
import { scrollToSection } from "@/lib/scroll"
import { ReelMonitor } from "@/components/reel-monitor"
import { ReelDialog } from "@/components/reel-dialog"
import { DEFAULT_SHOWREEL } from "@/lib/content/reel"
import type { PortfolioContent } from "@/lib/content/types"

export function Hero({ hero }: { hero: PortfolioContent["hero"] }) {
  const showreel = hero.showreel ?? DEFAULT_SHOWREEL
  const stats = hero.stats
  const [isVisible, setIsVisible] = useState(false)
  const [reelAt, setReelAt] = useState<number | null>(null)
  const closeReel = useCallback(() => setReelAt(null), [])

  useEffect(() => {
    const t = window.setTimeout(() => setIsVisible(true), 80)
    return () => window.clearTimeout(t)
  }, [])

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
              onClick={() => setReelAt(0)}
              className="group inline-flex h-14 cursor-pointer items-center gap-3 bg-accent pl-2 pr-6 text-sm font-bold uppercase tracking-wider text-accent-foreground transition-transform duration-200 hover:-translate-y-0.5"
            >
              <span className="flex h-10 w-10 items-center justify-center bg-black/90 text-accent transition-transform duration-300 group-hover:scale-110">
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              </span>
              Play the reel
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

        {/* Program monitor + timeline: the real showreel */}
        <div className={cn("transition-all delay-150 duration-700", isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0")}>
          <ReelMonitor showreel={showreel} onOpen={setReelAt} active={reelAt === null} />
        </div>
      </div>
      {reelAt !== null && <ReelDialog src={showreel.src} poster={showreel.poster} startAt={reelAt} onClose={closeReel} />}
    </section>
  )
}
