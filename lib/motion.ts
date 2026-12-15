"use client"

import { useEffect, useRef, useState, type RefObject } from "react"

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const seg = (x: number, a: number, b: number) => clamp((x - a) / (b - a))
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3)

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    setReduced(mq.matches)
    const on = () => setReduced(mq.matches)
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])
  return reduced
}

/**
 * Calls onProgress(p) every animation frame while the page scrolls, where p runs 0 → 1 as the element's top moves
 * from the top of the viewport to (element height − viewport height) above it: the progress through a sticky track.
 */
export function useStickyProgress(ref: RefObject<HTMLElement | null>, onProgress: (p: number) => void) {
  const cb = useRef(onProgress)
  cb.current = onProgress
  useInViewFrame(ref, () => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const span = Math.max(1, r.height - window.innerHeight)
    return clamp(-r.top / span)
  }, (p) => cb.current(p))
}

/**
 * Runs measure() once per animation frame, but only while the element is near the viewport, and calls apply()
 * only when the measured value changes. Keeps off-screen sections from costing anything per frame.
 */
export function useInViewFrame(
  ref: RefObject<HTMLElement | null>,
  measure: () => number | undefined,
  apply: (v: number) => void,
) {
  const m = useRef(measure)
  const a = useRef(apply)
  m.current = measure
  a.current = apply
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    let last = NaN
    let inView = false
    const tick = () => {
      raf = 0
      if (!inView) return
      const v = m.current()
      if (v !== undefined && v !== last) {
        last = v
        a.current(v)
      }
      raf = requestAnimationFrame(tick)
    }
    const io = new IntersectionObserver(
      ([e]) => {
        inView = e.isIntersecting
        if (inView && !raf) raf = requestAnimationFrame(tick)
        // settle on the final state when it leaves (fast scrolls can skip the last frames)
        if (!inView) {
          const v = m.current()
          if (v !== undefined && v !== last) {
            last = v
            a.current(v)
          }
        }
      },
      { rootMargin: "200px 0px" },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      if (raf) cancelAnimationFrame(raf)
    }
  }, [ref])
}

/** Adds .is-in to every [data-reveal] element the first time it enters the viewport, including ones rendered later. */
export function useRevealAll() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in")
            io.unobserve(e.target)
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    )
    const scan = () => document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)").forEach((el) => io.observe(el))
    scan()
    const mo = new MutationObserver(scan)
    mo.observe(document.body, { childList: true, subtree: true })
    return () => {
      io.disconnect()
      mo.disconnect()
    }
  }, [])
}
