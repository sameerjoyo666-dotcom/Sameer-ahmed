import * as React from "react"
import { WEATHERS, type Weather } from "@/components/trip/weather"

const listeners = new Set<() => void>()
/** Every visit starts in winter. Another choice lasts until the page is loaded again. */
let chosen: Weather = "winter"

const choose = (next: Weather) => {
  chosen = next
  for (const tell of listeners) tell()
}

/** The weather that was chosen. */
export const useWeather = () =>
  React.useSyncExternalStore(
    (tell) => {
      listeners.add(tell)
      return () => void listeners.delete(tell)
    },
    () => chosen,
    () => "winter" as const
  )

const NAMES: Record<Weather, string> = { sunny: "Sunny", morning: "Morning", rainy: "Rainy", summer: "Summer", autumn: "Autumn", winter: "Winter" }

const ICONS: Record<Weather, { color: string; path: string }> = {
  sunny: { color: "#d08f00", path: "M12 7.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9ZM12 2v2M12 20v2M2 12h2M20 12h2M4.900 4.900l1.400 1.400M17.700 17.700l1.400 1.400M4.900 19.100l1.400-1.400M17.700 6.300l1.400-1.400" },
  morning: { color: "#e0703a", path: "M2.500 18.500h19M6.500 15a5.500 5.500 0 0 1 11 0M12 3v3.500M4.200 7.700l2 1.700M19.800 7.700l-2 1.700M7 21.500h10" },
  rainy: { color: "#3a78cf", path: "M7 14.500a4 4 0 0 1 .3-8 5.500 5.500 0 0 1 10.500 1.300A3.400 3.400 0 0 1 17.500 14.500ZM8.500 17.500l-1 3M12.500 17.500l-1 3M16.500 17.500l-1 3" },
  summer: { color: "#4d8a1e", path: "M12 21v-8M12 13C7 13 5 10 5 5.500c4.500 0 7 2.500 7 7.500ZM12 15.500c0-4 2-6 7-6 0 4-2.500 6-7 6ZM5 21h14" },
  autumn: { color: "#c85f10", path: "M5 19.500C4 11 9 4.500 19.500 4.500 20 15 13.500 20 5 19.500ZM3.500 21 14 10M9.500 14.500V10.500M9.500 14.500h4.500" },
  winter: { color: "#2f86c9", path: "M12 2.500v19M3.800 7.200l16.400 9.600M20.200 7.200 3.800 16.800M9.500 4 12 6.500 14.500 4M9.500 20l2.500-2.500 2.500 2.500" },
}

const Icon = ({ kind }: { kind: Weather }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke={ICONS[kind].color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={ICONS[kind].path} />
  </svg>
)

const PANEL = "pointer-events-auto bg-white text-[#111216] shadow-[0_18px_40px_-16px_rgb(30_20_10/0.5)]"

/** Top left: the weather now, and a list to change it. */
export function WeatherMenu({ weather }: { weather: Weather }) {
  const [open, setOpen] = React.useState(false)
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const buttonRef = React.useRef<HTMLButtonElement | null>(null)

  React.useEffect(() => {
    if (!open) return
    rootRef.current?.querySelector<HTMLElement>("[aria-checked=true]")?.focus()
    const away = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener("pointerdown", away, true)
    return () => document.removeEventListener("pointerdown", away, true)
  }, [open])

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!open) return
    // These keys are for the list now, not for the road.
    event.stopPropagation()
    if (event.key === "Escape" || event.key === "Tab") {
      setOpen(false)
      if (event.key === "Escape") buttonRef.current?.focus()
      return
    }
    const items = [...(rootRef.current?.querySelectorAll<HTMLElement>("[role=menuitemradio]") ?? [])]
    const at = items.indexOf(document.activeElement as HTMLElement)
    const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: items.length - 1 }[event.key]
    if (to === undefined) return
    event.preventDefault()
    items[(to + items.length) % items.length]?.focus()
  }

  return (
    <div ref={rootRef} onKeyDown={onKeyDown} className="pointer-events-none fixed top-[max(12px,env(safe-area-inset-top))] left-3 z-[36] md:top-5 md:left-5">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Weather: ${NAMES[weather]}`}
        onClick={() => setOpen(!open)}
        className={`${PANEL} flex min-h-11 items-center gap-2.5 rounded-full pr-3.5 pl-3.5 text-[14.5px] font-semibold transition-[scale] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-95`}
      >
        <Icon kind={weather} />
        {NAMES[weather]}
        <svg aria-hidden="true" viewBox="0 0 12 12" className={`size-3 transition-transform duration-200 ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 4l4 4 4-4" />
        </svg>
      </button>
      {open && (
        <div role="menu" aria-label="Weather" className={`${PANEL} trip-visit mt-2 w-[172px] rounded-[22px] p-1.5`}>
          {WEATHERS.map((kind) => (
            <button
              key={kind}
              type="button"
              role="menuitemradio"
              aria-checked={kind === weather}
              tabIndex={-1}
              onClick={() => {
                choose(kind)
                setOpen(false)
                buttonRef.current?.focus()
              }}
              className={`flex min-h-11 w-full items-center gap-3 rounded-2xl px-3 text-left text-[14.5px] font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#0038FF] ${kind === weather ? "bg-black/[0.07]" : "hover:bg-black/[0.04]"}`}
            >
              <Icon kind={kind} />
              {NAMES[kind]}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
