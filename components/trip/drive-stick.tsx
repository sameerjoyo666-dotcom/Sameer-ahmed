"use client"

import * as React from "react"

const REACH = 46

/** A thumb stick for driving on a phone. Gives a direction on the screen, at most 1 long. */
export function DriveStick({ onSteer }: { onSteer: (x: number, y: number) => void }) {
  const knobRef = React.useRef<HTMLSpanElement | null>(null)
  const move = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    let x = (event.clientX - box.left - box.width / 2) / REACH
    let y = (event.clientY - box.top - box.height / 2) / REACH
    const long = Math.hypot(x, y)
    if (long > 1) [x, y] = [x / long, y / long]
    if (knobRef.current) knobRef.current.style.transform = `translate(${x * REACH}px, ${y * REACH}px)`
    onSteer(x, y)
  }
  const stop = () => {
    if (knobRef.current) knobRef.current.style.transform = ""
    onSteer(0, 0)
  }
  return (
    <div
      aria-hidden="true"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        move(event)
      }}
      onPointerMove={(event) => event.currentTarget.hasPointerCapture(event.pointerId) && move(event)}
      onPointerUp={stop}
      onPointerCancel={stop}
      onContextMenu={(event) => event.preventDefault()}
      className="pointer-events-auto grid size-36 touch-none place-items-center rounded-full border-4 border-white/80 bg-[#3a1d52]/35 select-none"
    >
      <span ref={knobRef} className="size-16 rounded-full bg-white shadow-[0_8px_20px_-6px_rgb(50_10_80/0.7)]" />
    </div>
  )
}
