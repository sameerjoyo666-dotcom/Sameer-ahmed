import type { Metadata } from "next"
import { Geist, Geist_Mono, Newsreader, Quicksand } from "next/font/google"

import "./globals.css"
import { Clarity } from "@/components/clarity"
import { GoogleTag } from "@/components/google-tag"
import { SITE } from "@/lib/site"
import { ThemeProvider } from "@/components/theme-provider"

const title = "Sameer Ahmed, UI/UX and brand designer"
const description = "UI/UX and brand designer in Karachi. Apps, websites, logos, packaging and print for Silk Crafts, Chalo, Backtech and others since 2019."

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title,
  description,
  openGraph: { type: "website", siteName: "Sameer Ahmed", title, description, url: "/" },
  twitter: { card: "summary_large_image", title, description },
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
        <GoogleTag />
        <Clarity />
      </body>
    </html>
  )
}
