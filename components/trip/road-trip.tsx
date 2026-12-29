"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { CheckpointList, CheckpointNote, HeadingNote } from "@/components/trip/checkpoints"
import { CodeCta } from "@/components/code-cta"
import { DETAILED_PORTFOLIO } from "@/components/trip/content"
import { DriveStick } from "@/components/trip/drive-stick"
import { DesignViewer } from "@/components/trip/design-viewer"
import { LoadingPaper } from "@/components/trip/loading-paper"
import { LookAround } from "@/components/trip/look-around"
import { RickshawRadio } from "@/components/trip/rickshaw-radio"
import { ShopTour } from "@/components/trip/shop-tour"
import { BUTTON, cn, FLOAT, SOFT, WHITE, YELLOW } from "@/components/trip/ui"
import { useWeather, WeatherMenu } from "@/components/trip/weather-menu"
import { HandIcon, HandPane } from "@/components/trip/view-hand"
import { CHAI, JOBS, OFFERS, SKILLS, TESTIMONIALS, WORK } from "@/components/trip/tour-cards"
import { MOODS, type Mode, type PageLayout, type Side, type Stop, type StopId, type WorldHandle } from "@/components/trip/world"
import { smallSrc, type GalleryPhoto } from "@/lib/gallery-types"
import { useHandheld } from "@/lib/use-handheld"
import { useReducedMotion } from "@/lib/use-reduced-motion"

const Scene = dynamic(() => import("@/components/trip/trip-scene"), { ssr: false })
const SeaView = dynamic(() => import("@/components/trip/sea-view"), { ssr: false })

/** Keys that turn, and keys that set off. */
const TURNS: Record<string, number> = { arrowleft: -1, a: -1, arrowright: 1, d: 1 }
const GAS: Record<string, number> = { arrowup: 1, w: 1, arrowdown: -1, s: -1 }
const BRAKE = [" ", "backspace"]

/** The side each stop leaves open for the rickshaw, so the road zigzags past the words. */
const FREE: Record<StopId, Side> = { top: "right", city: "left", seaview: "right", bazaar: "left", dhaba: "right", store: "left", valley: "right", mountains: "left", contact: "right" }

const SHOPS: StopId[] = ["bazaar", "dhaba", "store", "valley", "mountains", "contact"]

/** Every shop is a checkpoint, in the order of the road. */
const CHECKPOINTS: { id: StopId; name: string }[] = [
  { id: "bazaar", name: "My work" },
  { id: "dhaba", name: "Skills" },
  { id: "store", name: "Experience" },
  { id: "valley", name: "Testimonials" },
  { id: "mountains", name: "Services" },
  { id: "contact", name: "Contact" },
]

/** Without 3D the page still reads well on plain colour. */
class SceneBoundary extends React.Component<{ children: React.ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onFail()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

const CARD = "pointer-events-auto overflow-hidden rounded-[22px] bg-white text-[#111216] shadow-[0_30px_60px_-24px_rgb(50_10_80/0.6)] md:rounded-[28px]"

interface RoadTripProps {
  photos: GalleryPhoto[]
  /** CSS font family with Urdu letters, for the painted signs. */
  urduFont: string
  /** For visitors from the US: a car, and every sign in English. */
  us?: boolean
}

/** The whole portfolio as one drive down the page, from Karachi to the mountains. */
export function RoadTrip({ photos, urduFont, us = false }: RoadTripProps) {
  const reducedMotion = useReducedMotion()
  const light = useHandheld()
  const weather = useWeather()
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const worldRef = React.useRef<WorldHandle | null>(null)
  const [layout, setLayout] = React.useState<PageLayout | null>(null)
  const [ready, setReady] = React.useState(false)
  const [lost, setLost] = React.useState(false)
  const [loaded, setLoaded] = React.useState(0)
  /** The paper is gone; the city is up. */
  const [burnt, setBurnt] = React.useState(false)
  const [shown, setShown] = React.useState(false)
  const [place, setPlace] = React.useState<{ name: string; stop: StopId }>({ name: "Karachi", stop: "top" })
  const [mode, setMode] = React.useState<Mode>("scroll")
  const [near, setNear] = React.useState<StopId | null>(null)
  const [opened, setOpened] = React.useState<StopId | null>(null)
  const [design, setDesign] = React.useState<number | null>(null)
  const [radio, setRadio] = React.useState(false)
  const [looking, setLooking] = React.useState(false)
  /** Sea View is open, a scene of its own. */
  const [sea, setSea] = React.useState(false)
  const [riding, setRiding] = React.useState(false)
  const [moved, setMoved] = React.useState(false)
  const [reached, setReached] = React.useState<StopId[]>([])
  /** The shop it is riding to because its name was pressed. */
  const [heading, setHeading] = React.useState<StopId | null>(null)
  const [fresh, setFresh] = React.useState<StopId | null>(null)
  const [hand, setHand] = React.useState(false)
  /** The welcome card is still on the screen. */
  const [greeting, setGreeting] = React.useState(true)
  const modeRef = React.useRef<Mode>("scroll")
  const nearRef = React.useRef<StopId | null>(null)
  const land = React.useRef<number | null>(null)
  const designs = React.useMemo(() => photos.map(({ id, width, height }) => ({ src: smallSrc(id), shape: width / height })), [photos])

  // Never wait for ever: a slow line opens the city with what there is, and without a city the words are enough.
  React.useEffect(() => {
    const timer = window.setTimeout(() => (worldRef.current ? setReady(true) : setShown(true)), 40000)
    return () => window.clearTimeout(timer)
  }, [])

  // Every visit starts at the start of the road, also after a reload halfway.
  React.useLayoutEffect(() => {
    const before = history.scrollRestoration
    history.scrollRestoration = "manual"
    window.scrollTo({ top: 0, behavior: "instant" })
    return () => {
      history.scrollRestoration = before
    }
  }, [])

  // Measure the page, so each stop is reached as its words come up.
  React.useEffect(() => {
    const root = rootRef.current
    if (!root) return
    let width = 0
    let view = 0
    const measure = () => {
      // A phone's address bar changes the height while scrolling; that is not a new layout.
      if (window.innerWidth !== width || Math.abs(window.innerHeight - view) > 140) {
        width = window.innerWidth
        view = window.innerHeight
      }
      // Put away, the page keeps its shape; only the size of the screen matters then.
      if (modeRef.current !== "scroll") {
        setLayout((now) => now && { ...now, width: root.clientWidth, view })
        return
      }
      const stops = Array.from(root.querySelectorAll<HTMLElement>("[data-stop]"), (section): Stop => {
        const card = section.querySelector("[data-card]")!.getBoundingClientRect()
        return { id: section.dataset.stop as StopId, free: section.dataset.free as Side, top: card.top + window.scrollY, bottom: card.bottom + window.scrollY }
      })
      setLayout({ width: root.clientWidth, view, stops })
    }
    const watch = new ResizeObserver(measure)
    watch.observe(root)
    return () => watch.disconnect()
  }, [])

  React.useEffect(() => {
    const card = rootRef.current?.querySelector("#top [data-card]")
    if (!card) return
    const watch = new IntersectionObserver(([entry]) => setGreeting(entry.isIntersecting))
    watch.observe(card)
    return () => watch.disconnect()
  }, [])

  const go = React.useCallback((next: Mode) => {
    const world = worldRef.current
    const now = modeRef.current
    if (!world || now === next) return
    if (now === "drive" && next === "scroll") land.current = world.scrollHere()
    modeRef.current = next
    // Otherwise Enter and Space would press the same button again while driving.
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    world.setMode(next)
    setOpened(null)
    setMode(next)
  }, [])
  const leave = React.useCallback(() => go("scroll"), [go])
  const enter = React.useCallback((stop: StopId) => {
    if (stop !== "seaview") return setOpened(stop)
    worldRef.current?.wheel(0, 0, false)
    setSea(true)
  }, [])
  const leaveSea = React.useCallback(() => setSea(false), [])

  // To a shop: first it says where it is heading, then the rickshaw rides there and the page scrolls along.
  const jump = React.useCallback((stop: StopId) => {
    const world = worldRef.current
    // Already in front of it.
    if (!world || (modeRef.current === "scroll" && nearRef.current === stop)) return
    go("scroll")
    setFresh(null)
    world.rideTo(stop, () => setHeading((now) => (now === stop ? null : now)))
    setHeading(stop)
  }, [go])

  // Whoever scrolls takes over from the ride.
  React.useEffect(() => {
    if (!heading) return
    const stop = () => worldRef.current?.rideTo(null)
    const onKey = (event: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", "Escape"].includes(event.key)) stop()
    }
    window.addEventListener("wheel", stop, { passive: true })
    window.addEventListener("touchmove", stop, { passive: true })
    window.addEventListener("keydown", onKey)
    return () => {
      window.removeEventListener("wheel", stop)
      window.removeEventListener("touchmove", stop)
      window.removeEventListener("keydown", onKey)
    }
  }, [heading])

  // The camera goes to the shop, and back when the words close.
  React.useEffect(() => worldRef.current?.visit(opened), [opened])

  // With the hand put away, the ride along the page shows the front of every shop again. While driving the view stays as it was set.
  React.useEffect(() => {
    if (!hand && mode === "scroll") worldRef.current?.aim(null)
  }, [hand, mode])

  // The page holds still while driving or looking up, then carries on from where the rickshaw is.
  React.useLayoutEffect(() => {
    if (mode === "scroll") {
      if (land.current !== null) window.scrollTo({ top: land.current, behavior: "instant" })
      land.current = null
      return
    }
    const root = document.documentElement
    root.style.overflow = "hidden"
    return () => {
      root.style.overflow = ""
    }
  }, [mode])

  /** The driving keys that are down now. */
  const heldRef = React.useRef(new Set<string>())
  const press = React.useCallback(() => {
    const held = heldRef.current
    let [gas, turn] = [0, 0]
    for (const key of held) {
      gas += GAS[key] ?? 0
      turn += TURNS[key] ?? 0
    }
    worldRef.current?.wheel(Math.sign(gas), Math.sign(turn), BRAKE.some((key) => held.has(key)))
  }, [])
  // Nothing stays pressed when something else takes the keys.
  React.useEffect(() => {
    const drop = () => {
      heldRef.current.clear()
      press()
    }
    drop()
    window.addEventListener("blur", drop)
    return () => window.removeEventListener("blur", drop)
  }, [mode, opened, looking, sea, press])

  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target instanceof Element ? event.target : null
      if (event.ctrlKey || event.metaKey || event.altKey || target?.closest("input, textarea, dialog")) return
      // The building being looked at has keys of its own.
      if (looking || sea) return
      const key = event.key.toLowerCase()
      if (key === "h" && !event.repeat) worldRef.current?.honk()
      if (key === "enter" && near && !opened && !target?.closest("button, a")) enter(near)
      if (key === "escape" && !event.defaultPrevented) {
        if (opened) setOpened(null)
        else if (hand) setHand(false)
        else if (modeRef.current !== "scroll") leave()
      }
      // At a shop, the arrows scroll the words.
      if (modeRef.current !== "drive" || opened) return
      if (!(key in TURNS) && !(key in GAS) && !BRAKE.includes(key)) return
      if (key === " " && target?.closest("button, a")) return
      event.preventDefault()
      heldRef.current.add(key)
      if (key in GAS) setMoved(true)
      press()
    }
    const onUp = (event: KeyboardEvent) => {
      if (heldRef.current.delete(event.key.toLowerCase())) press()
    }
    window.addEventListener("keydown", onKey)
    window.addEventListener("keyup", onUp)
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("keyup", onUp)
    }
  }, [near, opened, looking, sea, hand, enter, leave, press])

  const onPlace = React.useCallback((name: string, stop: StopId) => setPlace({ name, stop }), [])
  const reachedRef = React.useRef(new Set<StopId>())
  React.useEffect(() => {
    if (!fresh) return
    const timer = window.setTimeout(() => setFresh(null), 3600)
    return () => window.clearTimeout(timer)
  }, [fresh])
  const onAim = React.useCallback((round: number, up: number, zoom: number) => worldRef.current?.aim([round, up, zoom]), [])
  const onTap = React.useCallback((clientX: number, clientY: number) => {
    rootRef.current?.querySelector("canvas")?.dispatchEvent(new MouseEvent("click", { clientX, clientY }))
  }, [])
  const onVisit = React.useCallback((stop: StopId) => {
    if (nearRef.current === stop) enter(stop)
  }, [enter])
  const onNear = React.useCallback((stop: StopId | null) => {
    nearRef.current = stop
    setNear(stop)
    if (stop) setHeading(null)
    if (stop && SHOPS.includes(stop) && !reachedRef.current.has(stop)) {
      reachedRef.current.add(stop)
      setReached([...reachedRef.current])
      setFresh(stop)
    }
    // Driving off closes what was open.
    if (!stop) setOpened(null)
  }, [])
  const onSteer = React.useCallback((x: number, y: number) => {
    worldRef.current?.steer(x, y)
    if (x || y) setMoved(true)
  }, [])
  const onLook = React.useCallback(() => {
    worldRef.current?.rideTo(null)
    setRiding(false)
    setLooking(true)
  }, [])
  const onRide = React.useCallback(() => {
    worldRef.current?.rideTo(null)
    setRadio(true)
    setRiding(true)
    setLooking(true)
  }, [])
  const onPlaying = React.useCallback((playing: boolean) => worldRef.current?.dance(playing), [])
  const onOrbit = React.useCallback((round: number, up: number, zoom: number) => worldRef.current?.orbit(round, up, zoom) ?? 1, [])
  const lookAway = React.useCallback(() => {
    worldRef.current?.lookAway()
    setLooking(false)
  }, [])
  const onPin = React.useCallback((element: HTMLElement | null) => worldRef.current?.pinTo(element), [])
  const onLoad = React.useCallback((done: number) => setLoaded((now) => Math.max(now, done)), [])
  const onReady = React.useCallback(() => setReady(true), [])
  const onShown = React.useCallback(() => setShown(true), [])
  const onBurnt = React.useCallback(() => setBurnt(true), [])
  const onAlight = React.useCallback(() => worldRef.current?.open(), [])
  const onLost = React.useCallback(() => {
    setLost(true)
    setShown(true)
    setLooking(false)
    modeRef.current = "scroll"
    setMode("scroll")
  }, [])
  const onStep = React.useCallback((step: number) => worldRef.current?.look(step), [])
  const onPoint = React.useCallback((x: number, y: number) => worldRef.current?.point(x, y) ?? false, [])
  const onPress = React.useCallback((x: number, y: number) => worldRef.current?.press(x, y), [])
  const close = React.useCallback(() => setOpened(null), [])
  const tour = (id: StopId) => ({
    id,
    side: FREE[id] === "left" ? ("right" as const) : ("left" as const),
    flat: lost ? MOODS[id].ground : undefined,
    open: opened === id,
    onStep,
    onPoint,
    onPress,
    onClose: close,
  })
  const driving = mode === "drive"
  const can3D = ready && !lost

  return (
    <div ref={rootRef} style={{ backgroundColor: MOODS.top.ground }} className="relative overflow-x-clip selection:bg-[#0038FF] selection:text-white">
      <style>{`
        .trip-tour { scrollbar-width: none; container-type: size; --tour-height: 100cqh }
        @media (prefers-reduced-motion: no-preference) {
          .trip-visit { animation: trip-visit 0.45s cubic-bezier(0.2, 1.4, 0.4, 1) }
          .trip-call { animation: trip-visit 0.45s cubic-bezier(0.2, 1.4, 0.4, 1), trip-call 1.5s ease-in-out 0.45s infinite }
          .trip-call:hover, .trip-call:focus-visible { animation-play-state: paused }
          @keyframes trip-call {
            0%, 100% { transform: scale(1); box-shadow: 0 8px 20px -8px rgb(50 10 80 / 0.6), 0 0 0 0 rgb(255 255 255 / 0.85) }
            50% { transform: scale(1.09); background-color: #2a5bff; box-shadow: 0 8px 20px -8px rgb(50 10 80 / 0.6), 0 0 0 16px rgb(255 255 255 / 0) }
          }
          .trip-heading { animation: trip-heading 0.5s cubic-bezier(0.22, 1.2, 0.36, 1) }
          @keyframes trip-heading { from { opacity: 0; transform: translateY(-28px) scale(0.92) } }
          .trip-road { animation: trip-road 0.7s linear infinite }
          @keyframes trip-road { to { stroke-dashoffset: -14 } }
          .trip-check { animation: trip-check 3.6s both }
          .trip-tick { stroke-dasharray: 1; animation: trip-tick 0.5s cubic-bezier(0.6, 0, 0.2, 1) 0.25s both }
          @keyframes trip-tick { from { stroke-dashoffset: 1 } to { stroke-dashoffset: 0 } }
          @keyframes trip-check {
            0% { opacity: 0; transform: translateY(-24px) scale(0.9); animation-timing-function: cubic-bezier(0.22, 1.3, 0.36, 1) }
            16%, 90% { opacity: 1; transform: none }
            100% { opacity: 0; transform: translateY(-14px) scale(0.97) }
          }
          @keyframes trip-visit { from { opacity: 0; scale: 0.7; translate: 0 16px } }
        }
      `}</style>

      {layout && !lost && (
        <div aria-hidden="true" className="fixed inset-x-0 top-0 h-lvh">
          <SceneBoundary onFail={onLost}>
            <Scene
              layout={layout}
              light={light}
              paused={sea}
              reducedMotion={reducedMotion}
              urduFont={urduFont}
              us={us}
              designs={designs}
              weather={weather}
              handleRef={worldRef}
              onVisit={onVisit}
              onPlace={onPlace}
              onNear={onNear}
              onDesign={setDesign}
              onLook={onLook}
              onRide={onRide}
              onLoad={onLoad}
              onReady={onReady}
              onShown={onShown}
              onLost={onLost}
            />
          </SceneBoundary>
        </div>
      )}

      {can3D && shown && hand && !opened && !looking && <HandPane wheel={driving} onAim={onAim} onTap={onTap} />}

      <section
        id="top"
        data-stop="top"
        data-free={FREE.top}
        inert={!shown || mode !== "scroll" || looking || sea}
        className={cn(
          (mode !== "scroll" || looking) && "invisible",
          "pointer-events-none relative h-svh px-3 pt-[68px] md:flex md:items-center md:px-[max(40px,calc((100vw-1240px)/2))] md:pt-0"
        )}
      >
        <div data-card className={cn(CARD, "trip-enter w-full transition-[opacity,translate] duration-700 ease-out md:w-[min(42vw,520px)]", !shown && "translate-y-10 opacity-0")}>
          <div className="px-5 pt-4 pb-5 sm:px-8 sm:pt-7 sm:pb-9">
            <h1 className="headline-serif text-[clamp(38px,11vw,50px)] md:text-[clamp(46px,5.2vw,70px)]">Hello! I&apos;m Sameer Ahmed.</h1>
            <p className="mt-3 max-w-[36ch] text-[15.5px] leading-relaxed text-[#3c4350] md:mt-5 md:text-[17.5px]">
              I design apps, websites and brands in Karachi. Scroll to ride along, or take the wheel yourself.{can3D && ` ${light ? "Tap" : "Click"} any building or object to explore it up close. Explore the ${us ? "car" : "rickshaw"} too: step inside, turn on the radio and listen to music.`}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3 md:mt-7">
              <CodeCta href={DETAILED_PORTFOLIO} label="Visit detailed portfolio" />
              {can3D && (
                <button type="button" onClick={() => go("drive")} className="min-h-[54px] rounded-full bg-[#fbc926] px-6 text-[15px] font-semibold whitespace-nowrap transition-[background-color,scale] duration-150 hover:bg-[#ffd94f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0038FF] active:scale-95 sm:text-[16px]">
                  Drive yourself
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* The road: a long drive to each shop, then room to stop in front of it. */}
      {!lost && (
        <div aria-hidden="true">
          {SHOPS.map((id, i) => (
            <div key={id} data-stop={id} data-free={FREE[id]}>
              <div className={i ? "h-[105svh]" : "h-[250svh]"} />
              <div data-card className="h-[65svh]" />
            </div>
          ))}
        </div>
      )}

      <ShopTour {...tour("bazaar")} name="My work"
        cards={[
          ...(photos.length > 0 && can3D ? [{ title: "Designs on the board", note: light ? "Tap one to open it." : "Point at one and it pops out. Click to open it.", low: true }] : []),
          ...WORK,
        ]} />
      <ShopTour {...tour("dhaba")} name="Skills" cards={SKILLS} />
      <ShopTour {...tour("store")} name="Experience" cards={JOBS} />
      <ShopTour {...tour("valley")} name="Testimonials" cards={TESTIMONIALS} />
      <ShopTour {...tour("mountains")} name="What you can hire me for" cards={OFFERS} />
      <ShopTour {...tour("contact")} name="Contact" cards={CHAI} />

      {!lost && <div aria-hidden="true" className="h-[30svh]" />}

      {!burnt && <LoadingPaper done={loaded} burn={ready || lost || shown} reducedMotion={reducedMotion} onAlight={onAlight} onBurnt={onBurnt}>
          <p className="headline-serif mx-auto mt-[max(7svh,28px)] w-[min(90vw,640px)] text-[clamp(30px,8vw,46px)] leading-[1.08]">Sameer Ahmed</p>
          <p className="mx-auto mt-2 max-w-[34ch] px-4 text-[15.5px] leading-relaxed md:text-[17px]">UI/UX and brand designer in Karachi. Apps, websites, logos and print since 2019.</p>
          <a href={DETAILED_PORTFOLIO} target="_blank" rel="noreferrer" className="absolute bottom-[max(20px,env(safe-area-inset-bottom))] left-1/2 inline-flex min-h-11 -translate-x-1/2 items-center px-4 text-[15px] font-semibold whitespace-nowrap underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-[#0038FF]">
            In a hurry? See my portfolio
          </a>
        </LoadingPaper>}

      {/* On the shop itself: the scene moves it along. */}
      {can3D && near && !opened && !looking && !sea && (
        <div ref={onPin} className="pointer-events-none fixed top-0 left-0 z-20 size-0">
          <div className="absolute -translate-x-1/2 -translate-y-1/2">
            <button type="button" onClick={() => enter(near)} className={cn(BUTTON, "trip-call bg-[#0038FF] text-white hover:bg-[#002bc4] focus-visible:outline-white min-h-14 border-[3px] border-white px-8 text-[17px]")}>
              Visit
              {!light && <kbd className="ml-2.5 rounded-md bg-white/20 px-2 py-0.5 font-sans text-[12px]">Enter</kbd>}
            </button>
          </div>
        </div>
      )}

      {can3D && shown && (
        <CheckpointList points={CHECKPOINTS} done={reached} at={heading ?? place.stop} shown={!(mode === "scroll" && greeting) && !opened && !looking && !sea} onGo={jump} />
      )}

      {can3D && shown && (
        <div
          className={cn(
            "pointer-events-none fixed inset-x-0 bottom-[max(14px,env(safe-area-inset-bottom))] z-20 flex flex-col items-center gap-3 px-3 md:transition-transform md:duration-500",
            (opened || looking || sea) && "hidden",
            // Out of the way of the words.
            mode === "scroll" && place.stop === "top" && "md:translate-x-[min(25vw,calc(50vw-390px))]"
          )}
        >
          {driving && light && (
            // Clear of the checkpoints on the left.
            <div className="max-md:translate-x-16">
              <DriveStick onSteer={onSteer} />
            </div>
          )}
          {hand && (
            <div className={cn("trip-visit pointer-events-auto flex items-center rounded-full bg-white p-1 text-[14px] font-semibold text-[#111216]", FLOAT)}>
              <p className="pr-2 pl-3.5 max-sm:hidden">Drag to turn the view</p>
              {[
                { name: "Closer", sign: "+", by: 0.8 },
                { name: "Further", sign: "−", by: 1.25 },
              ].map(({ name, sign, by }) => (
                <button key={name} type="button" aria-label={name} onClick={() => onAim(0, 0, by)} className={cn(SOFT, "size-11 text-[22px] leading-none")}>
                  {sign}
                </button>
              ))}
              <button type="button" onClick={() => worldRef.current?.aim(null)} className={cn(SOFT, "min-h-11 px-4")}>
                Reset
              </button>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-center gap-2">
                <span role="status" className="sr-only">
                  {place.name}
                </span>
                <a href={DETAILED_PORTFOLIO} target="_blank" rel="noreferrer" className={cn(BUTTON, "flex items-center bg-[#0038FF] text-white hover:bg-[#002bc4] focus-visible:outline-white md:order-last")}>
                  <span className="max-md:hidden">Visit my portfolio</span>
                  <span className="md:hidden">My portfolio</span>
                </a>
                <span aria-hidden="true" className="h-0 basis-full md:hidden" />
                <button
                  type="button"
                  aria-label="Move the view by hand"
                  title="Move the view by hand"
                  aria-pressed={hand}
                  onClick={() => setHand(!hand)}
                  className={cn(BUTTON, hand ? YELLOW : WHITE, "grid w-11 place-items-center p-0!")}
                >
                  <HandIcon />
                </button>
                <button type="button" onClick={() => worldRef.current?.honk()} className={cn(BUTTON, WHITE)}>
                  Honk
                </button>
                <button type="button" aria-pressed={radio} onClick={() => setRadio(!radio)} className={cn(BUTTON, radio ? YELLOW : WHITE)}>
                  Radio
                </button>
                {driving ? (
                  <button type="button" onClick={leave} className={cn(BUTTON, WHITE)}>
                    Stop driving
                  </button>
                ) : (
                  <button type="button" onClick={() => go("drive")} className={cn(BUTTON, WHITE)}>
                    Drive
                  </button>
                )}
          </div>
        </div>
      )}

      {driving && !moved && !looking && !sea && (
        <p role="status" className={cn("pointer-events-none fixed top-[68px] left-1/2 md:top-4 z-20 w-max max-w-[92vw] -translate-x-1/2 rounded-full bg-white px-5 py-3 text-center text-[14.5px] font-semibold text-[#111216]", FLOAT)}>
          {light
              ? "Push the stick to drive. Every yellow ring is a checkpoint."
              : "Hold the up arrow to go, down to brake and go back, left and right to turn. Every yellow ring is a checkpoint."}
        </p>
      )}

      {can3D && <CheckpointNote points={CHECKPOINTS} done={reached} fresh={looking || sea ? null : fresh} />}

      {can3D && burnt && <WeatherMenu weather={weather} />}

      {can3D && <HeadingNote points={CHECKPOINTS} to={heading} />}

      {radio && <RickshawRadio name={us ? "Car radio" : "Rickshaw radio"} low={looking || sea} side={opened ? FREE[opened] : "right"} onPlaying={onPlaying} onClose={() => setRadio(false)} />}

      {sea && <SeaView weather={weather} light={light} reducedMotion={reducedMotion} onClose={leaveSea} />}

      {looking && <LookAround light={light} riding={riding && (us ? "car" : "rickshaw")} onOrbit={onOrbit} onClose={lookAway} />}

      <DesignViewer photos={photos} open={design} setOpen={setDesign} />
    </div>
  )
}
