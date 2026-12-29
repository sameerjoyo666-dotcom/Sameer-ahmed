import type { Metadata } from "next"
import { Home } from "@/components/trip/home"

export const metadata: Metadata = { alternates: { canonical: "/v1" } }

/** What visitors from the US see at /v1: proxy.ts sends them here. Open /us to look at it from anywhere. */
export default function Page() {
  return <Home us />
}
