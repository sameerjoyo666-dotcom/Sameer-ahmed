"use client"

import { useSyncExternalStore } from "react"

const QUERY = "(pointer: coarse), (max-width: 639px)"

const subscribe = (changed: () => void) => {
  const query = window.matchMedia(QUERY)
  query.addEventListener("change", changed)
  return () => query.removeEventListener("change", changed)
}

/**
 * Phones and tablets. They close a page that holds too much graphics memory, so the 3D
 * sections load smaller pictures there and are taken down once scrolled well past.
 */
export function useHandheld() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false
  )
}
