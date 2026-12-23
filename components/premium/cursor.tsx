"use client"

import { useEffect, useRef } from "react"
import { useRevealAll } from "@/lib/motion"

/**
 * A two-part cursor (dot + trailing ring) for mouse users. Any element with data-cursor="Play" grows the ring into a
 * label. Touch devices and reduced-motion users keep the system cursor. Also runs the page-wide [data-reveal] observer.
 *
 * Kept light on purpose: the loop only runs while the ring is catching up, only transforms are written per frame,
 * the label is re-checked on scroll (not just on mouse move), and the cursor hides over iframes (video players)
 * and when the window loses focus, where it would otherwise freeze at the edge.
 */
export function Cursor() {
  useRevealAll()
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const d = dot.current, r = ring.current, lb = label.current
    if (!fine || reduced || !d || !r || !lb) return
    document.documentElement.classList.add("has-cursor")

    let x = -100, y = -100, rx = x, ry = y, raf = 0, visible = false, lastText = "", lastT = 0

    const show = (on: boolean) => {
      if (visible === on) return
      visible = on
      d.style.opacity = on ? "1" : "0"
      r.style.opacity = on ? "1" : "0"
    }

    const setLabelFrom = (el: Element | null) => {
      const t = el?.closest<HTMLElement>("[data-cursor]")
      const text = t?.dataset.cursor ?? ""
      if (text === lastText) return
      lastText = text
      lb.textContent = text
      r.classList.toggle("is-label", !!text)
    }

    const frame = (now: number) => {
      // frame-rate independent easing, so a slow frame doesn't make the ring jump or crawl
      const dt = Math.min(64, now - (lastT || now))
      lastT = now
      const k = 1 - Math.pow(1 - 0.2, Math.max(1, dt) / 16.67)
      rx += (x - rx) * k
      ry += (y - ry) * k
      if (Math.abs(x - rx) > 0.15 || Math.abs(y - ry) > 0.15) {
        r.style.transform = `translate3d(${rx}px, ${ry}px, 0)`
        raf = requestAnimationFrame(frame)
      } else {
        rx = x
        ry = y
        r.style.transform = `translate3d(${x}px, ${y}px, 0)`
        raf = 0
        lastT = 0
      }
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame) }

    const move = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== "mouse") return
      x = e.clientX
      y = e.clientY
      if (!visible) { rx = x; ry = y; show(true) }
      d.style.transform = `translate3d(${x}px, ${y}px, 0)`
      setLabelFrom(e.target as Element)
      magnet(e.target as Element)
      kick()
    }
    // buttons marked data-magnetic lean toward the pointer and spring back when it leaves
    let mag: HTMLElement | null = null
    const magnet = (el: Element | null) => {
      const m = el?.closest<HTMLElement>("[data-magnetic]") ?? null
      if (mag && mag !== m) mag.style.transform = ""
      mag = m
      if (!m) return
      const r = m.getBoundingClientRect()
      const dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2)
      m.style.transform = `translate3d(${dx * 0.28}px, ${dy * 0.34}px, 0)`
    }
    // content moves under a still mouse while scrolling: re-check what is under it
    let scrollQueued = false
    const scroll = () => {
      if (!visible || scrollQueued) return
      scrollQueued = true
      requestAnimationFrame(() => { scrollQueued = false; setLabelFrom(document.elementFromPoint(x, y)) })
    }
    const out = (e: MouseEvent) => { if (!e.relatedTarget) { show(false); magnet(null) } }
    const over = (e: MouseEvent) => { if ((e.target as Element)?.tagName === "IFRAME") show(false) }
    const blur = () => show(false)
    const down = () => r.classList.add("is-press")
    const up = () => r.classList.remove("is-press")

    window.addEventListener("pointermove", move, { passive: true })
    window.addEventListener("scroll", scroll, { passive: true })
    document.addEventListener("mouseout", out)
    document.addEventListener("mouseover", over)
    window.addEventListener("blur", blur)
    window.addEventListener("pointerdown", down, { passive: true })
    window.addEventListener("pointerup", up, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("pointermove", move)
      window.removeEventListener("scroll", scroll)
      document.removeEventListener("mouseout", out)
      document.removeEventListener("mouseover", over)
      window.removeEventListener("blur", blur)
      window.removeEventListener("pointerdown", down)
      window.removeEventListener("pointerup", up)
      document.documentElement.classList.remove("has-cursor")
    }
  }, [])

  return (
    <>
      <div ref={dot} className="cursor-dot" style={{ opacity: 0 }} aria-hidden="true" />
      <div ref={ring} className="cursor-ring" style={{ opacity: 0 }} aria-hidden="true">
        <span className="ring-shape" />
        <span ref={label} className="ring-label" />
      </div>
    </>
  )
}
