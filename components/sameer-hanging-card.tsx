"use client"

import * as React from "react"
import Image from "next/image"
import { animate, motion, useAnimationFrame, useMotionValue, useTransform } from "motion/react"
import { useReducedMotion } from "@/lib/use-reduced-motion"

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function DeterministicQR({ seed }: { seed: string }) {
  const size = 11
  let hash = 2166136261
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }

  const isFinder = (r: number, c: number) => {
    const topLeft = r < 3 && c < 3
    const topRight = r < 3 && c >= size - 3
    const bottomLeft = r >= size - 3 && c < 3
    return topLeft || topRight || bottomLeft
  }

  const cells: Array<{ r: number; c: number }> = []
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (isFinder(r, c)) {
        const localR = r >= size - 3 ? r - (size - 3) : r
        const localC = c >= size - 3 ? c - (size - 3) : c
        const border = localR === 0 || localR === 2 || localC === 0 || localC === 2
        const center = localR === 1 && localC === 1
        if (border || center) {
          cells.push({ r, c })
        }
        continue
      }

      if (
        (r === 3 && c < 4) ||
        (c === 3 && r < 4) ||
        (r === 3 && c >= size - 4) ||
        (c === size - 4 && r < 4) ||
        (r === size - 4 && c < 4) ||
        (c === 3 && r >= size - 4)
      ) {
        continue
      }

      const bitIndex = r * size + c
      const mixed = Math.imul(hash ^ (bitIndex * 2654435761), 1597334677)
      if ((mixed >>> 28) % 2 === 0) {
        cells.push({ r, c })
      }
    }
  }

  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[8px] border border-black/10 bg-white p-1.5 shadow-sm">
      <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full" aria-hidden="true">
        {cells.map((cell) => (
          <rect
            key={`${cell.r}-${cell.c}`}
            x={cell.c}
            y={cell.r}
            width="0.92"
            height="0.92"
            rx="0.12"
            fill="#111216"
          />
        ))}
      </svg>
    </div>
  )
}

function LanyardClipTab() {
  return (
    <div
      className="pointer-events-none relative z-20 mx-auto -mb-[10px] flex h-[20px] w-[32px] flex-col items-center justify-start rounded-t-[8px] rounded-b-[4px] border border-[#c6cad2] bg-gradient-to-b from-[#eaedf2] via-[#d7dbe3] to-[#bfc4ce] shadow-[0_1px_3px_rgba(0,0,0,0.1)]"
      aria-hidden="true"
    >
      <div className="mt-[3.5px] h-[5.5px] w-[5.5px] rounded-full border border-[#8e95a3] bg-[#f8fafc]" />
      <div className="mt-[3px] h-[2px] w-[16px] rounded-full bg-[#9ca3af]/65" />
    </div>
  )
}

export interface SameerHangingCardProps {
  cordLength?: number
}

export function SameerHangingCard({ cordLength = 54 }: SameerHangingCardProps) {
  const prefersReducedMotion = useReducedMotion()
  const reducedMotion = Boolean(prefersReducedMotion)

  const [isFlipped, setIsFlipped] = React.useState(false)
  const [isHovered, setIsHovered] = React.useState(false)
  const [isDragging, setIsDragging] = React.useState(false)

  const restTilt = -1.6
  const swingAngle = useMotionValue(restTilt)
  const dragX = useMotionValue(0)
  const dragY = useMotionValue(0)

  const pointerNormX = useMotionValue(0)
  const pointerNormY = useMotionValue(0)

  const hoverTiltX = useTransform(pointerNormY, [-0.5, 0.5], [7, -7])
  const hoverTiltY = useTransform(pointerNormX, [-0.5, 0.5], [-9, 9])
  const shimmerOffsetX = useTransform(pointerNormX, [-0.5, 0.5], [-52, 52])
  const shimmerOffsetY = useTransform(pointerNormY, [-0.5, 0.5], [-52, 52])
  const shimmerRotate = useTransform(pointerNormX, [-0.5, 0.5], [-12, 12])

  const dragTilt = useTransform(dragX, [-120, 0, 120], [11, 0, -11])
  const combinedCardTiltZ = useTransform(
    [swingAngle, dragTilt],
    (latest: number[]) => (latest[0] ?? 0) + (latest[1] ?? 0)
  )

  const cordAngle = useTransform([dragX, dragY], (latest: number[]) => {
    const dx = latest[0] ?? 0
    const dy = latest[1] ?? 0
    const cy = Math.max(24, cordLength + dy)
    return (-Math.atan2(dx, cy) * 180) / Math.PI
  })

  const cordScaleY = useTransform([dragX, dragY], (latest: number[]) => {
    const dx = latest[0] ?? 0
    const dy = latest[1] ?? 0
    const cy = Math.max(24, cordLength + dy)
    return Math.hypot(dx, cy) / cordLength
  })

  const physicsStateRef = React.useRef({
    angleOffset: 0,
    velocity: 0,
  })

  const dragStartRef = React.useRef<{
    pointerId: number
    startX: number
    startY: number
    lastX: number
    lastTime: number
    velX: number
    moved: boolean
  } | null>(null)

  const suppressClickRef = React.useRef(false)
  const cardRef = React.useRef<HTMLDivElement | null>(null)

  useAnimationFrame((timeMs, deltaMs) => {
    if (reducedMotion) {
      swingAngle.set(restTilt)
      return
    }

    const dt = Math.min(deltaMs / 1000, 0.032)
    const state = physicsStateRef.current

    const stiffness = 36
    const damping = 3.1
    const accel = -stiffness * state.angleOffset - damping * state.velocity
    state.velocity = clamp(state.velocity + accel * dt, -190, 190)
    state.angleOffset = clamp(state.angleOffset + state.velocity * dt, -22, 22)

    if (Math.abs(state.angleOffset) < 0.005 && Math.abs(state.velocity) < 0.02) {
      state.angleOffset = 0
      state.velocity = 0
    }

    const t = timeMs / 1000
    const idleSway = restTilt + 2.4 * Math.sin((t * 2 * Math.PI) / 4.8 + 0.4)
    swingAngle.set(idleSway + state.angleOffset)
  })

  const handlePointerLeave = () => {
    setIsHovered(false)
    animate(pointerNormX, 0, { type: "spring", stiffness: 220, damping: 24 })
    animate(pointerNormY, 0, { type: "spring", stiffness: 220, damping: 24 })
  }

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === "mouse") {
      return
    }
    event.currentTarget.setPointerCapture(event.pointerId)
    dragStartRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastTime: performance.now(),
      velX: 0,
      moved: false,
    }
    setIsDragging(true)
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (cardRef.current && !reducedMotion) {
      const rect = cardRef.current.getBoundingClientRect()
      if (rect.width > 0 && rect.height > 0) {
        const nx = clamp((event.clientX - rect.left) / rect.width - 0.5, -0.5, 0.5)
        const ny = clamp((event.clientY - rect.top) / rect.height - 0.5, -0.5, 0.5)
        pointerNormX.set(nx)
        pointerNormY.set(ny)
      }
    }

    const drag = dragStartRef.current
    if (!drag || drag.pointerId !== event.pointerId) {
      return
    }

    const rawDx = event.clientX - drag.startX
    const rawDy = event.clientY - drag.startY

    if (!drag.moved && Math.hypot(rawDx, rawDy) > 5) {
      drag.moved = true
    }
    if (!drag.moved) {
      return
    }

    const rubberX = Math.tanh(rawDx / 120) * 96
    const rubberY = Math.tanh(rawDy / 100) * 68
    dragX.set(rubberX)
    dragY.set(rubberY)

    const now = performance.now()
    const dt = Math.max(1, now - drag.lastTime)
    drag.velX = ((event.clientX - drag.lastX) / dt) * 1000
    drag.lastX = event.clientX
    drag.lastTime = now
  }

  const finishDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStartRef.current
    if (!drag || drag.pointerId !== event.pointerId) {
      return
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }

    const wasMoved = drag.moved
    const releaseVelX = drag.velX
    const releaseOffsetX = dragX.get()
    dragStartRef.current = null
    setIsDragging(false)

    if (wasMoved) {
      suppressClickRef.current = true
      window.setTimeout(() => {
        suppressClickRef.current = false
      }, 60)

      if (reducedMotion) {
        dragX.set(0)
        dragY.set(0)
      } else {
        animate(dragX, 0, {
          type: "spring",
          stiffness: 230,
          damping: 17,
          mass: 0.9,
        })
        animate(dragY, 0, {
          type: "spring",
          stiffness: 240,
          damping: 19,
          mass: 0.9,
        })

        const swingImpulse = clamp(
          -releaseOffsetX * 0.55 - releaseVelX * 0.045,
          -145,
          145
        )
        physicsStateRef.current.velocity = clamp(
          physicsStateRef.current.velocity + swingImpulse,
          -190,
          190
        )
      }
    }
  }

  const handleClick = () => {
    if (suppressClickRef.current) {
      return
    }
    setIsFlipped((prev) => !prev)
    if (!reducedMotion) {
      physicsStateRef.current.velocity = clamp(
        physicsStateRef.current.velocity + (isFlipped ? -26 : 26),
        -190,
        190
      )
    }
  }

  return (
    <div className="relative flex flex-col items-center">
      {/* Overhead curved support wire */}
      <div className="pointer-events-none relative h-[22px] w-[min(340px,calc(100vw-32px))]">
        <svg viewBox="0 0 340 22" className="h-full w-full overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id="sameer-wire-fade" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#94a3b8" stopOpacity="0" />
              <stop offset="15%" stopColor="#94a3b8" stopOpacity="0.85" />
              <stop offset="85%" stopColor="#94a3b8" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#94a3b8" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M 10 4 Q 170 24 330 4"
            fill="none"
            stroke="url(#sameer-wire-fade)"
            strokeWidth="1.5"
          />
        </svg>
      </div>

      {/* Pin on wire */}
      <div
        className="relative z-30 -mt-[12px] h-[9px] w-[9px] rounded-full border border-[#94a3b8] bg-[#f1f5f9] shadow-[0_1px_2px_rgba(0,0,0,0.14)]"
        aria-hidden="true"
      />

      {/* Hanging assembly pivoted at pin */}
      <motion.div
        className="relative flex flex-col items-center"
        style={{
          transformOrigin: "50% 0px",
          rotate: swingAngle,
        }}
      >
        {/* Thin vertical cord */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none relative z-10 w-[1.5px] bg-gradient-to-b from-[#94a3b8] via-[#a1a1aa] to-[#cbd5e1]"
          style={{
            height: `${cordLength}px`,
            transformOrigin: "50% 0px",
            rotate: cordAngle,
            scaleY: cordScaleY,
          }}
        />

        {/* Drag + Lift + 3D perspective wrapper */}
        <motion.div
          ref={cardRef}
          role="button"
          tabIndex={0}
          aria-pressed={isFlipped}
          aria-label="Sameer Ahmed interactive hanging profile card. Click to flip, or drag to pull on cord."
          onPointerEnter={() => setIsHovered(true)}
          onPointerLeave={handlePointerLeave}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onClick={handleClick}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault()
              handleClick()
            }
          }}
          className="group relative -mt-[1px] cursor-grab touch-pan-y select-none outline-none focus-visible:ring-2 focus-visible:ring-[#0038FF] focus-visible:ring-offset-4 focus-visible:rounded-[22px] active:cursor-grabbing"
          style={{
            x: dragX,
            y: dragY,
            rotateZ: combinedCardTiltZ,
            transformOrigin: "50% 0px",
            perspective: 1300,
          }}
          animate={
            reducedMotion
              ? { y: 0, scale: 1 }
              : {
                  y: isHovered && !isDragging ? -6 : 0,
                  scale: isDragging ? 1.025 : isHovered ? 1.015 : 1,
                }
          }
          transition={
            reducedMotion
              ? { duration: 0.15 }
              : { type: "spring", stiffness: 320, damping: 24 }
          }
        >
          {/* Hover 3D tilt */}
          <motion.div
            style={
              reducedMotion
                ? undefined
                : {
                    rotateX: isHovered && !isDragging ? hoverTiltX : 0,
                    rotateY: isHovered && !isDragging ? hoverTiltY : 0,
                    transformStyle: "preserve-3d",
                  }
            }
          >
            {/* 180deg Flipper */}
            <motion.div
              className="relative w-[min(278px,calc(100vw-64px))] sm:w-[298px]"
              style={{ transformStyle: "preserve-3d" }}
              animate={reducedMotion ? { rotateY: 0 } : { rotateY: isFlipped ? 180 : 0 }}
              transition={
                reducedMotion
                  ? { duration: 0.15 }
                  : { type: "spring", stiffness: 170, damping: 20, mass: 0.9 }
              }
            >
              <LanyardClipTab />

              <div
                className="relative h-[386px] w-full sm:h-[404px]"
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* FRONT FACE — Sameer's portrait + Blue Glow */}
                <motion.div
                  className="absolute inset-0 flex flex-col overflow-hidden rounded-[20px] border border-black/[0.08] bg-[#fcfcfd] p-4 shadow-[0_24px_48px_-16px_rgba(0,24,120,0.18),0_6px_18px_-4px_rgba(15,23,42,0.08)]"
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    transform: reducedMotion ? undefined : "translateZ(1px)",
                    zIndex: isFlipped ? 0 : 2,
                    pointerEvents: isFlipped ? "none" : "auto",
                  }}
                  animate={reducedMotion ? { opacity: isFlipped ? 0 : 1 } : { opacity: 1 }}
                  transition={{ duration: 0.18 }}
                >
                  {/* Subtle hover holographic shimmer */}
                  <motion.div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-[20px]"
                    animate={{ opacity: isHovered ? (reducedMotion ? 0.2 : 0.42) : 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <motion.div
                      className="absolute -inset-[60%]"
                      style={{
                        x: reducedMotion ? 0 : shimmerOffsetX,
                        y: reducedMotion ? 0 : shimmerOffsetY,
                        rotate: reducedMotion ? 0 : shimmerRotate,
                        background:
                          "linear-gradient(125deg, rgba(0,56,255,0.18) 0%, rgba(56,189,248,0.22) 32%, rgba(167,243,208,0.18) 58%, rgba(168,85,247,0.2) 85%, rgba(0,56,255,0.15) 100%)",
                      }}
                    />
                  </motion.div>

                  {/* Top metadata */}
                  <div className="relative z-10 flex items-center justify-between text-[9.5px] font-semibold tracking-[0.15em] text-[#94a3b8] uppercase">
                    <span>PORTFOLIO · STUDIO</span>
                    <span className="text-[#0038FF]">#01</span>
                  </div>

                  {/* Portrait Box with Sameer's Blue Radial Glow + Portrait */}
                  <div className="relative z-10 mt-3 aspect-[1/1.02] w-full overflow-hidden rounded-[14px] border border-black/[0.06] bg-[#eef1f7]">
                    {/* Vibrant blue glow asset behind portrait */}
                    <Image
                      src="/images/blue-glow.png"
                      alt=""
                      fill
                      sizes="280px"
                      aria-hidden="true"
                      className="pointer-events-none scale-[1.22] object-cover opacity-95"
                    />
                    {/* Sameer transparent cutout portrait */}
                    <Image
                      src="/images/sameer-portrait.png"
                      alt="Sameer Ahmed"
                      fill
                      sizes="280px"
                      priority
                      draggable={false}
                      className="pointer-events-none relative z-10 object-cover object-top pt-2"
                    />
                    {/* Live badge pill */}
                    <div className="absolute bottom-2.5 left-2.5 z-20 flex items-center gap-1.5 rounded-full border border-white/60 bg-white/85 px-2.5 py-0.5 text-[9px] font-semibold tracking-[0.08em] text-[#111827] uppercase shadow-sm backdrop-blur-md">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#10b981]" />
                      6+ Yrs Exp
                    </div>
                  </div>

                  {/* Name & Role */}
                  <div className="relative z-10 mt-3.5 px-0.5">
                    <h3 className="text-[19px] font-semibold tracking-[-0.025em] text-[#111216] leading-tight">
                      Sameer Ahmed
                    </h3>
                    <p className="mt-0.5 text-[12px] text-[#64748b]">
                      UI/UX &amp; Brand Designer · AI-Driven
                    </p>
                  </div>

                  {/* Bottom bar */}
                  <div className="relative z-10 mt-auto flex items-center justify-between border-t border-black/[0.06] pt-2.5">
                    <span className="text-[9.5px] font-semibold tracking-[0.13em] text-[#64748b] uppercase">
                      <span className="sm:hidden">TAP TO FLIP</span>
                      <span className="hidden sm:inline">CLICK TO FLIP · DRAG ME</span>
                    </span>
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0038FF] text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
                      <svg viewBox="0 0 12 12" fill="none" className="h-3 w-3" aria-hidden="true">
                        <path
                          d="M3.25 8.75L8.75 3.25M8.75 3.25H4.5M8.75 3.25V7.5"
                          stroke="currentColor"
                          strokeWidth="1.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  </div>
                </motion.div>

                {/* BACK FACE — Holographic Bio, Highlights & QR */}
                <div
                  className="absolute inset-0"
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    transform: reducedMotion
                      ? undefined
                      : "rotateY(180deg) translateZ(1px)",
                    zIndex: isFlipped ? 2 : 0,
                    pointerEvents: isFlipped ? "auto" : "none",
                  }}
                >
                  <motion.div
                    className="relative flex h-full w-full flex-col overflow-hidden rounded-[20px] border border-black/[0.08] p-4 shadow-[0_24px_48px_-16px_rgba(0,24,120,0.2),0_6px_18px_-4px_rgba(15,23,42,0.08)]"
                    style={{
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                      background:
                        "linear-gradient(135deg, #eef2ff 0%, #f5edff 36%, #e8fbf6 72%, #eaf0ff 100%)",
                    }}
                    animate={reducedMotion ? { opacity: isFlipped ? 1 : 0 } : { opacity: 1 }}
                    transition={{ duration: 0.18 }}
                  >
                    <motion.div
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-[65%] z-0"
                      style={{
                        x: reducedMotion ? 0 : shimmerOffsetX,
                        y: reducedMotion ? 0 : shimmerOffsetY,
                        rotate: reducedMotion ? 0 : shimmerRotate,
                        opacity: isHovered ? 0.92 : 0.72,
                        background:
                          "radial-gradient(circle at 28% 22%, rgba(0,56,255,0.2), transparent 46%), radial-gradient(circle at 76% 62%, rgba(56,189,248,0.28), transparent 48%), radial-gradient(circle at 42% 84%, rgba(167,243,208,0.3), transparent 48%), linear-gradient(115deg, rgba(168,85,247,0.14) 0%, rgba(125,211,252,0.2) 42%, rgba(244,114,182,0.16) 100%)",
                      }}
                    />

                    <div className="relative z-10 flex items-center justify-between text-[9.5px] font-semibold tracking-[0.14em] text-[#64748b] uppercase">
                      <span>PROFILE · 01</span>
                      <span>KARACHI · PK</span>
                    </div>

                    <div className="relative z-10 mt-3.5 flex items-center gap-3">
                      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-white/90 bg-[#dbe4ff] shadow-sm">
                        <Image
                          src="/images/blue-glow.png"
                          alt=""
                          fill
                          sizes="40px"
                          aria-hidden="true"
                          className="object-cover"
                        />
                        <Image
                          src="/images/sameer-portrait.png"
                          alt="Sameer Ahmed"
                          fill
                          sizes="40px"
                          className="relative z-10 object-cover object-top"
                        />
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-[15px] font-semibold text-[#111216] leading-tight">
                          Sameer Ahmed
                        </h3>
                        <p className="truncate text-[11px] text-[#475569]">
                          Graphics · UI/UX · AI Designer
                        </p>
                      </div>
                    </div>

                    <p className="relative z-10 mt-3.5 text-[11.5px] leading-[1.48] text-[#334155]">
                      Pairing design craft with AI workflows &amp; vibe coding to ship
                      mobile-first products, brand systems &amp; motion faster.
                    </p>

                    <div className="relative z-10 mt-3.5 border-t border-black/[0.08] pt-3">
                      <div className="text-[8.5px] font-semibold tracking-[0.14em] text-[#64748b] uppercase">
                        KEY HIGHLIGHTS
                      </div>
                      <ul className="mt-2 space-y-1.5 text-[11px] text-[#1e293b]">
                        <li className="flex items-center justify-between">
                          <span>Silk Crafts · SaaS UI</span>
                          <span className="font-semibold text-[#0038FF]">200+ Screens</span>
                        </li>
                        <li className="flex items-center justify-between">
                          <span>Chalo Tech · Mobile App</span>
                          <span className="font-semibold text-[#0038FF]">60+ Screens</span>
                        </li>
                        <li className="flex items-center justify-between">
                          <span>Backtech · US Brands</span>
                          <span className="font-semibold text-[#0038FF]">2026–Present</span>
                        </li>
                      </ul>
                    </div>

                    <div className="relative z-10 mt-auto flex items-end justify-between border-t border-black/[0.08] pt-3">
                      <div className="min-w-0 pr-2">
                        <div className="text-[8.5px] font-semibold tracking-[0.14em] text-[#64748b] uppercase">
                          LET&apos;S CONNECT
                        </div>
                        <div className="mt-0.5 truncate text-[10.5px] font-semibold text-[#111216]">
                          sameerahmednasrullah@gmail.com
                        </div>
                        <div className="text-[10px] text-[#475569]">+92 3480349491</div>
                      </div>
                      <DeterministicQR seed="sameerahmednasrullah@gmail.com" />
                    </div>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  )
}
