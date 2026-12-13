import type { Metadata } from "next"
import { EmojiHeadlineDemo } from "@/components/emoji-headline-demo"

export const metadata: Metadata = {
  title: "Emoji headline demo",
  robots: { index: false },
}

export default function Page() {
  return <EmojiHeadlineDemo />
}
