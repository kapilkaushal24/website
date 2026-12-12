"use client"

import { Icon } from "@/lib/content/icons"
import type { PortfolioContent } from "@/lib/content/types"

export function About({ about }: { about: PortfolioContent["about"] }) {
  const words = about.title.trim().split(" ")
  const lastWord = words.pop() ?? ""
  const { stats, skills } = about
  return (
    <section id="about" className="relative overflow-hidden py-24 md:py-32">
      <div className="glow-pink pointer-events-none absolute -right-60 top-20 h-[40rem] w-[40rem]" aria-hidden="true" />
      <div className="site-container relative">
        <div className="grid grid-cols-1 items-start gap-14 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20">
          {/* Portrait in a viewfinder */}
          <div className="lg:sticky lg:top-28">
            <div className="panel p-2">
              <div className="hud flex items-center justify-between px-2 pb-2 pt-1 text-[0.6rem] text-muted-foreground">
                <span className="flex items-center gap-2"><span className="rec-dot" aria-hidden="true" /> CAM A · Subject</span>
                <span>85mm · ƒ/1.8</span>
              </div>
              <div className="viewfinder scanlines relative aspect-[4/5] overflow-hidden bg-black">
                <img
                  src={about.portrait || "/placeholder-user.jpg"}
                  alt={`Portrait of ${about.name}`}
                  className="h-full w-full object-cover object-top grayscale-[35%] contrast-[1.08]"
                />
                <div className="absolute inset-0 z-[1] bg-gradient-to-t from-[#07070a] via-transparent to-transparent" aria-hidden="true" />
                <span className="vf-corner tl" /><span className="vf-corner tr" /><span className="vf-corner bl" /><span className="vf-corner br" />
                <span className="track-box left-[33%] top-[26%] h-[30%] w-[34%]" data-label="FACE · 98.4%" aria-hidden="true" />
                <div className="absolute bottom-6 left-6 right-6 z-[3]">
                  <div className="hud text-[0.6rem] text-[var(--vfx-cyan)]">Talent</div>
                  <div className="text-3xl font-black uppercase tracking-tight text-white">{about.name}</div>
                  <div className="hud mt-1 text-[0.6rem] text-white/70">{about.subtitle}</div>
                </div>
              </div>
            </div>

            <dl className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label} className="panel flex flex-col p-4">
                  <dt className="hud order-2 mt-1 text-[0.55rem] text-muted-foreground">{stat.label}</dt>
                  <dd className="flex items-center gap-2 text-2xl font-black text-foreground">
                    <span className="text-accent [&_svg]:h-4 [&_svg]:w-4" aria-hidden="true"><Icon name={stat.icon} /></span>
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Story */}
          <div>
            <div className="section-kicker mb-5">Behind the cut / About</div>
            <h2 className="section-title mb-10 text-foreground">
              {words.join(" ")} <span className="text-accent">{lastWord}</span>
            </h2>

            <div className="space-y-5 text-base leading-8 text-muted-foreground md:text-lg">
              {about.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            <div className="mt-12">
              <h3 className="hud mb-5 text-muted-foreground">Toolkit &amp; disciplines</h3>
              <ul className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <li
                    key={skill}
                    className="border border-white/10 bg-white/[0.02] px-3.5 py-2 text-sm font-semibold text-foreground transition-colors duration-200 hover:border-accent/60 hover:text-accent"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </div>

            <figure className="mt-14 border-l-2 border-accent pl-6">
              <blockquote className="text-2xl font-bold leading-snug tracking-tight text-foreground md:text-3xl">
                &ldquo;{about.quote}&rdquo;
              </blockquote>
              <figcaption className="hud mt-5 text-muted-foreground">
                <span className="text-accent">{about.name}</span> · Director&apos;s note
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  )
}
