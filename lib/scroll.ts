import { smoothScrollTo } from "@/lib/smooth-scroll"

/** Smoothly scroll to a page section, leaving room for the fixed navbar. */
export function scrollToSection(sectionId: string, offset = 72) {
  const element = document.getElementById(sectionId.replace(/^#/, ""))
  if (!element) return
  const top = element.getBoundingClientRect().top + window.scrollY - offset
  smoothScrollTo(top)
}
