"use client"

import * as React from "react"
import { animate, motionValue, type MotionValue, type ValueAnimationTransition } from "motion/react"
import { useReducedMotion } from "@/lib/use-reduced-motion"
import { playGlassRebirth } from "@/components/glass-rebirth"
import {
  copyPiece,
  findPiece,
  inside,
  isFixed,
  pieceRect,
  type Piece,
} from "@/components/spider-pieces"

/**
 * Rest on any small piece of the page (a letter, icon, button, line of text) for
 * `delay` ms and a spider drops in, webs it, and carries it off. The piece is then
 * reborn from glass shards. See `findPiece` for what counts as a piece.
 * Mouse only: touch has no hover.
 */
export interface SpiderThiefProps {
  delay?: number
  sound?: boolean
}

const DROP_LENGTH = 104
const HIDDEN_LENGTH = -90
const CARGO_GAP = 50

/** Right-hand legs, front to back, relative to where each joins the body (head faces down). */
const LEGS = [
  { x: 4, y: 15, d: "M0 0L13 9L18 32L11 50" },
  { x: 5, y: 11, d: "M0 0L23 4L39 23L42 45" },
  { x: 5, y: 6, d: "M0 0L24 -9L44 -2L58 13" },
  { x: 4, y: 2, d: "M0 0L14 -22L29 -42L41 -66" },
]

const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** A few quiet, dry ticks. Browsers only allow audio once the visitor has clicked or typed. */
function playScurry(ctx: AudioContext, ticks: number) {
  const length = Math.floor(ctx.sampleRate * 0.012)
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3
  }
  for (let i = 0; i < ticks; i += 1) {
    const source = ctx.createBufferSource()
    const filter = ctx.createBiquadFilter()
    const gain = ctx.createGain()
    source.buffer = buffer
    filter.type = "bandpass"
    filter.frequency.value = 2400 + Math.random() * 1800
    gain.gain.value = 0.05 + Math.random() * 0.04
    source.connect(filter).connect(gain).connect(ctx.destination)
    source.start(ctx.currentTime + i * 0.042 + Math.random() * 0.012)
  }
}

export function SpiderThief({ delay = 1500, sound = true }: SpiderThiefProps) {
  const reducedMotion = Boolean(useReducedMotion())
  const glassRef = React.useRef<HTMLDivElement | null>(null)
  const fixedGlassRef = React.useRef<HTMLDivElement | null>(null)
  const stageRef = React.useRef<HTMLDivElement | null>(null)
  const spiderRef = React.useRef<HTMLDivElement | null>(null)
  const threadRef = React.useRef<HTMLDivElement | null>(null)
  const webRef = React.useRef<HTMLDivElement | null>(null)
  const cargoRef = React.useRef<HTMLDivElement | null>(null)
  const cloneRef = React.useRef<HTMLDivElement | null>(null)
  const netRef = React.useRef<SVGSVGElement | null>(null)
  const bundleRef = React.useRef<SVGSVGElement | null>(null)

  React.useEffect(() => {
    const glass = glassRef.current!
    const fixedGlass = fixedGlassRef.current!
    const stage = stageRef.current!
    const spider = spiderRef.current!
    const thread = threadRef.current!
    const web = webRef.current!
    const cargo = cargoRef.current!
    const cloneHost = cloneRef.current!
    const net = netRef.current!
    const bundle = bundleRef.current!

    const drop = motionValue(HIDDEN_LENGTH)
    const swing = motionValue(0)
    const aim = motionValue(0)
    const cast = motionValue(0)
    const netted = motionValue(0)
    const shrink = motionValue(0)
    const pull = motionValue(0)
    const values = [drop, swing, aim, cast, netted, shrink, pull]

    /** Everything currently gone, with a way to cancel its return. */
    const stolen = new Map<Piece, () => void>()
    let alive = true
    let busy = false
    let frame = 0
    let audio: AudioContext | null = null

    let hovered: Piece | null = null
    /** Already taken, or clicked: left alone until the pointer leaves it. */
    let spared: Piece | null = null
    let hoverTimer = 0
    let pointerX = 0
    let pointerY = 0

    // --- Taking and returning -------------------------------------------------

    const hide = (el: Piece) => {
      // Only opacity (see [data-stolen]): the layout stays, and so does the text for screen readers.
      el.dataset.stolen = ""
    }

    const show = (el: Piece) => {
      stolen.delete(el)
      delete el.dataset.stolen
    }

    const restoreNow = (el: Piece) => {
      stolen.get(el)?.()
      show(el)
    }

    const rebirth = (el: Piece) => {
      if (!alive || !stolen.has(el)) return
      if (!el.isConnected) {
        show(el)
        return
      }
      const cancel = playGlassRebirth(
        isFixed(el) ? fixedGlass : glass,
        el,
        () => {
          show(el)
          el.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: 200,
            easing: "ease-out",
          })
        }
      )
      stolen.set(el, cancel)
    }

    const scurry = (ticks: number) => {
      if (!sound || !navigator.userActivation?.hasBeenActive) return
      audio ??= new AudioContext()
      void audio.resume()
      playScurry(audio, ticks)
    }

    const to = (
      value: MotionValue<number>,
      target: number,
      options: ValueAnimationTransition<number>
    ) =>
      new Promise<void>((resolve) => {
        animate(value, target, { ...options, onComplete: resolve })
      })

    const steal = async (el: Piece) => {
      busy = true
      const pivotX = Math.min(104, window.innerWidth * 0.16)
      const first = pieceRect(el)
      // Drop into the corner furthest from the item, as in the reference.
      const fromRight =
        first.left + first.width / 2 <= window.innerWidth / 2 + 1
      const side = fromRight ? 1 : -1
      const pivot = fromRight ? window.innerWidth - pivotX : pivotX

      const box = { x: 0, y: 0, width: 0, height: 0 }
      let gripped = false
      let targetScale = 0.1
      let bundleScale = 1

      const track = () => {
        const r = pieceRect(el)
        box.x = r.left + r.width / 2
        box.y = r.top + r.height / 2
        box.width = r.width
        box.height = r.height
      }

      const render = () => {
        if (!gripped) track()
        const len = drop.get()
        const sx = pivot + Math.sin(swing.get()) * len
        const sy = Math.cos(swing.get()) * len
        const angle = aim.get()
        const hx = -Math.sin(angle)
        const hy = Math.cos(angle)

        spider.style.transform = `translate(${sx}px, ${sy}px) rotate(${angle}rad)`

        const threadLength = Math.max(0, Math.hypot(sx - pivot, sy + 20))
        const threadAngle = Math.atan2(sy + 20, sx - pivot)
        thread.style.transform = `translate(${pivot}px, -20px) rotate(${threadAngle}rad) scaleX(${threadLength / 100})`

        const p = pull.get()
        const cx = lerp(box.x, sx + hx * CARGO_GAP, p)
        const cy = lerp(box.y, sy + hy * CARGO_GAP, p)
        const s = shrink.get()

        const startX = sx + hx * 18
        const startY = sy + hy * 18
        const endX = lerp(startX, cx, cast.get())
        const endY = lerp(startY, cy, cast.get())
        web.style.transform = `translate(${startX}px, ${startY}px) rotate(${Math.atan2(endY - startY, endX - startX)}rad) scaleX(${Math.hypot(endX - startX, endY - startY) / 100})`

        if (gripped) {
          cargo.style.transform = `translate(${cx - box.width / 2}px, ${cy - box.height / 2}px) rotate(${side * s * 0.16}rad) scale(${lerp(1, targetScale, s)})`
          net.style.transform = `translate(-50%, -50%) scale(${netted.get()})`
          bundle.style.transform = `translate(${cx}px, ${cy}px) rotate(${angle}rad) scale(${Math.max(0, s) * bundleScale})`
          bundle.style.opacity = String(Math.min(1, Math.max(0, s * 1.6 - 0.6)))
        }
        frame = requestAnimationFrame(render)
      }

      values.forEach((v) => v.stop())
      drop.set(HIDDEN_LENGTH)
      swing.set(side * 0.34)
      aim.set(0)
      cast.set(0)
      netted.set(0)
      shrink.set(0)
      pull.set(0)
      render()
      stage.style.visibility = "visible"
      cargo.style.visibility = "hidden"
      bundle.style.opacity = "0"
      spider.dataset.scurry = "true"
      scurry(10)

      const heading = () => {
        const sx = pivot + Math.sin(swing.get()) * drop.get()
        const sy = Math.cos(swing.get()) * drop.get()
        return Math.atan2(box.y - sy, box.x - sx) - Math.PI / 2
      }
      const visible = () =>
        el.isConnected &&
        box.y + box.height / 2 > 0 &&
        box.y - box.height / 2 < window.innerHeight

      // 1. Lower on the thread while the pendulum settles.
      void to(swing, 0, { type: "spring", stiffness: 70, damping: 5, mass: 1 })
      await to(drop, DROP_LENGTH, {
        type: "spring",
        stiffness: 240,
        damping: 21,
        restDelta: 2,
        restSpeed: 30,
      })

      // 2. Turn to the item and shoot a line at it.
      await to(aim, heading(), { duration: 0.16, ease: "easeOut" })
      spider.dataset.scurry = "false"

      if (visible() && !keyboardOn(el)) {
        await to(cast, 1, { duration: 0.17, ease: "easeOut" })

        // 3. The web grips: swap in a copy so the page itself never reflows.
        track()
        gripped = true
        const clone = copyPiece(el, pieceRect(el))
        cloneHost.replaceChildren(clone)
        cargo.style.width = `${box.width}px`
        cargo.style.height = `${box.height}px`
        const longest = Math.max(box.width, box.height)
        // Small pieces get a smaller web and bundle.
        const netSize = Math.max(
          Math.min(120, longest * 1.5 + 24),
          Math.min(box.width, box.height) * 1.05
        )
        bundleScale = Math.min(1, Math.max(0.5, longest / 92))
        net.style.width = `${netSize}px`
        net.style.height = `${netSize}px`
        targetScale = Math.min(1, 92 / longest)
        cargo.style.visibility = "visible"
        hide(el)
        stolen.set(el, () => {})
        if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(18)

        await to(netted, 1, {
          type: "spring",
          stiffness: 420,
          damping: 22,
          restDelta: 0.02,
          restSpeed: 0.2,
        })

        // 4. Yank it in; the spider recoils on its thread.
        void to(swing, 0, {
          type: "spring",
          stiffness: 90,
          damping: 6,
          velocity: side * 1.1,
        })
        void to(shrink, 1, { duration: 0.34, ease: [0.5, 0, 0.3, 1] })
        await to(pull, 1, { duration: 0.42, ease: [0.6, 0, 0.25, 1] })
        rebirth(el)
      }

      // 5. Climb back out of view, cargo and all.
      if (!gripped) void to(cast, 0, { duration: 0.15 })
      spider.dataset.scurry = "true"
      scurry(8)
      await to(drop, HIDDEN_LENGTH - 60, {
        duration: 0.5,
        ease: [0.5, 0, 0.8, 0.5],
      })

      values.forEach((v) => v.stop())
      cancelAnimationFrame(frame)
      stage.style.visibility = "hidden"
      cargo.style.visibility = "hidden"
      cloneHost.replaceChildren()
      spider.dataset.scurry = "false"
      busy = false
    }

    const fadeAway = (el: Piece) => {
      el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300 }).onfinish =
        () => stolen.has(el) && hide(el)
      const timer = window.setTimeout(() => {
        show(el)
        el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 })
      }, 1200)
      stolen.set(el, () => window.clearTimeout(timer))
    }

    // --- Hover intent ---------------------------------------------------------

    const keyboardOn = (el: Piece) =>
      el.matches(":focus-visible") ||
      el.querySelector(":focus-visible") !== null

    /** The piece under the pointer now. A taken piece still owns the gap it left. */
    const look = (target: Element | null) => {
      if (spared && stolen.has(spared) && spared.isConnected) {
        if (inside(pieceRect(spared), pointerX, pointerY)) return spared
      }
      return target && findPiece(target, pointerX, pointerY)
    }

    const strike = () => {
      const el = hovered
      if (!alive || !el || el === spared || document.hidden) return
      if (look(document.elementFromPoint(pointerX, pointerY)) !== el) return
      if (keyboardOn(el)) return
      if (busy) {
        // Never queue: just look again, in case this is still what is hovered.
        hoverTimer = window.setTimeout(strike, 200)
        return
      }
      spared = el
      if (reducedMotion) fadeAway(el)
      else void steal(el)
    }

    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return
      pointerX = event.clientX
      pointerY = event.clientY
      const el = look(event.target as Element | null)
      if (el === hovered) return
      window.clearTimeout(hoverTimer)
      hovered = el
      if (el !== spared) spared = null
      if (el && el !== spared) hoverTimer = window.setTimeout(strike, delay)
    }
    const onLeave = () => {
      window.clearTimeout(hoverTimer)
      hovered = null
    }
    const onDown = () => {
      window.clearTimeout(hoverTimer)
      if (hovered) spared = hovered
    }
    const onFocus = (event: FocusEvent) => {
      stolen.forEach((_, el) => {
        if (el.contains(event.target as Node)) restoreNow(el)
      })
    }

    document.addEventListener("pointerover", onPointer)
    document.addEventListener("pointermove", onPointer, { passive: true })
    document.documentElement.addEventListener("pointerleave", onLeave)
    document.addEventListener("pointerdown", onDown)
    document.addEventListener("focusin", onFocus)

    return () => {
      alive = false
      window.clearTimeout(hoverTimer)
      cancelAnimationFrame(frame)
      values.forEach((v) => v.stop())
      stolen.forEach((_, el) => restoreNow(el))
      cloneHost.replaceChildren()
      stage.style.visibility = "hidden"
      cargo.style.visibility = "hidden"
      void audio?.close()
      document.removeEventListener("pointerover", onPointer)
      document.removeEventListener("pointermove", onPointer)
      document.documentElement.removeEventListener("pointerleave", onLeave)
      document.removeEventListener("pointerdown", onDown)
      document.removeEventListener("focusin", onFocus)
    }
  }, [delay, reducedMotion, sound])

  const line =
    "absolute top-0 left-0 h-[1.3px] w-[100px] origin-[0_50%] bg-[#17181c]"
  const rings = [14, 26, 38, 49]
  const spokes = Array.from({ length: 10 }, (_, i) => (i * Math.PI) / 5 + 0.2)
  const point = (r: number, a: number) =>
    `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`

  return (
    <>
      {/* Covers the page rather than the screen, so glass scrolls with the content */}
      <div ref={glassRef} aria-hidden="true" inert className="glass-layer" />
      <div
        ref={fixedGlassRef}
        aria-hidden="true"
        inert
        className="glass-layer glass-layer-fixed"
      />
      <div
        ref={stageRef}
        aria-hidden="true"
        inert
        className="pointer-events-none invisible fixed inset-0 z-[60] overflow-hidden"
      >
        <div ref={threadRef} className={line} />

        <div ref={cargoRef} className="invisible absolute top-0 left-0">
          <div ref={cloneRef} />
          <svg
            ref={netRef}
            viewBox="-50 -50 100 100"
            className="absolute top-1/2 left-1/2 overflow-visible"
            fill="none"
            stroke="#17181c"
            strokeWidth="1.1"
          >
            {spokes.map((a) => (
              <path
                key={a}
                d={`M0 0L${point(54, a)}`}
                vectorEffect="non-scaling-stroke"
              />
            ))}
            {rings.map((r) => (
              <path
                key={r}
                vectorEffect="non-scaling-stroke"
                opacity="0.75"
                d={
                  spokes
                    .map((a, i) => {
                      const next = a + Math.PI / 5
                      const sag = `Q${point(r * 0.84, (a + next) / 2)} ${point(r, next)}`
                      return i === 0 ? `M${point(r, a)}${sag}` : sag
                    })
                    .join("") + "Z"
                }
              />
            ))}
          </svg>
        </div>

        <div ref={webRef} className={line} />

        {/* Silk wrapping that closes around the item as it shrinks */}
        <svg
          ref={bundleRef}
          viewBox="-40 -40 80 80"
          className="absolute -top-10 -left-10 h-20 w-20 overflow-visible opacity-0"
        >
          <ellipse
            rx="27"
            ry="35"
            fill="#fff"
            fillOpacity="0.62"
            stroke="#17181c"
            strokeWidth="1"
          />
          <g fill="none" stroke="#17181c" strokeWidth="0.8" opacity="0.8">
            <path d="M-26 -8Q0 4 26 -10M-27 4Q0 16 27 2M-23 17Q0 28 23 15M-21 -21Q0 -10 21 -23" />
            <path d="M-18 -26Q8 0 12 31M18 -26Q-8 0 -12 31M0 -35Q5 0 0 35M-26 8Q-4 -12 10 -32M26 8Q4 -12 -10 -32" />
          </g>
        </svg>

        <div
          ref={spiderRef}
          data-scurry="false"
          className="spider absolute top-0 left-0"
        >
          <svg
            viewBox="-72 -72 144 144"
            className="absolute -top-[66px] -left-[66px] h-[132px] w-[132px] overflow-visible"
          >
            {[1, -1].map((flip) => (
              <g key={flip} transform={`scale(${flip} 1)`}>
                {LEGS.map((leg, i) => (
                  <g key={i} transform={`translate(${leg.x} ${leg.y})`}>
                    <g
                      className="spider-leg"
                      style={{
                        animationDelay: `${-((i * 2 + (flip > 0 ? 0 : 1)) % 4) * 45}ms`,
                      }}
                    >
                      <path
                        d={leg.d}
                        fill="none"
                        stroke="#0c0d10"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d={leg.d.split("L").slice(0, 2).join("L")}
                        fill="none"
                        stroke="#0c0d10"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                      />
                    </g>
                  </g>
                ))}
              </g>
            ))}
            <ellipse cy="-15" rx="12.500" ry="16" fill="#0c0d10" />
            <ellipse
              cx="-4"
              cy="-20"
              rx="3.200"
              ry="5.500"
              fill="#fff"
              opacity="0.2"
              transform="rotate(14 -4 -20)"
            />
            <ellipse cy="8" rx="8" ry="9.500" fill="#15161a" />
            <path
              d="M-3 16q-2 4 0 7M3 16q2 4 0 7"
              fill="none"
              stroke="#0c0d10"
              strokeWidth="1.800"
              strokeLinecap="round"
            />
            <circle cx="-2.600" cy="13.500" r="1" fill="#fff" opacity="0.8" />
            <circle cx="2.600" cy="13.500" r="1" fill="#fff" opacity="0.8" />
          </svg>
        </div>
      </div>
    </>
  )
}
