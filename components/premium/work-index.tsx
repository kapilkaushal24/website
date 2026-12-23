"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowUpRight, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { ProjectPlayer, getSource, getThumbnail } from "@/components/portfolio"
import type { Project, WorkItem } from "@/lib/content/types"

/**
 * Selected work as an editorial index: big type rows, a floating still that follows the pointer on desktop,
 * stills inline on touch screens, a category filter and a fullscreen viewer.
 */
export function WorkIndex({ projects, categories: categoryList, workHistory }: { projects: Project[]; categories: string[]; workHistory: WorkItem[] }) {
  const categories = ["All", ...categoryList.filter((c) => projects.some((p) => p.category === c))]
  const [cat, setCat] = useState("All")
  const [open, setOpen] = useState<Project | null>(null)
  const [hover, setHover] = useState<number | null>(null)
  const list = cat === "All" ? projects : projects.filter((p) => p.category === cat)
  const float = useRef<HTMLDivElement>(null)
  const area = useRef<HTMLDivElement>(null)
  const lastTrigger = useRef<HTMLElement | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  // floating preview follows the pointer with a little lag
  useEffect(() => {
    const el = float.current, box = area.current
    if (!el || !box || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return
    let x = 0, y = 0, fx = 0, fy = 0, raf = 0, first = true
    const tick = () => {
      fx += (x - fx) * 0.14
      fy += (y - fy) * 0.14
      const r = box.getBoundingClientRect()
      el.style.transform = `translate3d(${fx - r.left}px, ${fy - r.top}px, 0) translate(-50%, -50%) rotate(${(x - fx) * 0.03}deg)`
      raf = Math.abs(x - fx) + Math.abs(y - fy) > 0.3 ? requestAnimationFrame(tick) : 0
    }
    // only animate while the pointer is over the list and the still is catching up
    const move = (e: PointerEvent) => {
      x = e.clientX
      y = e.clientY
      if (first) { fx = x; fy = y; first = false }
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const leave = () => { first = true }
    box.addEventListener("pointermove", move, { passive: true })
    box.addEventListener("pointerleave", leave)
    return () => { box.removeEventListener("pointermove", move); box.removeEventListener("pointerleave", leave); cancelAnimationFrame(raf) }
  }, [])

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close() }
    window.addEventListener("keydown", onKey)
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const close = () => { setOpen(null); lastTrigger.current?.focus() }

  return (
    <section id="portfolio" className="relative bg-[var(--ink)] py-28 md:py-40">
      <div className="wrap">
        <div className="eyebrow mb-10 flex items-center gap-4">
          <span className="text-[var(--accent)]">(02)</span> Selected work
          <span className="h-px flex-1 bg-[var(--line)]" />
          <span>{String(projects.length).padStart(2, "0")} titles</span>
        </div>

        <div className="mb-16 grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-end" data-reveal>
          <h2 className="display-sm">
            <span className="mask"><span>The work,</span></span>
            <span className="mask"><span style={{ transitionDelay: "90ms" }}><span className="serif-i">frame</span> by frame.</span></span>
          </h2>
          <div className="fade-up max-w-md text-base leading-7 text-[var(--muted-foreground)] lg:justify-self-end">
            YouTube edits, brand films, music videos and VFX breakdowns. Open any title to play it.
          </div>
        </div>

        <div role="group" aria-label="Filter work by category" className="mb-6 flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              aria-pressed={cat === c}
              className={cn(
                "h-9 cursor-pointer rounded-full border px-4 text-xs tracking-wide transition-colors duration-300",
                cat === c ? "border-[var(--bone)] bg-[var(--bone)] text-[var(--ink)]" : "border-[var(--line)] text-[var(--muted-foreground)] hover:border-[var(--line-strong)] hover:text-[var(--bone)]",
              )}
            >
              {c}
            </button>
          ))}
        </div>

        <div ref={area} className="relative" onPointerLeave={() => setHover(null)}>
          <ul className="work-list border-t border-[var(--line)]">
            {list.map((p, i) => (
              <li key={p.id} data-reveal className="line-draw border-b border-[var(--line)]">
                <button
                  type="button"
                  data-cursor="Play"
                  onPointerEnter={() => setHover(i)}
                  onFocus={() => setHover(i)}
                  onClick={(e) => { lastTrigger.current = e.currentTarget; setOpen(p) }}
                  className="work-row group grid w-full cursor-pointer grid-cols-[2.5rem_1fr_auto] items-center gap-4 py-6 text-left md:grid-cols-[4rem_1fr_12rem_10rem_2rem] md:gap-6 md:py-8"
                >
                  <span className="eyebrow self-start pt-2 md:self-center md:pt-0">{String(i + 1).padStart(2, "0")}</span>
                  <span className="min-w-0">
                    <img src={getThumbnail(p)} alt="" loading="lazy" className="mb-4 aspect-video w-full rounded-sm object-cover md:hidden" />
                    <span className="block text-[clamp(1.6rem,3.6vw,3.4rem)] font-medium leading-[1] tracking-[-0.04em] transition-transform duration-700 [transition-timing-function:var(--ease-out)] md:group-hover:translate-x-4">
                      {p.title}
                    </span>
                    <span className="mt-2 block text-sm text-[var(--muted-foreground)] md:hidden">{p.category} · {p.client}</span>
                  </span>
                  <span className="hidden text-sm text-[var(--muted-foreground)] md:block">{p.client}</span>
                  <span className="eyebrow hidden md:block">{p.category}</span>
                  <ArrowUpRight className="h-5 w-5 self-start text-[var(--muted-foreground)] transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[var(--accent)] md:self-center" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>

          {/* floating still (desktop only) */}
          <div
            ref={float}
            className="pointer-events-none absolute left-0 top-0 z-10 hidden aspect-[16/10] w-[26rem] overflow-hidden rounded-sm md:block"
            style={{ opacity: hover === null ? 0 : 1, transition: "opacity .4s var(--ease-out)" }}
            aria-hidden="true"
          >
            {list.map((p, i) => (
              <img
                key={p.id}
                src={getThumbnail(p)}
                alt=""
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover"
                style={{ opacity: hover === i ? 1 : 0, transform: hover === i ? "scale(1)" : "scale(1.12)", transition: "opacity .5s var(--ease-out), transform .9s var(--ease-out)" }}
              />
            ))}
            {hover !== null && list[hover] && (
              <span className="eyebrow absolute bottom-3 left-3 rounded-full bg-black/60 px-3 py-1.5 text-white backdrop-blur">
                {getSource(list[hover].videoUrl)}
              </span>
            )}
          </div>
        </div>

        {/* Experience */}
        {workHistory.length > 0 && (
          <div className="mt-28 grid gap-10 lg:grid-cols-[1fr_2fr]" data-reveal>
            <div>
              <div className="eyebrow mb-4">Experience</div>
              <p className="serif text-4xl leading-tight md:text-5xl">Where the hours went.</p>
            </div>
            <ol className="border-t border-[var(--line)]">
              {workHistory.map((w, i) => (
                <li key={w.id} className="fade-up grid gap-2 border-b border-[var(--line)] py-6 md:grid-cols-[12rem_1fr]" style={{ transitionDelay: `${i * 90}ms` }}>
                  <span className="eyebrow pt-1">{w.period}</span>
                  <div>
                    <div className="text-xl font-medium tracking-tight">{w.role} <span className="text-[var(--muted-foreground)]">· {w.company}</span></div>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted-foreground)]">{w.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>

      {open && (
        <div className="force-dark fixed inset-0 z-[90] flex flex-col bg-black/95 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={open.title}>
          <div className="wrap flex items-center justify-between gap-6 py-5">
            <div className="min-w-0">
              <div className="eyebrow">{open.category} · {open.client}</div>
              <div className="truncate text-xl font-medium tracking-tight md:text-2xl">{open.title}</div>
            </div>
            <button ref={closeRef} onClick={close} className="pill shrink-0" aria-label="Close viewer">
              Close <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="wrap flex min-h-0 flex-1 items-center pb-6">
            <div className="relative aspect-video max-h-full w-full overflow-hidden bg-black">
              <ProjectPlayer project={open} />
            </div>
          </div>
          {open.description && <p className="wrap pb-8 text-sm leading-6 text-[var(--muted-foreground)] md:max-w-3xl">{open.description}</p>}
        </div>
      )}
    </section>
  )
}
