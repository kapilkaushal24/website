"use client"

import { useEffect } from "react"
import { startSmoothScroll, stopSmoothScroll } from "@/lib/smooth-scroll"

/** Turns on inertial wheel scrolling for the public site (mouse and trackpad only). */
export function SmoothScroll() {
  useEffect(() => {
    startSmoothScroll()
    return () => stopSmoothScroll()
  }, [])
  return null
}
