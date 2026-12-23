"use client"

import { useEffect, useState } from "react"
import { ArrowUp } from "lucide-react"
import { scrollToSection } from "@/lib/scroll"
import { smoothScrollTo } from "@/lib/smooth-scroll"
import type { PortfolioContent } from "@/lib/content/types"

const LINKS = [
  ["Home", "hero"], ["Work", "portfolio"], ["Lab", "lab"], ["Services", "services"], ["About", "about"], ["Reviews", "testimonials"], ["Contact", "contact"],
] as const

function useLocalTime() {
  const [t, setT] = useState("")
  useEffect(() => {
    const f = () => setT(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" }).format(new Date()))
    f()
    const id = setInterval(f, 30_000)
    return () => clearInterval(id)
  }, [])
  return t
}

/** The end card: a giant signature over the links. */
export function PremiumFooter({ contact }: { contact: PortfolioContent["contact"] }) {
  const time = useLocalTime()
  return (
    <footer className="force-dark relative overflow-hidden bg-black pt-24">
      <div className="wrap grid gap-12 pb-16 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="serif text-4xl leading-tight md:text-5xl">Have a story that needs <span className="serif-i text-[var(--accent)]">cutting?</span></p>
          {contact.email && (
            <a href={`mailto:${contact.email}`} className="mt-6 inline-block text-lg underline decoration-[var(--line)] underline-offset-[6px] hover:decoration-[var(--accent)]">
              {contact.email}
            </a>
          )}
        </div>
        <nav aria-label="Footer">
          <div className="eyebrow mb-4">Index</div>
          <ul className="space-y-2">
            {LINKS.map(([label, id]) => (
              <li key={id}><button onClick={() => scrollToSection(id)} className="cursor-pointer text-[var(--bone)]/75 transition-colors hover:text-[var(--bone)]">{label}</button></li>
            ))}
          </ul>
        </nav>
        <div>
          <div className="eyebrow mb-4">Elsewhere</div>
          <ul className="space-y-2">
            {contact.socials.map((s) => (
              <li key={s.label}><a href={s.href} target="_blank" rel="noopener noreferrer" className="text-[var(--bone)]/75 transition-colors hover:text-[var(--bone)]">{s.label} ↗</a></li>
            ))}
          </ul>
          <div className="eyebrow mt-8">{contact.location}{time && ` · ${time} IST`}</div>
        </div>
      </div>

      <div className="wrap" aria-hidden="true">
        <div className="select-none whitespace-nowrap text-center text-[21.5vw] font-medium leading-[0.78] tracking-[-0.07em] text-[var(--bone)]">
          Ranveer<span className="serif-i text-[var(--accent)]">.</span>
        </div>
      </div>

      <div className="wrap flex items-center justify-between gap-4 border-t border-[var(--line)] py-6">
        <span className="eyebrow">© {new Date().getFullYear()} Ranveer Kaushal · All frames reserved</span>
        <button onClick={() => smoothScrollTo(0)} className="eyebrow flex cursor-pointer items-center gap-2 transition-colors hover:text-[var(--bone)]" aria-label="Back to top">
          Top <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </footer>
  )
}
