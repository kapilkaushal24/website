"use client"

import { useEffect, useRef, useState } from "react"

/**
 * Opening slate: a clapperboard that counts the hero's frames in, claps, and wipes up to reveal the lens.
 * Plays once per browser session; skipped for reduced motion. An inline script decides before first paint,
 * so returning visitors never see a flash of it.
 */
const SKIP_SCRIPT = `try{if(sessionStorage.getItem('rk-slate')||matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.dataset.slate='skip'}else{document.documentElement.classList.add('is-loading')}}catch(e){document.documentElement.dataset.slate='skip'}`

export function Slate() {
  const [phase, setPhase] = useState<"count" | "clap" | "out" | "gone">("count")
  const num = useRef<HTMLSpanElement>(null)
  const bar = useRef<HTMLSpanElement>(null)
  const [date, setDate] = useState("")

  useEffect(() => {
    const html = document.documentElement
    if (html.dataset.slate === "skip") { setPhase("gone"); return }
    setDate(new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(new Date()).toUpperCase())
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const t0 = performance.now()
    let loaded = (window as unknown as { __apertureProgress?: number }).__apertureProgress ?? 0
    const onP = (e: Event) => { loaded = (e as CustomEvent<number>).detail }
    window.addEventListener("aperture:progress", onP)
    let raf = 0, shown = 0
    const timers: number[] = []
    const tick = (now: number) => {
      const el = now - t0
      // never faster than ~1.1 s, never waits longer than ~4 s, otherwise follows real loading
      const time = Math.min(1, el / 1100)
      const load = Math.min(1, loaded / 0.35)
      const target = el > 4000 ? 1 : Math.min(time, Math.max(load, el > 2500 ? 0.9 : 0))
      shown += (target - shown) * 0.18
      if (target >= 1 && shown > 0.995) shown = 1
      const pct = Math.round(shown * 100)
      if (num.current) num.current.textContent = String(pct).padStart(3, "0")
      if (bar.current) bar.current.style.transform = `scaleX(${shown})`
      if (shown >= 1) {
        setPhase("clap")
        timers.push(window.setTimeout(() => {
          setPhase("out")
          html.classList.remove("is-loading")
          document.body.style.overflow = prevOverflow
          try { sessionStorage.setItem("rk-slate", "1") } catch {}
        }, 420))
        timers.push(window.setTimeout(() => setPhase("gone"), 1500))
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      timers.forEach(clearTimeout)
      window.removeEventListener("aperture:progress", onP)
      html.classList.remove("is-loading")
      document.body.style.overflow = prevOverflow
    }
  }, [])

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: SKIP_SCRIPT }} />
      {phase !== "gone" && (
        <div className={`slate force-dark ${phase === "out" ? "slate-out" : ""}`} role="status" aria-label="Loading the portfolio">
          <div className={`slate-board ${phase !== "count" ? "is-clapped" : ""}`}>
            <div className="slate-sticks" aria-hidden="true">
              <span className="slate-stick slate-stick-top" />
              <span className="slate-stick slate-stick-base" />
            </div>
            <div className="slate-body">
              <div className="slate-row slate-row-3">
                <div><span>Roll</span><b>A001</b></div>
                <div><span>Scene</span><b>01</b></div>
                <div><span>Take</span><b>26</b></div>
              </div>
              <div className="slate-row">
                <div className="slate-prod"><span>Production</span><b>Ranveer Kaushal · Portfolio</b></div>
              </div>
              <div className="slate-row slate-row-3">
                <div><span>Director</span><b>R. Kaushal</b></div>
                <div><span>Camera</span><b>RK Cine 35</b></div>
                <div><span>Date</span><b suppressHydrationWarning>{date || "—"}</b></div>
              </div>
              <div className="slate-foot">
                <span className="slate-count"><span ref={num}>000</span><i>%</i></span>
                <span className="slate-note">{phase === "count" ? "Loading frames" : "Action"}</span>
              </div>
              <span className="slate-bar"><span ref={bar} /></span>
            </div>
          </div>
          <span className="slate-flash" aria-hidden="true" />
        </div>
      )}
    </>
  )
}
