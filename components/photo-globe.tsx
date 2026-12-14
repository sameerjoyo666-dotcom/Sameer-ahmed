"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { animate, motion, useInView, useMotionValue, useTransform, type MotionValue } from "motion/react"
import { useHandheld } from "@/lib/use-handheld"
import { useReducedMotion } from "@/lib/use-reduced-motion"
import type { GlobeHandle, GlobePhoto, TilePose } from "@/components/photo-globe-scene"
import { FRAME, frameAspect, largeSrc, smallSrc, type GalleryPhoto } from "@/lib/gallery-types"

const Scene = dynamic(() => import("@/components/photo-globe-scene"), { ssr: false })

/** Shown only while developing, until the first real image is added. */
const SAMPLES: GlobePhoto[] = (
  [
    ["#0038ff", "#9db8ff", 400, 300],
    ["#f2553d", "#ffd0a8", 300, 400],
    ["#111216", "#5b6478", 400, 400],
    ["#e5b45b", "#fff1c9", 480, 300],
    ["#10b981", "#c9f7e3", 300, 400],
    ["#f78fb3", "#ffe3ec", 400, 400],
    ["#7c8dba", "#e4e9f7", 400, 300],
    ["#c99b7e", "#f6e7dc", 320, 400],
  ] as const
).map(([from, to, width, height], i) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`
  const src = `data:image/svg+xml,${encodeURIComponent(svg)}`
  return {
    id: `sample-${i}`,
    title: "Sample",
    text: "Add your own images at /admin.",
    width,
    height,
    small: src,
    large: src,
  }
})

interface Opened {
  photo: GlobePhoto
  pose: TilePose
  /** Opened by resting the mouse on it: closes again when the mouse leaves. */
  byHover: boolean
}

/** Browsers without WebGL get a plain grid instead. */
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

export function PhotoGlobe({ photos: gallery }: { photos: GalleryPhoto[] }) {
  const reducedMotion = Boolean(useReducedMotion())
  const photos = React.useMemo<GlobePhoto[]>(
    () =>
      gallery.length
        ? gallery.map((photo) => ({
            ...photo,
            small: smallSrc(photo.id),
            large: largeSrc(photo.id),
          }))
        : SAMPLES,
    [gallery]
  )

  const sectionRef = React.useRef<HTMLElement | null>(null)
  const blurRef = React.useRef<HTMLCanvasElement | null>(null)
  const globeRef = React.useRef<GlobeHandle | null>(null)
  const light = useHandheld()
  const near = useInView(sectionRef, { margin: "600px 0px", once: !light })
  const visible = useInView(sectionRef)

  const [inside, setInside] = React.useState(false)
  // With reduced motion the button switches views directly, instead of flying.
  const [jumpedIn, setJumpedIn] = React.useState(false)
  const [opened, setOpened] = React.useState<Opened | null>(null)
  const [closing, setClosing] = React.useState(false)
  const busy = React.useRef(false)
  const target = React.useRef<0 | 1>(0)
  /** Closed on purpose (click, Escape, scroll), so the mouse being there must not reopen it. */
  const dismissed = React.useRef(false)
  const mouse = React.useRef({ x: -1, y: -1 })
  const scrollAtOpen = React.useRef(0)
  const focusBefore = React.useRef<HTMLElement | null>(null)

  const getProgress = React.useCallback(() => {
    if (reducedMotion) return jumpedIn ? 1 : 0
    const section = sectionRef.current
    if (!section) return 0
    const rect = section.getBoundingClientRect()
    const room = rect.height - window.innerHeight
    if (room <= 0) return 0
    const scrolled = -rect.top / room
    const ramp = (from: number, to: number) => Math.min(1, Math.max(0, (scrolled - from) / (to - from)))
    // Phones fly in, pause inside, then fly back out before the next section.
    if (light) return ramp(0.05, 0.42) * (1 - ramp(0.6, 0.95))
    // A short pause on the globe first, and a longer one inside at the end.
    return ramp(0.08, 0.68)
  }, [reducedMotion, jumpedIn, light])

  const toggleInside = () => {
    if (reducedMotion) {
      setJumpedIn((was) => !was)
      return
    }
    const section = sectionRef.current
    if (!section) return
    const top = section.getBoundingClientRect().top + window.scrollY
    const room = section.offsetHeight - window.innerHeight
    const middle = top + room * 0.51
    // On phones, "outside" is at both ends: leave by the nearer one.
    const outside = light && window.scrollY >= middle - 2 ? top + room : top
    window.scrollTo({ top: inside ? outside : light ? middle : top + room * 0.8, behavior: "smooth" })
  }

  // One value drives the open photo, so a click halfway simply turns it round.
  const open = useMotionValue(0)
  const run = React.useCallback(
    (to: 0 | 1) => {
      target.current = to
      setClosing(to === 0)
      animate(open, to, {
        ...(reducedMotion
          ? { duration: 0.2, ease: "linear" as const }
          : { type: "spring" as const, stiffness: to ? 150 : 260, damping: to ? 23 : 31, restDelta: 0.003 }),
        onComplete: () => {
          if (to === 1) return
          busy.current = false
          globeRef.current?.release(dismissed.current)
          setOpened(null)
          focusBefore.current?.focus({ preventScroll: true })
        },
      })
    },
    [open, reducedMotion]
  )

  const pick = React.useCallback(
    (tile: number, photo: number, byHover: boolean) => {
      const globe = globeRef.current
      if (!globe || !blurRef.current || busy.current || tile < 0) return
      busy.current = true
      dismissed.current = false
      scrollAtOpen.current = window.scrollY
      focusBefore.current = byHover ? null : (document.activeElement as HTMLElement | null)
      open.set(0)
      setOpened({ photo: photos[photo], pose: globe.take(tile, blurRef.current), byHover })
      run(1)
    },
    [open, photos, run]
  )

  const toggle = React.useCallback(() => {
    const to = target.current ? 0 : 1
    dismissed.current = to === 0
    run(to)
  }, [run])

  const follow = React.useCallback(
    (over: boolean) => {
      if (!dismissed.current && over !== (target.current === 1)) run(over ? 1 : 0)
    },
    [run]
  )

  // Always know where the mouse is, so a photo can tell even if it left before opening.
  React.useEffect(() => {
    const track = (event: PointerEvent) => {
      if (event.pointerType === "mouse") mouse.current = { x: event.clientX, y: event.clientY }
    }
    const gone = () => {
      mouse.current = { x: -1, y: -1 }
    }
    const root = document.documentElement
    window.addEventListener("pointermove", track, { capture: true, passive: true })
    window.addEventListener("pointerout", track, { capture: true, passive: true })
    root.addEventListener("pointerleave", gone)
    return () => {
      window.removeEventListener("pointermove", track, { capture: true })
      window.removeEventListener("pointerout", track, { capture: true })
      root.removeEventListener("pointerleave", gone)
    }
  }, [])

  React.useEffect(() => {
    if (!opened || closing) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") toggle()
    }
    const onScroll = () => {
      if (Math.abs(window.scrollY - scrollAtOpen.current) > 50) toggle()
    }
    window.addEventListener("keydown", onKey)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("scroll", onScroll)
    }
  }, [opened, closing, toggle])

  const plainGrid = (
    <ul className="grid h-full grid-cols-3 content-center gap-3 p-6 sm:grid-cols-5">
      {photos.slice(0, 15).map((photo) => (
        <li key={photo.id}>
          {/* eslint-disable-next-line @next/next/no-img-element -- already resized on upload */}
          <img src={photo.small} alt={photo.title} className="aspect-square w-full object-contain" />
        </li>
      ))}
    </ul>
  )

  return (
    <section
      ref={sectionRef}
      id="gallery"
      aria-label="Photo gallery"
      className="relative h-[320svh] bg-[#f3f3f3] motion-safe:max-sm:h-[400svh] motion-safe:pointer-coarse:h-[400svh] motion-reduce:h-svh"
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        <SceneBoundary fallback={plainGrid}>
          {near && (
            <Scene
              photos={photos}
              reducedMotion={reducedMotion}
              light={light}
              running={visible}
              getProgress={getProgress}
              onInside={setInside}
              onPick={pick}
              handleRef={globeRef}
            />
          )}
        </SceneBoundary>

        {/* A blurred still of the globe fades in behind an opened photo. */}
        <motion.canvas
          ref={blurRef}
          aria-hidden="true"
          style={{ opacity: open }}
          className="pointer-events-none absolute inset-0 h-full w-full scale-[1.03] blur-[7px]"
        />

        <button
          type="button"
          onClick={toggleInside}
          className={`absolute bottom-6 left-1/2 min-h-11 -translate-x-1/2 rounded-full bg-[#1e1e1e] px-5 text-[13px] font-semibold text-white transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0038FF] ${
            opened ? "pointer-events-none opacity-0" : ""
          }`}
        >
          {inside ? "Step outside" : "Step inside"}
        </button>

        {/* The globe itself cannot be tabbed through, so every photo also has a button. */}
        <ul>
          {photos.map((photo, i) => (
            <li key={photo.id}>
              <button
                type="button"
                onClick={() => pick(globeRef.current?.nearest(i) ?? -1, i, false)}
                className="sr-only focus:not-sr-only focus:absolute focus:bottom-20 focus:left-1/2 focus:-translate-x-1/2 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-[13px] focus:shadow-lg"
              >
                Open {photo.title || `photo ${i + 1}`}
              </button>
            </li>
          ))}
        </ul>

        {opened && (
          <OpenPhoto
            {...opened}
            open={open}
            reducedMotion={reducedMotion}
            mouse={mouse}
            onToggle={toggle}
            onHover={follow}
          />
        )}
      </div>
    </section>
  )
}

interface OpenPhotoProps extends Opened {
  open: MotionValue<number>
  reducedMotion: boolean
  mouse: React.RefObject<{ x: number; y: number }>
  onToggle: () => void
  onHover: (over: boolean) => void
}

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), Math.max(min, max))

/** The tile, taken out of the globe: it starts exactly where the tile was. */
function OpenPhoto({ photo, pose, byHover, open, reducedMotion, mouse, onToggle, onHover }: OpenPhotoProps) {
  const photoRef = React.useRef<HTMLButtonElement | null>(null)
  const captioned = Boolean(photo.title || photo.text)

  // Open while the mouse is over it, checked against where the photo is right now.
  React.useEffect(() => {
    if (!byHover) return
    let frame = 0
    const check = () => {
      const r = photoRef.current?.getBoundingClientRect()
      const { x, y } = mouse.current
      if (r) onHover(x >= r.left && x <= r.right && y >= r.top && y <= r.bottom)
      frame = requestAnimationFrame(check)
    }
    frame = requestAnimationFrame(check)
    return () => cancelAnimationFrame(frame)
  }, [byHover, mouse, onHover])

  // Fit any shape into the window, leaving room for the text.
  const [size] = React.useState(() => {
    const aspect = frameAspect(photo.width, photo.height)
    const height = Math.min(
      window.innerHeight * (byHover ? 0.52 : captioned ? 0.62 : 0.72),
      (window.innerWidth * (byHover ? 0.5 : 0.88)) / aspect,
      900 / aspect
    )
    const width = height * aspect
    if (!byHover) return { height, width, x: 0, y: captioned ? window.innerHeight * -0.045 : 0 }
    // Grow where the tile is: clear of the window edges, and always under the mouse.
    const sideways = window.innerWidth / 2 - width / 2 - 20
    const top = -window.innerHeight / 2 + height / 2 + 24
    const bottom = window.innerHeight / 2 - height / 2 - (captioned ? 110 : 24)
    const under = (centre: number, pointer: number, length: number) =>
      clamp(centre, pointer - length / 2 + 24, pointer + length / 2 - 24)
    return {
      height,
      width,
      x: under(clamp(pose.x, -sideways, sideways), pose.pointer.x, width),
      y: under(clamp(pose.y, top, bottom), pose.pointer.y, height),
    }
  })

  const between = (from: number, to: number) => (t: number) =>
    reducedMotion ? to : from + (to - from) * t
  const x = useTransform(open, between(pose.x, size.x))
  const y = useTransform(open, between(pose.y, size.y))
  const scale = useTransform(open, between(pose.height / size.height, 1))
  const rotateZ = useTransform(open, between(pose.angle, 0))
  const rotateY = useTransform(open, between(0, -9))
  const rotateX = useTransform(open, between(0, 4))
  const opacity = useTransform(open, (t) => (reducedMotion ? t : 1))
  const textOpacity = useTransform(open, [0.7, 1], [0, 1])

  return (
    <div
      data-spider="off"
      className={`absolute inset-0 ${byHover ? "pointer-events-none" : ""}`}
      onClick={onToggle}
    >
      <motion.button
        ref={photoRef}
        type="button"
        autoFocus={!byHover}
        aria-label={`Close ${photo.title || "photo"}`}
        className="pointer-events-auto absolute top-1/2 left-1/2 cursor-zoom-out bg-[#dddcd9] shadow-[0_40px_80px_-30px_rgba(17,18,22,0.45)] outline-none"
        style={{
          width: size.width,
          height: size.height,
          marginLeft: -size.width / 2,
          marginTop: -size.height / 2,
          padding: size.height * FRAME,
          borderRadius: size.height * 0.055,
          transformPerspective: 1100,
          x,
          y,
          scale,
          rotateX,
          rotateY,
          rotateZ,
          opacity,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- already resized on upload */}
        <img
          src={photo.large}
          alt={photo.title}
          draggable={false}
          className="h-full w-full bg-cover bg-center object-cover"
          style={{ borderRadius: size.height * 0.03, backgroundImage: `url("${photo.small}")` }}
        />
      </motion.button>
      {captioned && (
        <motion.div
          style={{
            opacity: textOpacity,
            x: size.x,
            top: `calc(50% + ${size.height / 2 + size.y + 24}px)`,
          }}
          className="pointer-events-none absolute inset-x-0 mx-auto max-w-[560px] px-6 text-center text-[#111216]"
        >
          <p className="text-[19px] font-semibold tracking-[-0.02em]">{photo.title}</p>
          <p className="mt-1 line-clamp-4 text-[14px] leading-relaxed text-[#3d4655]">
            {photo.text}
          </p>
        </motion.div>
      )}
    </div>
  )
}
