import type { Metadata } from "next"
import { Home } from "@/components/trip/home"

const title = "Sameer Ahmed, the drive"
const description = "A rickshaw ride through the work of Sameer Ahmed, UI/UX and brand designer in Karachi."

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/v1" },
  openGraph: { type: "website", siteName: "Sameer Ahmed", title, description, url: "/v1" },
  twitter: { card: "summary_large_image", title, description },
}

/** Version 1 of the portfolio: the drive. It was the homepage before. */
export default function Page() {
  return <Home />
}
