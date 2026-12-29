"use client"

import * as React from "react"
import { PAGES, type PageId } from "@/components/v2/content"

const CHANGED = "v2-store"

/** A small piece of text this browser remembers. The first render always gets the fallback, as on the server. */
export function useStored(name: string, fallback: string) {
  const value = React.useSyncExternalStore(
    (changed) => {
      window.addEventListener(CHANGED, changed)
      window.addEventListener("storage", changed)
      return () => {
        window.removeEventListener(CHANGED, changed)
        window.removeEventListener("storage", changed)
      }
    },
    () => read(name) ?? fallback,
    () => fallback
  )
  const set = React.useCallback(
    (next: string) => {
      memory.set(name, next)
      try {
        localStorage.setItem(`v2-${name}`, next)
      } catch {}
      window.dispatchEvent(new Event(CHANGED))
    },
    [name]
  )
  return [value, set] as const
}

/** For browsers that refuse to store anything. */
const memory = new Map<string, string>()
const read = (name: string) => {
  try {
    return localStorage.getItem(`v2-${name}`) ?? memory.get(name)
  } catch {
    return memory.get(name)
  }
}

/** The open page, as it stands in the address. */
export function usePage(): PageId {
  return React.useSyncExternalStore(
    (changed) => {
      window.addEventListener("hashchange", changed)
      return () => window.removeEventListener("hashchange", changed)
    },
    () => PAGES.find(({ id }) => location.hash === `#${id}`)?.id ?? "home",
    () => "home"
  )
}

export function useMedia(query: string) {
  return React.useSyncExternalStore(
    (changed) => {
      const media = window.matchMedia(query)
      media.addEventListener("change", changed)
      return () => media.removeEventListener("change", changed)
    },
    () => window.matchMedia(query).matches,
    () => false
  )
}
