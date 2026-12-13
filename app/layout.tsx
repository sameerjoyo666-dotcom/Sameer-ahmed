import type { Metadata } from "next"
import { Geist, Geist_Mono, Newsreader, Quicksand } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"

export const metadata: Metadata = {
  title: "Sameer Ahmed — Graphics, UI/UX & AI-Driven Designer",
  description:
    "Portfolio of Sameer Ahmed — 6+ years designing SaaS products, mobile apps, brand systems, motion graphics, and AI-driven digital experiences.",
}

const fontSans = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

const fontHeadline = Newsreader({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-headline",
})

const fontRounded = Quicksand({
  subsets: ["latin"],
  variable: "--font-rounded",
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${fontSans.variable} ${fontMono.variable} ${fontHeadline.variable} ${fontRounded.variable} font-sans antialiased`}
    >
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  )
}
