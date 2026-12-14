import { Noto_Nastaliq_Urdu } from "next/font/google"
import type { Metadata } from "next"
import { preload } from "react-dom"
import { RoadTrip } from "@/components/trip/road-trip"
import { LINKEDIN } from "@/components/trip/content"
import { readGallery } from "@/lib/gallery-store"
import { SITE } from "@/lib/site"

const urdu = Noto_Nastaliq_Urdu({ subsets: ["arabic"], weight: "700", preload: false })

export const metadata: Metadata = { alternates: { canonical: "/" } }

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

export default async function Page() {
  // Always the first to be seen, so they need not wait for the code.
  for (const file of ["saddar", "mazar"]) preload(`/trip/${file}.glb`, { as: "fetch", crossOrigin: "anonymous" })
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON) }} />
      <RoadTrip photos={await readGallery()} urduFont={urdu.style.fontFamily} />
    </main>
  )
}
