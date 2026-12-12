import type { PortfolioContent } from "@/lib/content/types"

/** Endless strip of tools and disciplines, like a title crawl between sections. */
export function ToolMarquee({ items }: { items: PortfolioContent["marquee"] }) {
  if (!items.length) return null
  const row = [...items, ...items]
  return (
    <div className="marquee-wrap relative overflow-hidden border-y border-white/10 bg-accent py-4 text-accent-foreground" aria-label="Tools and skills">
      <ul className="sr-only">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <div className="marquee" aria-hidden="true">
        {row.map((item, i) => (
          <span key={i} className="flex items-center gap-6 pr-6 text-xl font-black uppercase tracking-tight sm:text-2xl">
            {item}
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor"><path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" /></svg>
          </span>
        ))}
      </div>
    </div>
  )
}
