"use client"

import * as React from "react"
import { createBeach } from "@/components/trip/beach"
import { LoadingPaper } from "@/components/trip/loading-paper"
import { BUTTON, cn, FLOAT, SOFT, WHITE, YELLOW } from "@/components/trip/ui"
import { BEACH_LOOK, type Weather } from "@/components/trip/weather"
import { HandIcon } from "@/components/trip/view-hand"

interface SeaViewProps {
  weather: Weather
  light: boolean
  reducedMotion: boolean
  onClose: () => void
}

/** Sea View as a place of its own, over the page: the same paper burns away, then one can look around. */
export default function SeaView({ weather, light, reducedMotion, onClose }: SeaViewProps) {
  const holderRef = React.useRef<HTMLDivElement | null>(null)
  const exitRef = React.useRef<HTMLButtonElement | null>(null)
  const beachRef = React.useRef<ReturnType<typeof createBeach> | null>(null)
  const weatherRef = React.useRef(weather)
  const [loaded, setLoaded] = React.useState(0)
  const [ready, setReady] = React.useState(false)
  const [burnt, setBurnt] = React.useState(false)
  const [failed, setFailed] = React.useState(false)
  const [hand, setHand] = React.useState(false)
  const [leaving, setLeaving] = React.useState(false)

  React.useEffect(() => {
    const holder = holderRef.current
    if (!holder) return
    const fail = () => {
      setFailed(true)
      setReady(true)
    }
    try {
      beachRef.current = createBeach({ holder, weather: weatherRef.current, light, reducedMotion, onLoad: setLoaded, onReady: () => setReady(true), onFail: fail })
    } catch {
      // No room for a second scene in this browser.
      queueMicrotask(fail)
    }
    return () => {
      beachRef.current?.dispose()
      beachRef.current = null
    }
  }, [light, reducedMotion])

  React.useEffect(() => beachRef.current?.grab(hand), [hand])
  React.useEffect(() => {
    if (weatherRef.current === weather) return
    weatherRef.current = weather
    beachRef.current?.setWeather(weather)
  }, [weather])
  React.useEffect(() => exitRef.current?.focus({ preventScroll: true }), [])

  // The page behind holds still.
  React.useEffect(() => {
    const root = document.documentElement
    const before = root.style.overflow
    root.style.overflow = "hidden"
    return () => {
      root.style.overflow = before
    }
  }, [])

  React.useEffect(() => {
    if (!leaving) return
    const timer = window.setTimeout(onClose, reducedMotion ? 0 : 320)
    return () => window.clearTimeout(timer)
  }, [leaving, reducedMotion, onClose])

  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      const beach = beachRef.current
      if (event.key === "Escape") setLeaving(true)
      else if (event.key === "ArrowLeft") beach?.go(-7, 0)
      else if (event.key === "ArrowRight") beach?.go(7, 0)
      else if (event.key === "ArrowUp") beach?.go(0, 4)
      else if (event.key === "ArrowDown") beach?.go(0, -4)
      else if (event.key === "+" || event.key === "=") beach?.zoom(0.8)
      else if (event.key === "-") beach?.zoom(1.25)
      else return
      event.preventDefault()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const onAlight = React.useCallback(() => beachRef.current?.open(), [])
  const onBurnt = React.useCallback(() => setBurnt(true), [])
  const tell = hand ? "Drag to move along the beach" : "Drag to look around"

  return (
    <section
      role="dialog"
      aria-modal="true"
      aria-label="Sea View, Karachi"
      style={{ background: BEACH_LOOK[weather].sky }}
      className={cn("fixed inset-0 z-[35] transition-opacity duration-300 motion-reduce:transition-none", leaving && "pointer-events-none opacity-0")}
    >
      <div ref={holderRef} role="img" aria-label="Sea View beach with camels, people, buses and moving waves" className={cn("absolute inset-0 touch-none select-none", hand ? "cursor-grab active:cursor-grabbing" : "cursor-move")} />

      {failed && <p role="alert" className="absolute inset-x-6 top-1/2 text-center text-[17px] font-semibold text-[#111216]">Sea View could not load here. Please try again later.</p>}

      {!failed && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[max(14px,env(safe-area-inset-bottom))] flex items-center justify-center gap-2 px-3">
          <div className={cn("pointer-events-auto flex items-center rounded-full bg-white p-1 text-[14px] font-semibold text-[#111216]", FLOAT)}>
            <p className="pr-2 pl-3.5 max-sm:hidden">{tell}</p>
            <button type="button" aria-label="Closer" onClick={() => beachRef.current?.zoom(0.75)} className={cn(SOFT, "size-11 text-[22px] leading-none")}>
              +
            </button>
            <button type="button" aria-label="Further" onClick={() => beachRef.current?.zoom(1.33)} className={cn(SOFT, "size-11 text-[22px] leading-none")}>
              −
            </button>
            <button type="button" onClick={() => beachRef.current?.reset()} className={cn(SOFT, "min-h-11 px-4")}>
              Reset
            </button>
          </div>
          <button type="button" aria-label="Move along the beach by hand" title="Move along the beach by hand" aria-pressed={hand} onClick={() => setHand(!hand)} className={cn(BUTTON, hand ? YELLOW : WHITE, "grid size-[52px] place-items-center p-0!")}>
            <HandIcon />
          </button>
        </div>
      )}

      {!burnt && <LoadingPaper label="Loading Sea View" done={loaded} burn={ready} reducedMotion={reducedMotion} onAlight={onAlight} onBurnt={onBurnt} />}

      {/* Over the paper too, for whoever does not want to wait. */}
      <button ref={exitRef} type="button" onClick={() => setLeaving(true)} className={cn(BUTTON, WHITE, "absolute top-[max(16px,env(safe-area-inset-top))] right-4 z-[60] flex min-h-12 items-center gap-2 pr-5 pl-4 text-[15px] md:top-6 md:right-8")}>
        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <path d="M3 3l10 10M13 3L3 13" />
        </svg>
        Exit
      </button>
    </section>
  )
}
