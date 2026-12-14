import type { Metadata } from "next"
import { Noto_Nastaliq_Urdu } from "next/font/google"
import { notFound } from "next/navigation"
import { RoadTrip } from "@/components/trip/road-trip"
import { readGallery } from "@/lib/gallery-store"

export const metadata: Metadata = {
  title: "Sameer Ahmed, the road trip",
  robots: { index: false },
}

const urdu = Noto_Nastaliq_Urdu({ subsets: ["arabic"], weight: "700", preload: false })

/** A trial of the new homepage. Only on this computer until it is ready. */
export default async function Page() {
  if (process.env.NODE_ENV === "production") notFound()
  return (
    <main>
      <RoadTrip photos={await readGallery()} urduFont={urdu.style.fontFamily} />
    </main>
  )
}
