"use client"

import * as React from "react"
import { animate, type AnimationPlaybackControls } from "motion/react"
import { useReducedMotion } from "@/lib/use-reduced-motion"
import { paint, picture, type Pour } from "@/components/genie"

export interface DockWindow {
  id: string
  label: string
  title: string
  intro: string
  points: string[]
  /** Main colour, used for the selected row and the button. */
  color: string
  tint: string
  action: string
  href: string
}

export const DOCK_WINDOWS: DockWindow[] = [
  {
    id: "about",
    label: "Profile",
    title: "Hello! I'm Sameer.",
    intro: "UI/UX and brand designer based in Karachi.",
    points: ["6+ years of experience", "SaaS, mobile apps and branding", "Working with US and global teams"],
    color: "#0038ff",
    tint: "#dfe7ff",
    action: "Back to top",
    href: "#top",
  },
  {
    id: "works",
    label: "Works",
    title: "Selected work",
    intro: "Products, brands and campaigns since 2019.",
    points: ["Silk Crafts SaaS platform", "Chalo mobile app and website", "US multi-brand campaigns"],
    color: "#047857",
    tint: "#d5f3e6",
    action: "See the work",
    href: "#works",
  },
  {
    id: "capabilities",
    label: "Skills",
    title: "What I can do",
    intro: "Mostly brand, print and product UI.",
    points: ["Brand identity and logos", "Website and product UI", "Motion, characters and game art"],
    color: "#b45309",
    tint: "#fde9cf",
    action: "See all skills",
    href: "#capabilities",
  },
  {
    id: "experience",
    label: "Career",
    title: "Where I've worked",
    intro: "Print first, then apps and SaaS.",
    points: ["Backtech, 2026 to now", "Chalo Technologies, 2025 to 2026", "Silk Crafts, 2023 to 2024"],
    color: "#be185d",
    tint: "#fce0ec",
    action: "See the timeline",
    href: "#experience",
  },
  {
    id: "services",
    label: "Services",
    title: "What you can hire me for",
    intro: "Twelve services, from logos to prototypes.",
    points: ["Website and app UI", "Social media and packaging", "Pitch decks and company profiles"],
    color: "#6d28d9",
    tint: "#e9e2fd",
    action: "See all services",
    href: "#services",
  },
  {
    id: "contact",
    label: "Contact",
    title: "Let's talk",
    intro: "Email or call me about your project.",
    points: ["sameerahmednasrullah@gmail.com", "+92 348 0349491", "Karachi, Sindh"],
    color: "#dc2626",
    tint: "#fee2e0",
    action: "Get in touch",
    href: "#contact",
  },
  {
    id: "status",
    label: "Status",
    title: "Open for projects",
    intro: "I can take on UI/UX and brand work now.",
    points: ["Available now", "Based in Karachi", "Working with US and global teams"],
    color: "#475569",
    tint: "#e5e8ee",
    action: "Start a project",
    href: "#contact",
  },
]

export interface DockWindowsHandle {
  toggle: (id: string) => void
  /** Gets the pictures ready before they are needed. */
  prepare: () => void
}

interface DockWindowsProps {
  handleRef: React.RefObject<DockWindowsHandle | null>
  /** The dock icon a window pours out of. */
  getIcon: (id: string) => HTMLElement | null
  onOpen: (id: string | null) => void
  onGo: (item: DockWindow) => void
}

interface Flight extends Pour {
  controls: AnimationPlaybackControls | null
}

const SECONDS = 0.55
const SIDEBAR = DOCK_WINDOWS.filter((item) => item.id !== "status")

export function DockWindows({ handleRef, getIcon, onOpen, onGo }: DockWindowsProps) {
  const reducedMotion = Boolean(useReducedMotion())
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const windows = React.useRef(new Map<string, HTMLElement>())
  const pictures = React.useRef(new Map<string, { width: number; made: Promise<HTMLCanvasElement | null> }>())
  const flights = React.useRef(new Map<string, Flight>())
  const openRef = React.useRef<string | null>(null)
  const scrollAtOpen = React.useRef(0)

  const photograph = React.useCallback((id: string) => {
    const element = windows.current.get(id)
    if (!element) return Promise.resolve(null)
    const width = element.offsetWidth
    const known = pictures.current.get(id)
    if (known?.width === width) return known.made
    // Without a picture the window fades instead.
    const made = picture(element).catch(() => null)
    pictures.current.set(id, { width, made })
    return made
  }, [])

  const show = (id: string, visible: boolean) => {
    const element = windows.current.get(id)
    if (!element) return
    element.style.visibility = visible ? "visible" : "hidden"
    element.inert = !visible
  }

  /** Sends a window in or out. Pressing again midway turns it round where it is. */
  const pour = React.useCallback(
    async (id: string, open: boolean) => {
      const element = windows.current.get(id)
      const icon = getIcon(id)
      const canvas = canvasRef.current
      if (!element || !icon || !canvas) return
      const wanted = () => (openRef.current === id) === open

      const image = reducedMotion ? null : await photograph(id)
      if (!wanted()) return
      if (!image) {
        if (open) show(id, true)
        const fade = element.animate(
          [{ opacity: open ? 0 : 1, scale: open && !reducedMotion ? 0.9 : 1 }, { opacity: open ? 1 : 0, scale: !open && !reducedMotion ? 0.9 : 1 }],
          { duration: 160, easing: "ease-out" }
        )
        await fade.finished.catch(() => undefined)
        if (!open && wanted()) show(id, false)
        if (open && wanted()) element.querySelector<HTMLElement>("[data-go]")?.focus({ preventScroll: true })
        return
      }

      let flight = flights.current.get(id)
      if (!flight) {
        flight = { picture: image, home: element.getBoundingClientRect(), icon, amount: open ? 1 : 0, controls: null }
        flights.current.set(id, flight)
      }
      const moving = flight
      moving.controls?.stop()
      const redraw = () => paint(canvas, flights.current.values())
      redraw()
      show(id, false)
      const to = open ? 0 : 1
      moving.controls = animate(moving.amount, to, {
        duration: Math.max(0.18, SECONDS * Math.abs(to - moving.amount)),
        // Gathers speed on the way in, settles on the way out.
        ease: open ? [0.1, 0.35, 0.45, 1] : [0.5, 0, 0.9, 0.65],
        onUpdate: (amount) => {
          moving.amount = amount
          redraw()
        },
        onComplete: () => {
          flights.current.delete(id)
          if (open) {
            show(id, true)
            element.querySelector<HTMLElement>("[data-go]")?.focus({ preventScroll: true })
          }
          redraw()
        },
      })
    },
    [getIcon, photograph, reducedMotion]
  )

  const set = React.useCallback(
    (id: string | null) => {
      const before = openRef.current
      if (before === id) return
      openRef.current = id
      onOpen(id)
      if (before) void pour(before, false)
      if (id) {
        scrollAtOpen.current = window.scrollY
        void pour(id, true)
      }
    },
    [onOpen, pour]
  )

  const minimise = React.useCallback(() => {
    const id = openRef.current
    if (!id) return
    const focused = windows.current.get(id)?.contains(document.activeElement)
    set(null)
    if (focused) getIcon(id)?.focus({ preventScroll: true })
  }, [getIcon, set])

  React.useImperativeHandle(
    handleRef,
    () => ({
      toggle: (id) => set(openRef.current === id ? null : id),
      prepare: () => {
        if (!reducedMotion) DOCK_WINDOWS.forEach((item) => void photograph(item.id))
      },
    }),
    [photograph, reducedMotion, set]
  )

  // Steps aside as soon as the visitor does something else.
  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") minimise()
    }
    const onDown = (event: PointerEvent) => {
      if (event.target instanceof Element && !event.target.closest("[data-dock]")) minimise()
    }
    const onScroll = () => {
      if (Math.abs(window.scrollY - scrollAtOpen.current) > 120) minimise()
    }
    window.addEventListener("keydown", onKey)
    window.addEventListener("pointerdown", onDown)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("pointerdown", onDown)
      window.removeEventListener("scroll", onScroll)
    }
  }, [minimise])

  React.useEffect(() => {
    const running = flights.current
    return () => running.forEach((flight) => flight.controls?.stop())
  }, [])

  return (
    <>
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed top-0 left-0 z-[48]" />
      {DOCK_WINDOWS.map((item) => (
        <div
          key={item.id}
          ref={(node) => {
            if (node) windows.current.set(item.id, node)
            else windows.current.delete(item.id)
          }}
          id={`dock-window-${item.id}`}
          role="dialog"
          aria-label={item.label}
          data-dock
          data-spider="off"
          inert
          className="invisible fixed inset-x-0 top-[104px] z-[49] mx-auto w-[calc(100vw-32px)] max-w-[480px] overflow-hidden rounded-[14px] border border-[#d9dce3] bg-white text-left text-[#111216] shadow-[0_14px_34px_rgb(15_23_42/0.28)] sm:top-[124px]"
        >
          <div className="flex h-10 items-center border-b border-[#eceef2] px-3">
            <button
              type="button"
              aria-label="Minimise"
              title="Minimise"
              onClick={minimise}
              className="flex h-8 cursor-pointer items-center gap-[7px] rounded-md px-1 focus-visible:outline-2 focus-visible:outline-[#0038FF]"
            >
              <span className="block size-3 rounded-full bg-[#d6d8de]" />
              <span className="block size-3 rounded-full bg-[#f5b52e]" />
              <span className="block size-3 rounded-full bg-[#d6d8de]" />
            </button>
          </div>
          <div className="flex">
            <ul className="hidden w-[118px] flex-none flex-col gap-0.5 border-r border-[#eceef2] p-2 sm:flex">
              {SIDEBAR.map((other) => (
                <li key={other.id}>
                  <button
                    type="button"
                    aria-current={other.id === item.id || undefined}
                    onClick={() => set(other.id)}
                    className="block w-full cursor-pointer rounded-md px-2.5 py-1.5 text-left text-[13px] font-medium text-[#475569] hover:bg-[#f1f2f5] focus-visible:outline-2 focus-visible:outline-[#0038FF]"
                    style={other.id === item.id ? { backgroundColor: item.color, color: "#fff" } : undefined}
                  >
                    {other.label}
                  </button>
                </li>
              ))}
            </ul>
            <div className="min-w-0 flex-1 p-4">
              <div className="rounded-[10px] px-4 py-5" style={{ backgroundColor: item.tint }}>
                <div className="text-[22px] leading-[1.15] font-bold tracking-[-0.03em]">{item.title}</div>
                <div className="mt-1.5 text-[13px] leading-[1.45] text-[#374151]">{item.intro}</div>
              </div>
              <ul className="mt-3 flex flex-col">
                {item.points.map((point) => (
                  <li key={point} className="border-b border-[#eceef2] py-2 text-[13px] font-medium break-words">
                    {point}
                  </li>
                ))}
              </ul>
              <a
                data-go
                href={item.href}
                onClick={(event) => {
                  event.preventDefault()
                  minimise()
                  onGo(item)
                }}
                className="mt-4 inline-flex h-10 items-center rounded-full px-5 text-[13.5px] font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0038FF]"
                style={{ backgroundColor: item.color }}
              >
                {item.action}
              </a>
            </div>
          </div>
        </div>
      ))}
    </>
  )
}
