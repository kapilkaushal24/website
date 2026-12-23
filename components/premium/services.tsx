"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { scrollToSection } from "@/lib/scroll"
import type { Service } from "@/lib/content/types"

/** Services as an open/close index: one line each, the detail unfolds in place. */
export function PremiumServices({ services }: { services: Service[] }) {
  const [open, setOpen] = useState<string | null>(services[0]?.id ?? null)
  return (
    <section id="services" className="relative bg-[var(--ink)] py-28 md:py-40">
      <div className="wrap">
        <div className="eyebrow mb-10 flex items-center gap-4">
          <span className="text-[var(--accent)]">(04)</span> Services
          <span className="h-px flex-1 bg-[var(--line)]" />
        </div>
        <div className="grid gap-14 lg:grid-cols-[1fr_1.6fr]">
          <div className="lg:sticky lg:top-32 lg:self-start" data-reveal>
            <h2 className="display-sm">
              <span className="mask"><span>What I</span></span>
              <span className="mask"><span className="serif-i" style={{ transitionDelay: "90ms" }}>deliver.</span></span>
            </h2>
            <p className="fade-up mt-8 max-w-sm text-base leading-7 text-[var(--muted-foreground)]">
              Every job ships colour graded, sound mixed and ready to publish. Send the footage, get a quote within 24 hours.
            </p>
            <span className="fade-up mt-10 inline-block"><button data-magnetic onClick={() => scrollToSection("contact")} className="pill pill-solid">Start a project</button></span>
          </div>

          <ul className="border-t border-[var(--line)]">
            {services.map((s, i) => {
              const isOpen = open === s.id
              return (
                <li key={s.id} data-reveal className="line-draw border-b border-[var(--line)]">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`svc-${s.id}`}
                    onClick={() => setOpen(isOpen ? null : s.id)}
                    className="group grid w-full cursor-pointer grid-cols-[2.5rem_1fr_auto] items-center gap-4 py-7 text-left md:grid-cols-[3.5rem_1fr_9rem_2rem]"
                  >
                    <span className="eyebrow">{String(i + 1).padStart(2, "0")}</span>
                    <span className={cn("text-[clamp(1.5rem,2.8vw,2.6rem)] font-medium leading-none tracking-[-0.04em] transition-colors duration-500", isOpen ? "text-[var(--bone)]" : "text-[var(--bone)]/70 group-hover:text-[var(--bone)]")}>
                      {s.title}
                    </span>
                    <span className="serif hidden text-2xl text-[var(--muted-foreground)] md:block">{s.price}</span>
                    <Plus className={cn("h-5 w-5 transition-transform duration-500", isOpen && "rotate-45 text-[var(--accent)]")} aria-hidden="true" />
                  </button>
                  <div
                    id={`svc-${s.id}`}
                    className="grid transition-[grid-template-rows] duration-700 [transition-timing-function:var(--ease-out)]"
                    style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
                  >
                    <div className="overflow-hidden">
                      <div className="grid gap-6 pb-8 pl-[2.5rem] md:grid-cols-[1fr_1fr] md:pl-[3.5rem]">
                        <p className="max-w-md text-base leading-7 text-[var(--muted-foreground)]">{s.description}</p>
                        <div>
                          <ul className="flex flex-wrap gap-2">
                            {s.features.map((f) => (
                              <li key={f} className="rounded-full border border-[var(--line)] px-3 py-1.5 text-xs text-[var(--bone)]/80">{f}</li>
                            ))}
                          </ul>
                          <div className="serif mt-5 text-3xl md:hidden">{s.price}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
