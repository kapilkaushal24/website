import type { MotionLabItem, Showreel } from "./types"

/** Fallbacks for content saved before the showreel and Motion Lab existed. */
export const DEFAULT_SHOWREEL: Showreel = {
  src: "/reel/showreel-2026.mp4",
  poster: "/reel/showreel-poster.jpg",
}

/** The showreel's sections, in seconds. They drive the hero timeline (V1 clips) and its jump-to buttons. */
export const REEL_SECTIONS = [
  { label: "LEADER", start: 0, end: 3 },
  { label: "KINETIC", start: 3, end: 7 },
  { label: "TITLE", start: 7, end: 11 },
  { label: "THE EDIT", start: 11, end: 16.5 },
  { label: "GRADE", start: 16.5, end: 21 },
  { label: "VFX TRACK", start: 21, end: 25 },
  { label: "NUMBERS", start: 25, end: 28.5 },
  { label: "END", start: 28.5, end: 32 },
]
export const REEL_LENGTH = 32

export const REEL_FX = [
  { label: "GLITCH", start: 7, end: 11 },
  { label: "LUT", start: 16.5, end: 21 },
  { label: "ROTO", start: 21, end: 25 },
]

export const DEFAULT_MOTION_LAB: MotionLabItem[] = [
  { id: "kinetic", title: "Kinetic type", description: "Word flashes cut on every beat at 120 BPM, with an RGB split on the hit.", video: "/reel/loop-kinetic.mp4", poster: "/reel/loop-kinetic.jpg", tags: ["Typography", "Beat sync"] },
  { id: "edit", title: "The edit", description: "Clips drop onto the timeline and the playhead plays the cut in the monitor.", video: "/reel/loop-edit.mp4", poster: "/reel/loop-edit.jpg", tags: ["Editing", "UI motion"] },
  { id: "grade", title: "Color grade", description: "A LOG to Rec.709 wipe with live waveform and vectorscope read from the frame.", video: "/reel/loop-grade.mp4", poster: "/reel/loop-grade.jpg", tags: ["Color", "Scopes"] },
  { id: "track", title: "VFX track", description: "A 26-point camera track, a planar insert locked to the wall and a roto spline.", video: "/reel/loop-track.mp4", poster: "/reel/loop-track.jpg", tags: ["Tracking", "Roto"] },
  { id: "neon", title: "Neon titles", description: "Glowing tube lettering with a stuttering, hand-timed flicker.", video: "/reel/loop-neon.mp4", poster: "/reel/loop-neon.jpg", tags: ["Titles", "Glow"] },
  { id: "crt", title: "CRT terminal", description: "A render log typed out on a scanline monitor, ending on a blinking render complete.", video: "/reel/loop-crt.mp4", poster: "/reel/loop-crt.jpg", tags: ["Retro", "Type-on"] },
  { id: "spy", title: "60s title card", description: "Sliding bars and an iris that breathes on the beat, in a flat print palette.", video: "/reel/loop-spy.mp4", poster: "/reel/loop-spy.jpg", tags: ["Title design", "Graphic"] },
  { id: "data", title: "Data story", description: "A retention curve that draws itself, with callouts for the hook, the interrupt and the payoff.", video: "/reel/loop-data.mp4", poster: "/reel/loop-data.jpg", tags: ["Infographic", "Charts"] },
]
