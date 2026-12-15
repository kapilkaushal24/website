import type { PortfolioContent } from "@/lib/content/types"

/** Endless strip of tools and disciplines, like a title crawl between sections. */
export function ToolMarquee({ items }: { items: PortfolioContent["marquee"] }) {
  if (!items.length) return null
  const row = [...items, ...items]
  return (
    <div className="marquee-wrap relative overflow-hidden border-y border-[var(--line)] bg-[var(--ink)] py-8 text-[var(--bone)]" aria-label="Tools and skills">
      <ul className="sr-only">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <div className="marquee marquee-slow" aria-hidden="true">
        {row.map((item, i) => (
          <span key={i} className="flex items-center gap-10 pr-10 text-4xl tracking-tight sm:text-6xl">
            <span className={i % 2 ? "serif-i text-[var(--bone)]/55" : "font-medium tracking-[-0.04em]"}>{item}</span>
            <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
          </span>
        ))}
      </div>
    </div>
  )
}
