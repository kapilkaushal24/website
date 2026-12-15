"use client"

import { useState } from "react"

/** Before/after slider: the same frame as shot (LOG) and as graded. Drag the handle or use the arrow keys. */
export function GradeCompare({ before, after }: { before: string; after: string }) {
  const [pos, setPos] = useState(55)
  return (
    <figure className="panel p-2">
      <div className="viewfinder relative aspect-video select-none overflow-hidden bg-black">
        <img src={before} alt="Music video frame as shot, flat LOG" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
        <img
          src={after}
          alt="The same frame after the grade"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
          loading="lazy"
        />
        <span className="hud absolute left-4 top-4 z-[3] bg-accent px-2 py-1 text-[0.58rem] text-accent-foreground">Graded</span>
        <span className="hud absolute right-4 top-4 z-[3] bg-white/90 px-2 py-1 text-[0.58rem] text-black">LOG</span>
        <div className="pointer-events-none absolute inset-y-0 z-[2] w-[3px] -translate-x-1/2 bg-white shadow-[0_0_20px_rgb(0_0_0/60%)]" style={{ left: `${pos}%` }} aria-hidden="true">
          <span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-black">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor"><path d="M9 6l-6 6 6 6V6zm6 0v12l6-6-6-6z" /></svg>
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label="Compare the LOG footage with the graded frame"
          aria-valuetext={`${pos}% graded`}
          className="absolute inset-0 z-[4] h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
      <figcaption className="hud flex flex-wrap items-center justify-between gap-2 px-2 pb-1 pt-3 text-[0.6rem] text-muted-foreground">
        <span>Drag to grade · LOG-C → REC.709</span>
        <span className="text-[var(--vfx-cyan)]">LUT RK_TEAL-ORANGE_v2</span>
      </figcaption>
    </figure>
  )
}
