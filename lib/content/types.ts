import { z } from "zod"

const text = z.string().max(5000)
const shortText = z.string().max(300)

export const projectSchema = z.object({
  id: z.string().min(1).max(64),
  title: shortText.min(1, "Title is required"),
  category: shortText.min(1, "Pick a category"),
  description: text,
  thumbnail: shortText,
  videoUrl: z.string().max(2000),
  tags: z.array(shortText).max(30),
  client: shortText,
})

export const workItemSchema = z.object({
  id: z.string().min(1).max(64),
  role: shortText.min(1),
  company: shortText,
  period: shortText,
  location: shortText,
  description: text,
})

export const serviceSchema = z.object({
  id: z.string().min(1).max(64),
  icon: shortText,
  title: shortText.min(1),
  description: text,
  features: z.array(shortText).max(20),
  price: shortText,
})

export const statSchema = z.object({ icon: shortText.optional(), value: shortText, label: shortText })

export const testimonialSchema = z.object({
  id: z.string().min(1).max(64),
  name: shortText.min(1),
  role: shortText,
  company: shortText,
  content: text,
  rating: z.number().int().min(1).max(5),
  avatar: shortText,
})

export const socialSchema = z.object({
  platform: shortText,
  label: shortText,
  href: z.string().max(2000),
  username: shortText,
})

export const reelFrameSchema = z.object({ src: shortText, label: shortText, shot: shortText })

// The rendered showreel that plays in the hero monitor. Optional so older stored content still validates.
export const showreelSchema = z.object({ src: shortText, poster: shortText })

// Short looping motion studies shown in the Motion Lab section.
export const motionLabItemSchema = z.object({
  id: z.string().min(1).max(64),
  title: shortText.min(1),
  description: text,
  video: shortText,
  poster: shortText,
  tags: z.array(shortText).max(10),
})

export const contentSchema = z.object({
  hero: z.object({
    eyebrow: z.array(shortText).max(6),
    line1: shortText,
    line2: shortText,
    line3: shortText,
    highlight: shortText,
    intro: text,
    stats: z.array(statSchema).max(6),
    reel: z.array(reelFrameSchema).max(12),
    showreel: showreelSchema.optional(),
  }),
  marquee: z.array(shortText).max(40),
  categories: z.array(shortText.min(1)).max(40),
  projects: z.array(projectSchema).max(500),
  motionLab: z.array(motionLabItemSchema).max(24).optional(),
  workHistory: z.array(workItemSchema).max(50),
  services: z.array(serviceSchema).max(30),
  about: z.object({
    title: shortText,
    portrait: shortText,
    name: shortText,
    subtitle: shortText,
    paragraphs: z.array(text).max(10),
    skills: z.array(shortText).max(60),
    stats: z.array(statSchema).max(8),
    quote: text,
  }),
  testimonials: z.array(testimonialSchema).max(100),
  contact: z.object({
    email: shortText,
    phone: shortText,
    location: shortText,
    responseTime: shortText,
    socials: z.array(socialSchema).max(12),
  }),
})

export type PortfolioContent = z.infer<typeof contentSchema>
export type Project = z.infer<typeof projectSchema>
export type WorkItem = z.infer<typeof workItemSchema>
export type Service = z.infer<typeof serviceSchema>
export type Testimonial = z.infer<typeof testimonialSchema>
export type Stat = z.infer<typeof statSchema>
export type Social = z.infer<typeof socialSchema>
export type Showreel = z.infer<typeof showreelSchema>
export type MotionLabItem = z.infer<typeof motionLabItemSchema>
