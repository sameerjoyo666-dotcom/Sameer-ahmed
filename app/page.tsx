import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { FigmaFile } from "@/components/v2/figma-file"
import { readGallery } from "@/lib/gallery-store"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })

const title = "Sameer Ahmed, UI/UX and brand designer"
const description = "The portfolio of Sameer Ahmed as an open design file: projects, experience and tools."

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "Sameer Ahmed", title, description, url: "/" },
  twitter: { card: "summary_large_image", title, description },
}

/** The homepage: the portfolio as a design file. The drive it replaced is at /v1. */
export default async function Page() {
  return (
    <div className={inter.variable}>
      <FigmaFile photos={await readGallery()} />
    </div>
  )
}
