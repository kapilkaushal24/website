"use client"

/**
 * Inertial smooth scrolling for mouse wheels and trackpads, in the spirit of Lenis, without a dependency.
 *
 * It keeps the page's native scroll position as the source of truth (sticky sections, IntersectionObserver and
 * scroll events all keep working): wheel input moves a target, and every frame the real scroll position eases
 * toward it. Keyboard, scrollbar dragging, touch and find-in-page stay native; when something else moves the page,
 * the target simply follows. Wheel events inside scrollable boxes (menus, dialogs, carousels) are left alone.
 */

type Listener = (s: { y: number; velocity: number; progress: number }) => void

class SmoothScroller {
  private target = 0
  private current = 0
  private lastSet = -1
  private raf = 0
  private lastT = 0
  private velocity = 0
  private anim: { from: number; to: number; start: number; dur: number } | null = null
  private listeners = new Set<Listener>()
  private stopped = false

  start() {
    document.documentElement.classList.add("has-smooth-scroll")
    this.current = this.target = window.scrollY
    window.addEventListener("wheel", this.onWheel, { passive: false })
    window.addEventListener("scroll", this.onScroll, { passive: true })
    window.addEventListener("resize", this.onResize, { passive: true })
  }

  destroy() {
    document.documentElement.classList.remove("has-smooth-scroll")
    window.removeEventListener("wheel", this.onWheel)
    window.removeEventListener("scroll", this.onScroll)
    window.removeEventListener("resize", this.onResize)
    cancelAnimationFrame(this.raf)
    this.raf = 0
  }

  /** Pause wheel smoothing (e.g. while a modal locks the page). */
  setStopped(v: boolean) {
    this.stopped = v
    if (v) {
      this.anim = null
      this.target = this.current = window.scrollY
    }
  }

  on(fn: Listener) {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }

  /** Eased programmatic scroll (used by the menu, the timeline and every in-page link). */
  scrollTo(y: number, duration = 1.2) {
    const to = Math.max(0, Math.min(this.max(), y))
    const from = window.scrollY
    const dist = Math.abs(to - from)
    // short hops are quicker, long jumps cap out so they never drag
    const dur = Math.min(duration, 0.45 + dist / 4000) * 1000
    this.anim = { from, to, start: performance.now(), dur }
    this.target = to
    this.kick()
  }

  private max() {
    return document.documentElement.scrollHeight - window.innerHeight
  }

  private onResize = () => {
    this.target = Math.max(0, Math.min(this.max(), this.target))
  }

  private onScroll = () => {
    // a scroll we did not cause (keys, scrollbar, touch, anchor): follow it
    if (Math.abs(window.scrollY - this.lastSet) > 2 && !this.raf) {
      this.current = this.target = window.scrollY
    }
    this.emit()
  }

  private onWheel = (e: WheelEvent) => {
    if (this.stopped || e.ctrlKey || e.defaultPrevented) return
    if (document.body.style.overflow === "hidden") return
    const dy = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY
    if (Math.abs(e.deltaX) > Math.abs(dy)) return
    if (scrollableAncestor(e.target as Element | null, dy)) return
    e.preventDefault()
    if (this.anim) {
      this.anim = null
      this.current = window.scrollY
      this.target = this.current
    }
    if (!this.raf) this.current = this.target = window.scrollY
    this.target = Math.max(0, Math.min(this.max(), this.target + dy))
    this.kick()
  }

  private kick() {
    if (!this.raf) {
      this.lastSet = Math.round(window.scrollY)
      this.lastT = performance.now()
      this.raf = requestAnimationFrame(this.frame)
    }
  }

  private frame = (now: number) => {
    const dt = Math.min(200, Math.max(1, now - this.lastT))
    this.lastT = now
    // something else moved the page since our last frame (keys, scrollbar, a script): hand control back
    if (this.lastSet >= 0 && Math.abs(window.scrollY - this.lastSet) > 2) {
      this.anim = null
      this.current = this.target = window.scrollY
      this.lastSet = -1
      this.raf = 0
      this.velocity = 0
      this.emit()
      return
    }
    const prev = this.current
    if (this.anim) {
      const k = Math.min(1, (now - this.anim.start) / this.anim.dur)
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2
      this.current = this.anim.from + (this.anim.to - this.anim.from) * e
      if (k >= 1) this.anim = null
    } else {
      // frame-rate independent ease toward the target
      const f = 1 - Math.pow(1 - 0.1, dt / 16.67)
      this.current += (this.target - this.current) * f
    }
    this.velocity = (this.current - prev) / dt
    const done = !this.anim && Math.abs(this.target - this.current) < 0.4
    if (done) this.current = this.target
    this.lastSet = Math.round(this.current)
    window.scrollTo(0, this.current)
    if (done) {
      this.velocity = 0
      this.raf = 0
      this.emit()
      return
    }
    this.raf = requestAnimationFrame(this.frame)
  }

  private emit() {
    const max = this.max()
    const s = { y: window.scrollY, velocity: this.velocity, progress: max > 0 ? window.scrollY / max : 0 }
    this.listeners.forEach((l) => l(s))
  }
}

function scrollableAncestor(el: Element | null, dy: number) {
  while (el && el !== document.body && el !== document.documentElement) {
    if (el instanceof HTMLElement) {
      const st = getComputedStyle(el)
      const oy = st.overflowY
      if ((oy === "auto" || oy === "scroll") && el.scrollHeight > el.clientHeight + 1) {
        if ((dy < 0 && el.scrollTop > 0) || (dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1)) return true
      }
      if (el.dataset.lenisPrevent !== undefined) return true
    }
    el = el.parentElement
  }
  return false
}

let instance: SmoothScroller | null = null

export function startSmoothScroll() {
  if (instance || typeof window === "undefined") return instance
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches
  if (reduced || !fine) return null
  instance = new SmoothScroller()
  instance.start()
  return instance
}

export function stopSmoothScroll() {
  instance?.destroy()
  instance = null
}

export function getSmoothScroll() {
  return instance
}

/** Scroll to a y position, smoothly when the scroller runs, otherwise with the browser's own smooth scroll. */
export function smoothScrollTo(y: number) {
  if (instance) instance.scrollTo(y)
  else window.scrollTo({ top: y, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })
}
