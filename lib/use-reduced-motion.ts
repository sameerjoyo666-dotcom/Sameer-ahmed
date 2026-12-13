"use client"

import { useSyncExternalStore } from "react"

const QUERY = "(prefers-reduced-motion: reduce)"

const subscribe = (changed: () => void) => {
  const query = window.matchMedia(QUERY)
  query.addEventListener("change", changed)
  return () => query.removeEventListener("change", changed)
}

/**
 * Whether the visitor asked for less motion. Unlike the hook in `motion/react`, the first
 * render always matches the server, which cannot know the answer.
 */
export function useReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false
  )
}
