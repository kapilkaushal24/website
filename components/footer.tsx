"use client"

import { scrollToSection } from "@/lib/scroll"
import { Mail, Phone, MapPin, ArrowUp, ArrowUpRight } from "lucide-react"
import { Icon, SOCIAL_ICONS } from "@/lib/content/icons"
import type { PortfolioContent } from "@/lib/content/types"

const quickLinks = [
  { label: "Home", href: "#hero" },
  { label: "Portfolio", href: "#portfolio" },
  { label: "Services", href: "#services" },
  { label: "About", href: "#about" },
  { label: "Testimonials", href: "#testimonials" },
  { label: "Contact", href: "#contact" },
]

export function Footer({ contact, services }: { contact: PortfolioContent["contact"]; services: string[] }) {
  const socialLinks = contact.socials
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-[#050507]">
      <div className="site-container">
        {/* Big end-card CTA */}
        <div className="border-b border-white/10 py-16 md:py-24">
          <div className="hud mb-6 flex items-center gap-2 text-muted-foreground">
            <span className="rec-dot" aria-hidden="true" /> Available for new projects
          </div>
          <button
            onClick={() => scrollToSection("contact")}
            className="group block cursor-pointer text-left"
            aria-label="Start a project, go to the contact form"
          >
            <span className="block text-[clamp(3rem,11vw,10rem)] font-black uppercase leading-[0.85] tracking-[-0.05em] text-foreground transition-colors group-hover:text-accent">
              Roll camera.
            </span>
            <span className="text-outline mt-2 flex items-center gap-4 text-[clamp(3rem,11vw,10rem)] font-black uppercase leading-[0.85] tracking-[-0.05em]">
              Let&apos;s talk
              <ArrowUpRight className="h-[0.7em] w-[0.7em] text-accent transition-transform duration-300 group-hover:-translate-y-2 group-hover:translate-x-2" aria-hidden="true" />
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:gap-8">
          <div>
            <div className="mb-4 text-xl font-extrabold uppercase tracking-tight text-foreground">
              Ranveer<span className="text-accent">.vfx</span>
            </div>
            <p className="mb-6 max-w-xs text-sm leading-6 text-muted-foreground">
              Video editor and VFX artist cutting stories that people watch to the end.
            </p>
            <div className="flex flex-wrap gap-2">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-11 w-11 items-center justify-center border border-white/10 text-muted-foreground transition-colors duration-200 hover:border-accent hover:text-accent"
                  aria-label={social.label}
                >
                  <Icon name={social.platform} set={SOCIAL_ICONS} className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="hud mb-5 text-muted-foreground">Navigate</h3>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <button
                    onClick={() => scrollToSection(link.href)}
                    className="cursor-pointer text-left text-foreground transition-colors duration-200 hover:text-accent"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="hud mb-5 text-muted-foreground">Services</h3>
            <ul className="space-y-3">
              {services.map((service) => (
                <li key={service} className="text-foreground/80">
                  {service}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="hud mb-5 text-muted-foreground">Contact</h3>
            <div className="space-y-1">
              <a href={`mailto:${contact.email}`} className="flex items-center gap-3 border-b border-white/5 py-3 text-sm text-foreground/80 transition-colors hover:text-accent">
                <Mail className="h-4 w-4 text-accent" aria-hidden="true" />
                <span className="break-all">{contact.email}</span>
              </a>
              <a href={`tel:${contact.phone.replace(/[^+\d]/g, "")}`} className="flex items-center gap-3 border-b border-white/5 py-3 text-sm text-foreground/80 transition-colors hover:text-accent">
                <Phone className="h-4 w-4 text-accent" aria-hidden="true" />
                <span>{contact.phone}</span>
              </a>
              <div className="flex items-center gap-3 py-3 text-sm text-foreground/80">
                <MapPin className="h-4 w-4 text-accent" aria-hidden="true" /> {contact.location}
              </div>
            </div>
          </div>
        </div>

        <div className="hud flex flex-col items-start justify-between gap-4 border-t border-white/10 py-6 text-[0.62rem] text-muted-foreground md:flex-row md:items-center">
          <div>© {new Date().getFullYear()} Ranveer Kaushal · All frames reserved</div>
          <button
            onClick={scrollToTop}
            className="flex cursor-pointer items-center gap-2 border border-white/10 px-3 py-2 transition-colors hover:border-accent hover:text-accent"
            aria-label="Back to top"
          >
            Back to top <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  )
}
