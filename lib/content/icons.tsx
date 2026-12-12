import {
  Award, Building2, Camera, Clapperboard, Clock, Film, Instagram, Linkedin, Mail, Palette, Smartphone,
  Sparkles, Star, Twitter, Users, Video, Wand2, Youtube, Zap, Globe, type LucideIcon,
} from "lucide-react"

/** Icons the admin can pick for services and stats. Stored in content by name. */
export const ICONS: Record<string, LucideIcon> = {
  Smartphone, Video, Building2, Film, Zap, Award, Users, Clock, Star, Sparkles, Camera, Clapperboard, Wand2, Palette,
}

/** Social platforms and their icons. */
export const SOCIAL_ICONS: Record<string, LucideIcon> = {
  Instagram, Youtube, Linkedin, Twitter, Mail, Website: Globe,
}

export function Icon({ name, className, set = ICONS }: { name?: string; className?: string; set?: Record<string, LucideIcon> }) {
  const Cmp = (name && set[name]) || Sparkles
  return <Cmp className={className} aria-hidden="true" />
}
