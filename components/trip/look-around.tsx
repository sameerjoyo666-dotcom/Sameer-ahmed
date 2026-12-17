"use client"

import * as React from "react"

interface LookAroundProps {
  light: boolean
  /** The rickshaw or the car, when that is looked into: scrolling down leaves at once. */
  riding: false | "car" | "rickshaw"
  /** Turns the view by these angles in radians, and brings it nearer: below 1 is closer. Gives back how near it is now, 1 being the whole building. */
  onOrbit: (round: number, up: number, zoom: number) => number
  onClose: () => void
}

/** Over the page while a building is looked at: drag to go round it, press a side to go there, scroll down to leave. */
export function LookAround({ light, riding, onOrbit, onClose }: LookAroundProps) {
  const paneRef = React.useRef<HTMLDivElement | null>(null)
  const exitRef = React.useRef<HTMLButtonElement | null>(null)
  const held = React.useRef(new Map<number, { x: number; y: number }>())
  const travelled = React.useRef(0)

  React.useEffect(() => exitRef.current?.focus({ preventScroll: true }), [])

  React.useEffect(() => {
    const pane = paneRef.current
    if (!pane) return
    // Not passive, so the page behind stays where it is.
    let last = performance.now()
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      const now = performance.now()
      // One long spin of the wheel zooms out or leaves, not both.
      const fresh = now - last > 180
      last = now
      const by = Math.max(-160, Math.min(160, event.deltaY * (event.deltaMode === 1 ? 33 : 1)))
      const before = onOrbit(0, 0, 1)
      if (by > 0 && (riding || before > 0.99)) {
        if (fresh) onClose()
      } else onOrbit(0, 0, Math.exp(by * 0.002))
    }
    pane.addEventListener("wheel", onWheel, { passive: false })
    return () => pane.removeEventListener("wheel", onWheel)
  }, [riding, onOrbit, onClose])

  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      const by = {
        ArrowLeft: [-0.25, 0, 1],
        ArrowRight: [0.25, 0, 1],
        ArrowUp: [0, 0.12, 1],
        ArrowDown: [0, -0.12, 1],
        "+": [0, 0, 0.85],
        "=": [0, 0, 0.85],
        "-": [0, 0, 1.18],
      }[event.key]
      if (event.key === "Escape") onClose()
      else if (by) onOrbit(by[0], by[1], by[2])
      else return
      event.preventDefault()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onOrbit, onClose])

  const onMove = (event: React.PointerEvent) => {
    const from = held.current.get(event.pointerId)
    if (!from) return
    const [dx, dy] = [event.clientX - from.x, event.clientY - from.y]
    const other = [...held.current].find(([id]) => id !== event.pointerId)?.[1]
    held.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    travelled.current += Math.hypot(dx, dy)
    if (other) {
      const before = Math.hypot(from.x - other.x, from.y - other.y)
      const after = Math.hypot(event.clientX - other.x, event.clientY - other.y)
      onOrbit(0, 0, before / Math.max(after, 1))
    } else onOrbit(-dx * 0.007, dy * 0.005, 1)
  }
  const onUp = (event: React.PointerEvent) => {
    if (!held.current.delete(event.pointerId) || held.current.size || event.type === "pointercancel" || travelled.current > 7) return
    // A press goes round to that side, and a little nearer.
    const across = (event.clientX / window.innerWidth) * 2 - 1
    const down = (event.clientY / window.innerHeight) * 2 - 1
    onOrbit(across * 1.1, -down * 0.3, onOrbit(0, 0, 1) > 0.9 ? 0.78 : 1)
  }

  return (
    <section aria-label={`Look around the ${riding || "building"}`} className="fixed inset-0 z-30">
      <div
        ref={paneRef}
        onPointerDown={(event) => {
          if (event.button) return
          if (!held.current.size) travelled.current = 0
          held.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        className="absolute inset-0 cursor-grab touch-none select-none active:cursor-grabbing"
      />
      <button
        ref={exitRef}
        type="button"
        onClick={onClose}
        className="trip-visit absolute top-[max(16px,env(safe-area-inset-top))] right-4 flex min-h-12 items-center gap-2 rounded-full bg-white pr-5 pl-4 text-[15px] font-bold text-[#111216] shadow-[0_8px_20px_-8px_rgb(50_10_80/0.6)] transition-[background-color,scale] duration-150 hover:bg-[#f3ecff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-95 md:top-6 md:right-8"
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <path d="M3 3l10 10M13 3L3 13" />
        </svg>
        Exit
      </button>
      <p className="pointer-events-none absolute bottom-[max(18px,env(safe-area-inset-bottom))] left-1/2 w-max max-w-[92vw] -translate-x-1/2 rounded-full bg-white px-5 py-3 text-center text-[14px] font-semibold text-[#111216] shadow-[0_8px_20px_-8px_rgb(50_10_80/0.6)]">
        {riding && !light ? "Drag to look around. Scroll up to get closer, down to exit." : light ? "Drag to look around. Pinch to zoom." : "Drag, or click a side, to look around. Scroll up to zoom, down to exit."}
      </p>
    </section>
  )
}
