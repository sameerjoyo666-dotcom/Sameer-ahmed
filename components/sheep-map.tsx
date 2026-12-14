"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { useInView } from "motion/react"
import { useHandheld } from "@/lib/use-handheld"
import { useReducedMotion } from "@/lib/use-reduced-motion"
import type {
  FarmHandle,
  SelectedSheep,
  SheepBox,
  SheepMode,
  SheepTag,
} from "@/components/sheep-map-scene"

const Scene = dynamic(() => import("@/components/sheep-map-scene"), { ssr: false })
/** Pictures instead of live 3D. Phones never download or start the 3D version. */
const LiteScene = dynamic(() => import("@/components/sheep-map-lite"), { ssr: false })

/** One sheep each. */
const BRANDS: SheepTag[] = [
  { name: "Backtech", work: "Marketing visuals" },
  { name: "The Paleta Bar", work: "Event print and social" },
  { name: "Prepaid Recon", work: "US campaign creative" },
  { name: "Chalo", work: "Mobile app and website" },
  { name: "Silk Crafts", work: "SaaS platform" },
  { name: "Great View", work: "Visual identity" },
  { name: "Purelane", work: "Visual identity" },
  { name: "MedPlus", work: "Visual identity" },
  { name: "My Gulf", work: "Identity and print" },
  { name: "DES Pakistan", work: "National event campaigns" },
  { name: "Indus Advertising", work: "Menus and print" },
]
const NEW_SHEEP: SheepTag = { name: "Your brand next?", work: "Say hello", isNew: true }
const MAX_SHEEP = 24

const WIDE = { width: 34, depth: 24 }
/** Phones get a smaller, taller map, so the sheep stay big enough to tap. */
const TALL = { width: 19, depth: 25 }
const PHONE = "(max-width: 639px)"

const SPEEDS = [
  { label: "Slow", value: 0.5 },
  { label: "Normal", value: 1 },
  { label: "Fast", value: 2.5 },
]
const MODES: { id: SheepMode; label: string; moves?: boolean }[] = [
  { id: "idle", label: "Idle" },
  { id: "graze", label: "Graze" },
  { id: "walk", label: "Walk", moves: true },
  { id: "jump", label: "Jump", moves: true },
]

const subscribePhone = (changed: () => void) => {
  const query = window.matchMedia(PHONE)
  query.addEventListener("change", changed)
  return () => query.removeEventListener("change", changed)
}

/** Browsers without WebGL get the names as a plain list. */
class SceneBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function ToolIcon({ children }: { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 20 20"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export function SheepMap() {
  const reducedMotion = Boolean(useReducedMotion())
  const phone = React.useSyncExternalStore(
    subscribePhone,
    () => window.matchMedia(PHONE).matches,
    () => false
  )
  const stageRef = React.useRef<HTMLDivElement | null>(null)
  const boxRef = React.useRef<HTMLDivElement | null>(null)
  const labelRef = React.useRef<HTMLDivElement | null>(null)
  const toolsRef = React.useRef<HTMLDivElement | null>(null)
  const loopRef = React.useRef<SVGPathElement | null>(null)
  const farmRef = React.useRef<FarmHandle | null>(null)
  const light = useHandheld()
  const near = useInView(stageRef, { margin: "600px 0px", once: true })
  const visible = useInView(stageRef)

  const [selected, setSelected] = React.useState<SelectedSheep | null>(null)
  const [count, setCount] = React.useState(BRANDS.length)
  const [speed, setSpeed] = React.useState(1)
  /** Times the browser took the graphics memory back. After a second time, show the list. */
  const [losses, setLosses] = React.useState(0)
  const onLost = React.useCallback(() => setLosses((n) => n + 1), [])
  const full = count >= MAX_SHEEP

  // The box and toolbar follow a walking sheep, so they are moved without re-rendering.
  const follow = React.useCallback((box: SheepBox) => {
    const stage = stageRef.current
    const label = labelRef.current
    const tools = toolsRef.current
    if (!stage || !boxRef.current || !label || !tools) return
    const { x, y, size } = box
    const w = stage.clientWidth
    const h = stage.clientHeight
    boxRef.current.style.transform = `translate(${x - size / 2}px, ${y - size / 2}px)`
    boxRef.current.style.width = boxRef.current.style.height = `${size}px`

    const hold = (value: number, half: number) => Math.min(Math.max(value, half + 6), w - half - 6)
    const under = y + size / 2 + 8
    const room = 34 + tools.offsetHeight + 10
    // Above the sheep when there is no room below it.
    const flipped = under + room > h
    const labelTop = flipped ? y - size / 2 - 34 : under
    label.style.transform = `translate(${hold(x, label.offsetWidth / 2) - label.offsetWidth / 2}px, ${labelTop}px)`
    // Stays still under the mouse, so a walking sheep never carries a button away.
    if (tools.matches(":hover") && tools.style.transform) return
    const toolsTop = flipped ? labelTop - tools.offsetHeight - 8 : labelTop + 34
    tools.style.transform = `translate(${hold(x, tools.offsetWidth / 2) - tools.offsetWidth / 2}px, ${toolsTop}px)`
  }, [])

  const drawLoop = React.useCallback((points: [number, number][] | null) => {
    const loop = loopRef.current
    if (!loop) return
    loop.getAnimations().forEach((animation) => animation.cancel())
    if (points) {
      loop.setAttribute("d", `M${points.map((p) => p.join(" ")).join("L")}`)
      loop.style.opacity = "1"
    } else {
      loop.style.opacity = "0"
      loop.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: "ease-out" })
    }
  }, [])

  const toolButton =
    "flex h-11 items-center justify-center rounded-lg text-[13px] font-medium text-[#33372c] transition-colors duration-100 hover:bg-black/[0.07] focus-visible:outline-2 focus-visible:outline-[#0038FF] disabled:pointer-events-none disabled:opacity-35 sm:h-9"
  const barButton =
    "min-h-11 rounded-full px-5 text-[13.5px] font-semibold transition-[background-color,scale] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0038FF] active:scale-[0.97]"

  const plainList = (
  <ul className="flex h-full flex-wrap content-center justify-center gap-3 p-6">
    {BRANDS.map((brand) => (
      <li key={brand.name} className="rounded-full bg-white px-4 py-2 text-[14px] font-medium">
        {brand.name}
      </li>
    ))}
  </ul>
  )

  const shared = {
    running: visible,
    tags: BRANDS,
    newTag: NEW_SHEEP,
    land: phone ? TALL : WIDE,
    speed,
    reducedMotion,
    handleRef: farmRef,
    onSelect: setSelected,
    onCount: setCount,
    onBox: follow,
  }

  return (
    <div
      onKeyDown={(event) => {
        if (event.key === "Escape") farmRef.current?.select(null)
      }}
    >
      {/* The same sheep for keyboards and screen readers; each opens its toolbar. */}
      <ul className="sr-only">
        {BRANDS.map((brand, i) => (
          <li key={brand.name}>
            <button type="button" onFocus={() => farmRef.current?.select(i)} onClick={() => {
              farmRef.current?.select(i)
              requestAnimationFrame(() => toolsRef.current?.querySelector("button")?.focus())
            }}>
              {brand.name}: {brand.work}
            </button>
          </li>
        ))}
      </ul>

      <div
        ref={stageRef}
        data-spider="off"
        className="relative aspect-[0.82] w-full overflow-hidden select-none sm:aspect-[1.62]"
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") farmRef.current?.select(null)
        }}
      >
        {near && losses > 1 && plainList}
        {near && losses < 2 && (
          <SceneBoundary
            fallback={plainList}
          >
            {light ? (
              <LiteScene key={phone ? "phone" : "wide"} {...shared} />
            ) : (
              <Scene key={`${phone ? "phone" : "wide"}${losses}`} {...shared} onLost={onLost} onDraw={drawLoop} />
            )}
          </SceneBoundary>
        )}

        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
          <path
            ref={loopRef}
            fill="none"
            stroke="#fff"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.95"
          />
        </svg>

        <div className={selected ? "" : "invisible"}>
          <div
            ref={boxRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 border-[1.5px] border-[#0038FF]"
          >
            {["-top-1 -left-1", "-top-1 -right-1", "-bottom-1 -left-1", "-right-1 -bottom-1"].map((corner) => (
              <span key={corner} className={`absolute size-[7px] border-[1.5px] border-[#0038FF] bg-white ${corner}`} />
            ))}
          </div>

          <div
            ref={labelRef}
            className="absolute top-0 left-0 rounded-md bg-[#0038FF] px-2.5 py-1 text-[12.5px] leading-[18px] font-medium whitespace-nowrap text-white"
          >
            {selected?.tag.isNew ? (
              <a href="#contact" className="underline-offset-2 hover:underline">
                {selected.tag.name} <span className="font-semibold">{selected.tag.work} →</span>
              </a>
            ) : (
              <span role="status">
                <span className="font-semibold">{selected?.tag.name}</span> · {selected?.tag.work}
              </span>
            )}
          </div>

          <div
            ref={toolsRef}
            role="toolbar"
            aria-label={selected ? `${selected.tag.name} sheep` : undefined}
            className="absolute top-0 left-0 flex items-center gap-0.5 rounded-xl bg-[#f3f2e9]/95 p-1.5 shadow-[0_6px_20px_rgb(30_50_10/0.22)]"
          >
            {MODES.filter((mode) => !(mode.moves && reducedMotion)).map((mode) => (
              <button
                key={mode.id}
                type="button"
                aria-pressed={selected?.mode === mode.id}
                className={`${toolButton} px-2.5 sm:px-3 ${selected?.mode === mode.id ? "bg-[#cdd5b4]" : ""}`}
                onClick={() => farmRef.current?.act(mode.id)}
              >
                {mode.label}
              </button>
            ))}
            <span aria-hidden="true" className="mx-1 h-5 w-px bg-black/15" />
            <button type="button" aria-label="Turn left" className={`${toolButton} w-9 max-sm:hidden`} onClick={() => farmRef.current?.turn(1)}>
              <ToolIcon>
                <path d="M4.500 3.500v4h4M4.800 7.300a6.300 6.300 0 1 1-1 4.200" />
              </ToolIcon>
            </button>
            <button type="button" aria-label="Turn right" className={`${toolButton} w-9 max-sm:hidden`} onClick={() => farmRef.current?.turn(-1)}>
              <ToolIcon>
                <path d="M15.500 3.500v4h-4M15.200 7.300a6.300 6.300 0 1 0 1 4.200" />
              </ToolIcon>
            </button>
            <span aria-hidden="true" className="mx-1 h-5 w-px bg-black/15 max-sm:hidden" />
            <button type="button" aria-label="Duplicate sheep" disabled={full} className={`${toolButton} w-10 sm:w-9`} onClick={() => farmRef.current?.copy()}>
              <ToolIcon>
                <rect x="7" y="7" width="9.500" height="9.500" rx="1.500" />
                <path d="M13 4.500V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h.5" />
              </ToolIcon>
            </button>
            <button type="button" aria-label="Remove sheep" className={`${toolButton} w-10 sm:w-9`} onClick={() => farmRef.current?.remove()}>
              <ToolIcon>
                <path d="M3.500 5.500h13M8 5.500v-2h4v2M5.500 5.500l.7 11h7.600l.7-11" />
              </ToolIcon>
            </button>
          </div>
        </div>
      </div>

      <div className={`mt-5 flex flex-wrap items-center justify-center gap-2.5 px-5 ${losses > 1 ? "hidden" : ""}`}>
        <button
          type="button"
          disabled={full}
          className={`${barButton} bg-[#0038FF] text-white hover:bg-[#002fd6] disabled:opacity-50`}
          onClick={() => farmRef.current?.add()}
        >
          {full ? "The field is full" : "Add sheep"}
        </button>
        {!reducedMotion && (
          <div role="group" aria-label="Speed" className="flex rounded-full bg-white p-1">
            {SPEEDS.map((option) => (
              <button
                key={option.label}
                type="button"
                aria-pressed={speed === option.value}
                className={`min-h-9 rounded-full px-3.5 text-[13px] font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#0038FF] ${
                  speed === option.value ? "bg-[#111216] text-white" : "text-[#475569] hover:text-[#111216]"
                }`}
                onClick={() => setSpeed(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
        <button
          type="button"
          className={`${barButton} bg-white text-[#111216] hover:bg-[#e9ebf2]`}
          onClick={() => farmRef.current?.regrow()}
        >
          Reset grass
        </button>
      </div>
    </div>
  )
}
