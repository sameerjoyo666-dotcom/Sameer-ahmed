import { readGallery } from "@/lib/gallery-store"
import { SameerPortfolio } from "@/components/sameer-portfolio"

export default async function Page() {
  return (
    <main>
      <SameerPortfolio photos={await readGallery()} />
    </main>
  )
}
