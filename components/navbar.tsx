"use client"

import { useState, useEffect } from "react"
import { ArrowUpRight, Menu, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { scrollToSection } from "@/lib/scroll"
import { Timecode } from "@/components/timecode"

const navigationLinks = [
  { name: "Home", id: "hero" },
  { name: "Work", id: "portfolio" },
  { name: "Lab", id: "lab" },
  { name: "Services", id: "services" },
  { name: "About", id: "about" },
  { name: "Reviews", id: "testimonials" },
  { name: "Contact", id: "contact" },
]

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState("hero")

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40)
      let current = "hero"
      for (const item of navigationLinks) {
        const section = document.getElementById(item.id)
        if (section && section.getBoundingClientRect().top <= 140) current = item.id
      }
      setActiveSection(current)
    }
    window.addEventListener("scroll", handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const go = (id: string) => {
    scrollToSection(id)
    setIsMobileMenuOpen(false)
  }

  return (
    <nav
      aria-label="Main"
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300",
        isScrolled ? "border-white/10 bg-[#07070a]/85 backdrop-blur-xl" : "border-transparent bg-transparent",
      )}
    >
      <div className="site-container flex h-[72px] items-center justify-between gap-4">
        <button onClick={() => go("hero")} className="group flex shrink-0 cursor-pointer items-center gap-3" aria-label="ranveer.vfx, back to top">
          <span className="relative flex h-9 w-9 items-center justify-center border border-white/20 bg-white/[0.03]" aria-hidden="true">
            <span className="rec-dot" />
          </span>
          <span className="text-lg font-extrabold uppercase tracking-tight text-foreground">
            Ranveer<span className="text-accent">.vfx</span>
          </span>
        </button>

        <div className="hidden items-center gap-7 lg:flex">
          {navigationLinks.map((item, i) => (
            <button
              key={item.id}
              onClick={() => go(item.id)}
              aria-current={activeSection === item.id ? "true" : undefined}
              className={cn("nav-link hud flex cursor-pointer items-center gap-1.5 py-2", activeSection === item.id && "nav-link-active")}
            >
              <span className="nav-index text-muted-foreground/60">{String(i).padStart(2, "0")}</span>
              {item.name}
            </button>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <div className="hud hidden items-center gap-2 border border-white/10 px-3 py-2 text-muted-foreground xl:flex" aria-hidden="true">
            <span className="text-accent">TC</span>
            <Timecode />
          </div>
          <button
            onClick={() => go("contact")}
            className="hud hidden h-10 cursor-pointer items-center gap-2 bg-accent px-4 font-bold text-accent-foreground transition-transform duration-200 hover:-translate-y-0.5 sm:inline-flex"
          >
            Let&apos;s Talk <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            className="flex h-11 w-11 cursor-pointer items-center justify-center border border-white/15 text-foreground transition-colors hover:border-accent hover:text-accent lg:hidden"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-menu"
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div id="mobile-menu" className="border-t border-white/10 bg-[#07070a]/95 pb-6 pt-2 backdrop-blur-xl lg:hidden">
          <div className="site-container flex flex-col">
            {navigationLinks.map((item, i) => (
              <button
                key={item.id}
                onClick={() => go(item.id)}
                className="flex cursor-pointer items-baseline gap-3 border-b border-white/5 py-4 text-left text-2xl font-extrabold uppercase tracking-tight text-foreground"
              >
                <span className="hud text-accent">{String(i).padStart(2, "0")}</span>
                {item.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </nav>
  )
}
