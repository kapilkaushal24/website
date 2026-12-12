"use client"

import { ArrowUpRight } from "lucide-react"
import { Icon } from "@/lib/content/icons"
import type { Service } from "@/lib/content/types"
import { scrollToSection } from "@/lib/scroll"

export function Services({ services }: { services: Service[] }) {
  return (
    <section id="services" className="relative border-y border-white/5 bg-[#0a0a0e] py-24 md:py-32">
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="site-container relative">
        {/* Section Header */}
        <div className="mb-14 grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <div>
            <div className="section-kicker mb-5">Render queue / Services</div>
            <h2 className="section-title text-foreground">
              What I <span className="text-accent">render</span>
              <br />
              <span className="text-outline">for you.</span>
            </h2>
          </div>
          <p className="max-w-md text-base leading-7 text-muted-foreground lg:justify-self-end">
            From quick social cuts to full cinematic pieces with VFX. Every job ships color graded, sound mixed and ready
            to publish.
          </p>
        </div>

        {/* Render queue */}
        <div className="panel">
          <div className="hud hidden grid-cols-[4rem_1.3fr_1.6fr_8rem] gap-6 border-b border-white/10 px-6 py-3 text-[0.6rem] text-muted-foreground md:grid">
            <span>Job</span>
            <span>Output</span>
            <span>Includes</span>
            <span className="text-right">Rate</span>
          </div>
          <ul>
            {services.map((service, index) => (
              <li key={service.id} className="render-row group relative border-b border-white/5 last:border-0">
                <span className="render-bar absolute inset-y-0 left-0 w-full bg-gradient-to-r from-accent/12 via-accent/5 to-transparent" aria-hidden="true" />
                <div
                  className="relative grid w-full grid-cols-[3rem_1fr] gap-x-4 gap-y-3 px-5 py-7 text-left md:grid-cols-[4rem_1.3fr_1.6fr_8rem] md:items-center md:gap-6 md:px-6"
                >
                  <span className="hud pt-1 text-accent md:pt-0">{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="text-[var(--vfx-cyan)]" aria-hidden="true"><Icon name={service.icon} className="h-6 w-6" /></span>
                      <h3 className="text-xl font-extrabold uppercase tracking-tight text-foreground transition-colors group-hover:text-accent md:text-2xl">
                        {service.title}
                      </h3>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{service.description}</p>
                  </div>
                  <ul className="col-start-2 flex flex-wrap gap-2 md:col-start-auto">
                    {service.features.map((feature) => (
                      <li key={feature} className="hud border border-white/10 bg-black/30 px-2.5 py-1.5 text-[0.58rem] text-muted-foreground">
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <div className="col-start-2 flex items-center justify-between gap-3 md:col-start-auto md:justify-end">
                    <span className="text-lg font-black text-foreground">{service.price}</span>
                    <button
                      onClick={() => scrollToSection("contact")}
                      className="cursor-pointer p-1 after:absolute after:inset-0 after:content-['']"
                      aria-label={`Start a ${service.title} project`}
                    >
                      <ArrowUpRight className="h-5 w-5 text-muted-foreground transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* CTA */}
        <div className="mt-16 flex flex-col items-start justify-between gap-8 border-l-2 border-accent pl-6 md:flex-row md:items-center">
          <div>
            <h3 className="text-3xl font-black uppercase tracking-tight text-foreground md:text-4xl">Got raw footage?</h3>
            <p className="mt-3 max-w-xl text-base leading-7 text-muted-foreground">
              Send it over. I&apos;ll tell you what it could become, and quote it within 24 hours.
            </p>
          </div>
          <button
            onClick={() => scrollToSection("contact")}
            className="inline-flex h-14 shrink-0 cursor-pointer items-center gap-2 bg-accent px-7 text-sm font-bold uppercase tracking-wider text-accent-foreground transition-transform duration-200 hover:-translate-y-0.5"
          >
            Start your project <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  )
}
