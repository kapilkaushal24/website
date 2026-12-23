import { PremiumNavbar } from "@/components/premium/navbar"
import { ApertureHero } from "@/components/premium/aperture-hero"
import { Statement } from "@/components/premium/statement"
import { WorkIndex } from "@/components/premium/work-index"
import { Lab } from "@/components/premium/lab"
import { PremiumServices } from "@/components/premium/services"
import { PremiumAbout } from "@/components/premium/about"
import { PremiumTestimonials } from "@/components/premium/testimonials"
import { PremiumContact } from "@/components/premium/contact"
import { PremiumFooter } from "@/components/premium/footer"
import { Cursor } from "@/components/premium/cursor"
import { Slate } from "@/components/premium/slate"
import { Timeline } from "@/components/premium/timeline"
import { LightLeak } from "@/components/premium/light-leak"
import { SmoothScroll } from "@/components/premium/smooth-scroll"
import { ToolMarquee } from "@/components/tool-marquee"
import { DEFAULT_MOTION_LAB } from "@/lib/content/reel"
import { getContent } from "@/lib/content/store"

// Rebuilt right after each admin save (revalidatePath) and at most every minute otherwise.
export const revalidate = 60

export default async function Home() {
  const content = await getContent()

  return (
    <>
      <Slate />
      <SmoothScroll />
      <Cursor />
      <div className="film-grain" aria-hidden="true" />
      <PremiumNavbar contact={content.contact} />
      <main className="site min-h-screen bg-[var(--ink)] text-[var(--bone)]">
        <ApertureHero hero={content.hero} />
        <Statement hero={content.hero} />
        <ToolMarquee items={content.marquee} />
        <WorkIndex projects={content.projects} categories={content.categories} workHistory={content.workHistory} />
        <Lab items={content.motionLab?.length ? content.motionLab : DEFAULT_MOTION_LAB} />
        <PremiumServices services={content.services} />
        <PremiumAbout about={content.about} />
        <PremiumTestimonials testimonials={content.testimonials} />
        <PremiumContact contact={content.contact} />
      </main>
      <PremiumFooter contact={content.contact} />
      <Timeline />
      <LightLeak />
    </>
  )
}
