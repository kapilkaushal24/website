"use client"

import { useEffect, useRef, useState } from "react"
import { scrollToSection } from "@/lib/scroll"
import { ThemeSegment, ThemeToggle } from "@/components/premium/theme-toggle"
import { cn } from "@/lib/utils"
import type { PortfolioContent } from "@/lib/content/types"

const LINKS = [
  { name: "Home", id: "hero" },
  { name: "Work", id: "portfolio" },
  { name: "Lab", id: "lab" },
  { name: "Services", id: "services" },
  { name: "About", id: "about" },
  { name: "Reviews", id: "testimonials" },
  { name: "Contact", id: "contact" },
]

/** A quiet bar (wordmark, current section, menu) and a fullscreen index menu. */
export function PremiumNavbar({ contact }: { contact?: PortfolioContent["contact"] }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState("hero")
  const [hidden, setHidden] = useState(false)
  const menuBtn = useRef<HTMLButtonElement>(null)
  const firstLink = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    let lastY = window.scrollY
    const on = () => {
      const y = window.scrollY
      let cur = "hero"
      for (const l of LINKS) {
        const s = document.getElementById(l.id)
        if (s && s.getBoundingClientRect().top <= 140) cur = l.id
      }
      setActive(cur)
      setHidden(y > lastY && y > 400)
      lastY = y
    }
    window.addEventListener("scroll", on, { passive: true })
    on()
    return () => window.removeEventListener("scroll", on)
  }, [])

  useEffect(() => {
    if (!open) return
    firstLink.current?.focus()
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); menuBtn.current?.focus() } }
    window.addEventListener("keydown", key)
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", key) }
  }, [open])

  const go = (id: string) => {
    setOpen(false)
    // let the menu close and restore scrolling first
    requestAnimationFrame(() => scrollToSection(id, id === "hero" ? 0 : 24))
  }
  const current = LINKS.find((l) => l.id === active)?.name ?? "Home"

  return (
    <>
      <nav
        aria-label="Main"
        className={cn(
          "fixed inset-x-0 top-0 z-50 mix-blend-difference transition-transform duration-700 [transition-timing-function:var(--ease-out)]",
          hidden && !open && "-translate-y-full",
        )}
      >
        <div className="wrap flex h-20 items-center justify-between gap-4 text-white">
          <button onClick={() => go("hero")} className="cursor-pointer text-lg font-medium tracking-[-0.03em]" aria-label="Ranveer Kaushal, back to top">
            Ranveer<span className="serif-i">.vfx</span>
          </button>
          <span className="eyebrow hidden text-white/70 md:block" aria-live="polite">{current}</span>
          <div className="flex items-center gap-5">
          <ThemeToggle />
          <button
            data-magnetic
            ref={menuBtn}
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="site-menu"
            className="flex cursor-pointer items-center gap-3 text-sm"
          >
            <span>{open ? "Close" : "Menu"}</span>
            <span className="relative block h-3 w-6" aria-hidden="true">
              <span className={cn("absolute left-0 top-0 h-px w-full bg-white transition-transform duration-500", open && "translate-y-[6px] rotate-45")} />
              <span className={cn("absolute bottom-0 left-0 h-px w-full bg-white transition-transform duration-500", open && "-translate-y-[5px] -rotate-45")} />
            </span>
          </button>
          </div>
        </div>
      </nav>

      <div
        id="site-menu"
        className={cn(
          "fixed inset-0 z-40 flex flex-col bg-[var(--panel)] text-[var(--bone)] transition-[clip-path] duration-[900ms] [transition-timing-function:var(--ease-io)]",
          open ? "visible" : "invisible delay-[900ms]",
        )}
        style={{ clipPath: open ? "circle(150% at 100% 0)" : "circle(0% at 100% 0)" }}
        aria-hidden={!open}
      >
        <div className="wrap grid min-h-0 flex-1 gap-10 overflow-y-auto pb-10 pt-24 md:grid-cols-[1.5fr_1fr] md:items-center md:pt-20">
          <ul>
            {LINKS.map((l, i) => (
              <li key={l.id} className="overflow-hidden">
                <button
                  ref={i === 0 ? firstLink : undefined}
                  onClick={() => go(l.id)}
                  tabIndex={open ? 0 : -1}
                  className="group flex w-full cursor-pointer items-baseline gap-5 py-[0.35vh] text-left text-[clamp(2rem,min(7vw,8.6vh),6rem)] font-medium leading-[1.02] tracking-[-0.05em]"
                  style={{ transform: open ? "none" : "translateY(100%)", transition: `transform .9s var(--ease-out) ${open ? 200 + i * 50 : 0}ms` }}
                >
                  <span className="eyebrow w-6 shrink-0">{String(i + 1).padStart(2, "0")}</span>
                  <span className="transition-[transform,color] duration-500 [transition-timing-function:var(--ease-out)] group-hover:translate-x-4 group-hover:text-[var(--accent)] group-focus-visible:text-[var(--accent)]">
                    {l.id === active ? <span className="serif-i">{l.name}</span> : l.name}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <div className="space-y-8 border-t border-[var(--line)] pt-8 md:border-l md:border-t-0 md:pl-10 md:pt-0" style={{ opacity: open ? 1 : 0, transition: `opacity .8s var(--ease-out) ${open ? 500 : 0}ms` }}>
            {contact?.email && (
              <div>
                <div className="eyebrow mb-2">Start a project</div>
                <a href={`mailto:${contact.email}`} tabIndex={open ? 0 : -1} className="break-all text-xl tracking-tight underline decoration-[var(--line)] underline-offset-[6px] hover:decoration-[var(--accent)] md:text-2xl">{contact.email}</a>
              </div>
            )}
            {contact?.phone && (
              <div>
                <div className="eyebrow mb-2">Phone</div>
                <a href={`tel:${contact.phone.replace(/[^+\d]/g, "")}`} tabIndex={open ? 0 : -1} className="text-xl tracking-tight">{contact.phone}</a>
              </div>
            )}
            {!!contact?.socials.length && (
              <div>
                <div className="eyebrow mb-3">Elsewhere</div>
                <ul className="flex flex-wrap gap-x-5 gap-y-2">
                  {contact.socials.map((so) => (
                    <li key={so.label}><a href={so.href} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1} className="text-[var(--bone)]/75 transition-colors hover:text-[var(--bone)]">{so.label} ↗</a></li>
                  ))}
                </ul>
              </div>
            )}
            <div>
              <div className="eyebrow mb-3">Theme</div>
              <ThemeSegment tabIndex={open ? 0 : -1} />
            </div>
            <button onClick={() => go("contact")} tabIndex={open ? 0 : -1} data-magnetic className="pill pill-solid">Book a project</button>
          </div>
        </div>
        <div className="wrap eyebrow flex shrink-0 justify-between gap-4 border-t border-[var(--line)] py-5">
          <span>Video editor · VFX artist</span>
          <span>{contact?.location ?? "Available for projects"}</span>
        </div>
      </div>
    </>
  )
}
