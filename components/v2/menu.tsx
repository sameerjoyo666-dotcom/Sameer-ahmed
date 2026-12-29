"use client"

import * as React from "react"
import { Icon } from "@/components/v2/icons"

export interface Choice {
  label: string
  /** A key that does the same. */
  hint?: string
  href?: string
  download?: boolean
  picked?: boolean
  onPick?: () => void
  /** A line above it. */
  apart?: boolean
}

interface MenuProps {
  label: string
  choices: Choice[]
  children: React.ReactNode
  className?: string
  /** Where the list opens. */
  place?: string
}

/** A button with a dark list, as in Figma. */
export function Menu({ label, choices, children, className, place = "top-full left-0 mt-2" }: MenuProps) {
  const [open, setOpen] = React.useState(false)
  const rootRef = React.useRef<HTMLSpanElement | null>(null)
  const buttonRef = React.useRef<HTMLButtonElement | null>(null)

  React.useEffect(() => {
    if (!open) return
    rootRef.current?.querySelector<HTMLElement>("[role=menu] > *")?.focus({ preventScroll: true })
    const outside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    window.addEventListener("pointerdown", outside, true)
    return () => window.removeEventListener("pointerdown", outside, true)
  }, [open])

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!open) return
    event.stopPropagation()
    if (event.key === "Escape" || event.key === "Tab") {
      setOpen(false)
      if (event.key === "Escape") buttonRef.current?.focus({ preventScroll: true })
      return
    }
    const items = [...rootRef.current!.querySelectorAll<HTMLElement>("[role=menu] > *")]
    const at = items.indexOf(document.activeElement as HTMLElement)
    const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: items.length - 1 }[event.key]
    if (to === undefined) return
    event.preventDefault()
    items[(to + items.length) % items.length].focus({ preventScroll: true })
  }

  const item = "flex min-h-11 w-full items-center gap-2 rounded-md px-2 text-left text-[13px] font-medium whitespace-nowrap text-white hover:bg-[#0b78d0] focus:bg-[#0b78d0] focus:outline-none lg:min-h-8"
  return (
    <span ref={rootRef} data-ui onKeyDown={onKeyDown} className="relative inline-flex">
      <button ref={buttonRef} type="button" aria-label={label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)} className={className}>
        {children}
      </button>
      {open && (
        <span role="menu" aria-label={label} lang="en" dir="ltr" className={`v2-pop absolute z-50 flex min-w-48 flex-col rounded-xl bg-[#1e1e1e] p-1.5 font-(family-name:--font-inter) tracking-normal shadow-[0_12px_32px_-8px_rgb(0_0_0/0.45)] ${place}`}>
          {choices.map(({ label: name, hint, href, download, picked, onPick, apart }) => {
            const inside = (
              <>
                {picked !== undefined && <Icon name="check" size={14} className={picked ? "" : "invisible"} />}
                <span className="flex-1">{name}</span>
                {hint && <span className="text-[11px] text-white/60">{hint}</span>}
              </>
            )
            const look = `${item} ${apart ? "mt-1.5 before:absolute before:inset-x-0 before:-mt-11 before:h-px before:bg-white/15 lg:before:-mt-9.5" : ""}`
            return href ? (
              <a key={name} role="menuitem" href={href} download={download} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" onClick={() => setOpen(false)} className={look}>
                {inside}
              </a>
            ) : (
              <button
                key={name}
                type="button"
                role={picked === undefined ? "menuitem" : "menuitemradio"}
                aria-checked={picked}
                onClick={() => {
                  setOpen(false)
                  buttonRef.current?.focus({ preventScroll: true })
                  onPick?.()
                }}
                className={look}
              >
                {inside}
              </button>
            )
          })}
        </span>
      )}
    </span>
  )
}
