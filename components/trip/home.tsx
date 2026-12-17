import { Noto_Nastaliq_Urdu } from "next/font/google"
import { preload } from "react-dom"
import { LINKEDIN } from "@/components/trip/content"
import { RoadTrip } from "@/components/trip/road-trip"
import { readGallery } from "@/lib/gallery-store"
import { SITE } from "@/lib/site"

const urdu = Noto_Nastaliq_Urdu({ subsets: ["arabic"], weight: "700", preload: false })

/** Tells search engines who this is about. */
const PERSON = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Sameer Ahmed",
  jobTitle: "UI/UX and brand designer",
  url: SITE,
  address: { "@type": "PostalAddress", addressLocality: "Karachi", addressCountry: "PK" },
  sameAs: [LINKEDIN],
}

/** The homepage. Visitors from the US get a car and English signs. */
export async function Home({ us = false }: { us?: boolean }) {
  // Always the first to be seen, so they need not wait for the code.
  for (const file of [us ? "us/saddar" : "saddar", "mazar"]) preload(`/trip/${file}.glb`, { as: "fetch", crossOrigin: "anonymous" })
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON) }} />
      <RoadTrip photos={await readGallery()} urduFont={urdu.style.fontFamily} us={us} />
    </main>
  )
}
