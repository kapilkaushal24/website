import { Navbar } from "@/components/navbar"
import { Hero } from "@/components/hero"
import { Portfolio } from "@/components/portfolio"
import { Services } from "@/components/services"
import { About } from "@/components/about"
import { Testimonials } from "@/components/testimonials"
import { Contact } from "@/components/contact"
import { Footer } from "@/components/footer"
import { LoadingScreen } from "@/components/loading-screen"
import { ScrollAnimations } from "@/components/scroll-animations"
import { ToolMarquee } from "@/components/tool-marquee"
import { getContent } from "@/lib/content/store"

// Rebuilt right after each admin save (revalidatePath) and at most every minute otherwise.
export const revalidate = 60

export default async function Home() {
  const content = await getContent()

  return (
    <>
      <LoadingScreen />
      <ScrollAnimations />
      <div className="film-grain" aria-hidden="true" />
      <main className="min-h-screen bg-background">
        <Navbar />
        <Hero hero={content.hero} />
        <ToolMarquee items={content.marquee} />
        <Portfolio projects={content.projects} categories={content.categories} workHistory={content.workHistory} />
        <Services services={content.services} />
        <About about={content.about} />
        <Testimonials testimonials={content.testimonials} />
        <Contact contact={content.contact} />
        <Footer contact={content.contact} services={content.services.map((s) => s.title)} />
      </main>
    </>
  )
}
