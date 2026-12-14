import type { Metadata } from "next"
import { readGallery } from "@/lib/gallery-store"
import { SameerPortfolio } from "@/components/sameer-portfolio"

export const metadata: Metadata = { robots: { index: false } }

/** The homepage before the road trip. */
export default async function Page() {
  return (
    <main>
      <SameerPortfolio photos={await readGallery()} />
    </main>
  )
}
