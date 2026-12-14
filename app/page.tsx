import { Noto_Nastaliq_Urdu } from "next/font/google"
import { RoadTrip } from "@/components/trip/road-trip"
import { readGallery } from "@/lib/gallery-store"

const urdu = Noto_Nastaliq_Urdu({ subsets: ["arabic"], weight: "700", preload: false })

export default async function Page() {
  return (
    <main>
      <RoadTrip photos={await readGallery()} urduFont={urdu.style.fontFamily} />
    </main>
  )
}
