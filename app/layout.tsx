import type React from "react"
import type { Metadata } from "next"
import "./globals.css"
import ClientLayout from "./ClientLayout"
import { Instrument_Serif } from "next/font/google"

const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif", display: "swap" })

export const metadata: Metadata = {
  metadataBase: new URL("https://ranveerkaushal.netlify.app"),
  alternates: { canonical: "/" },
  title: "Ranveer Kaushal — Video Editor & VFX Artist",
  description:
    "Professional video editing and VFX services by Ranveer Kaushal. Specializing in cinematic storytelling, YouTube content, and visual effects. VFX Diploma student at ZICA.",
  generator: "v0.app",
  keywords: [
    "video editing",
    "VFX",
    "visual effects",
    "cinematic",
    "storytelling",
    "YouTube",
    "content creation",
    "professional editor",
  ],
  authors: [{ name: "Ranveer Kaushal" }],
  openGraph: {
    title: "Ranveer Kaushal - Video Editor & VFX Artist | Cinematic Storytelling",
    description:
      "Professional video editing and VFX services by Ranveer Kaushal. Specializing in cinematic storytelling and visual effects.",
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Ranveer Kaushal",
    images: [{ url: "/reel/showreel-poster.jpg", width: 1920, height: 1080, alt: "Ranveer Kaushal showreel" }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/reel/showreel-poster.jpg"],
    title: "Ranveer Kaushal - Video Editor & VFX Artist | Cinematic Storytelling",
    description:
      "Professional video editing and VFX services by Ranveer Kaushal. Specializing in cinematic storytelling and visual effects.",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={serif.variable} suppressHydrationWarning>
      <body className={`font-sans`}>
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  )
}
