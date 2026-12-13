import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { GalleryAdmin } from "@/components/gallery-admin"
import { readGallery } from "@/lib/gallery-store"

export const metadata: Metadata = {
  title: "Gallery admin",
  robots: { index: false, follow: false },
}

export default async function AdminPage() {
  // Never part of the published site.
  if (process.env.NODE_ENV !== "development") notFound()
  return <GalleryAdmin initial={await readGallery()} />
}
