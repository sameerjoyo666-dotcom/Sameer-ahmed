"use client"

import * as React from "react"

interface HandPaneProps {
  /** Turns the view by these angles in radians, and brings it nearer: below 1 is closer. */
  onAim: (round: number, up: number, zoom: number) => void
  /** The wheel zooms. Otherwise it scrolls the page along the road, as always. */
  wheel: boolean
  /** A press without dragging goes through to the city. */
  onTap: (x: number, y: number) => void
}

/** Over the city while the hand is on: dragging turns the camera, two fingers bring it nearer. */
export function HandPane({ onAim, wheel, onTap }: HandPaneProps) {
  const paneRef = React.useRef<HTMLDivElement | null>(null)
  const held = React.useRef(new Map<number, { x: number; y: number }>())
  const travelled = React.useRef(0)

  React.useEffect(() => {
    const pane = paneRef.current
    if (!pane) return
    const onWheel = (event: WheelEvent) => {
      // A pinch on a touchpad arrives as a wheel with ctrl.
      if (!wheel && !event.ctrlKey) return
      event.preventDefault()
      const by = event.deltaY * (event.deltaMode === 1 ? 33 : 1) * (event.ctrlKey ? 5 : 1)
      onAim(0, 0, Math.exp(Math.max(-160, Math.min(160, by)) * 0.0015))
    }
    pane.addEventListener("wheel", onWheel, { passive: false })
    return () => pane.removeEventListener("wheel", onWheel)
  }, [wheel, onAim])

  const onMove = (event: React.PointerEvent) => {
    const from = held.current.get(event.pointerId)
    if (!from) return
    const [dx, dy] = [event.clientX - from.x, event.clientY - from.y]
    const other = [...held.current].find(([id]) => id !== event.pointerId)?.[1]
    held.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    travelled.current += Math.hypot(dx, dy)
    if (other) onAim(0, 0, Math.hypot(from.x - other.x, from.y - other.y) / Math.max(1, Math.hypot(event.clientX - other.x, event.clientY - other.y)))
    else if (travelled.current > 4) onAim(-dx * 0.006, dy * 0.004, 1)
  }
  const onUp = (event: React.PointerEvent) => {
    if (!held.current.delete(event.pointerId) || held.current.size || event.type === "pointercancel" || travelled.current > 7) return
    onTap(event.clientX, event.clientY)
  }
  return (
    <div
      ref={paneRef}
      aria-hidden="true"
      onPointerDown={(event) => {
        if (event.button) return
        if (!held.current.size) travelled.current = 0
        held.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
        event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      className="fixed inset-0 cursor-grab touch-none select-none active:cursor-grabbing"
    />
  )
}

export function HandIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[22px]" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 13V5.500a1.500 1.500 0 0 1 3 0V11m0-6.500v-1a1.500 1.500 0 0 1 3 0V11m0-5.500a1.500 1.500 0 0 1 3 0V12m0-3.500a1.500 1.500 0 0 1 3 0V15a7 7 0 0 1-7 7h-1.500a7 7 0 0 1-5.600-2.800L3.200 15.300a1.600 1.600 0 0 1 2.400-2.100L8 15.500" />
    </svg>
  )
}
