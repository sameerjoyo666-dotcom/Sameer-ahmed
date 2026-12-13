"use client"

import * as React from "react"
import { animate, motion, useAnimationFrame, useMotionValue, useTransform } from "motion/react"
import { useReducedMotion } from "@/lib/use-reduced-motion"

export interface TeamProject {
  category: string
  title: string
}

export interface TeamMember {
  id: string
  number: string
  name: string
  role: string
  bio: string
  email: string
  projects: TeamProject[]
  cordLength: number
  restTilt: number
  swayAmplitude: number
  swayPeriod: number
  swayPhase: number
  anchorYOffset: number
  isHolographicFront?: boolean
  portraitId: "maya" | "leo" | "noah" | "amina"
}

export interface TeamBadgesSectionProps {
  members?: TeamMember[]
  flipOnHover?: boolean
  className?: string
}

export const DEFAULT_TEAM_MEMBERS: TeamMember[] = [
  {
    id: "maya",
    number: "#01",
    name: "Maya Bennett",
    role: "Creative Director",
    bio: "Turning interesting ideas into things people actually remember.",
    email: "maya@example.com",
    projects: [
      { category: "Identity", title: "Forma" },
      { category: "Campaign", title: "Light" },
    ],
    cordLength: 42,
    restTilt: -2.2,
    swayAmplitude: 2.3,
    swayPeriod: 4.6,
    swayPhase: 0.2,
    anchorYOffset: 8.5,
    isHolographicFront: true,
    portraitId: "maya",
  },
  {
    id: "leo",
    number: "#02",
    name: "Leo Carter",
    role: "Motion Designer",
    bio: "Making everyday interactions feel a little more alive.",
    email: "leo@example.com",
    projects: [
      { category: "Motion", title: "Orbit" },
      { category: "Launch", title: "Loop" },
    ],
    cordLength: 92,
    restTilt: -1.4,
    swayAmplitude: 2.6,
    swayPeriod: 5.1,
    swayPhase: 1.7,
    anchorYOffset: 18.7,
    portraitId: "leo",
  },
  {
    id: "noah",
    number: "#03",
    name: "Noah Williams",
    role: "Product Designer",
    bio: "Designing calm tools that make the big picture effortless.",
    email: "noah@example.com",
    projects: [
      { category: "Product", title: "Lattice" },
      { category: "System", title: "Mono" },
    ],
    cordLength: 64,
    restTilt: 0.6,
    swayAmplitude: 2.1,
    swayPeriod: 4.3,
    swayPhase: 3.1,
    anchorYOffset: 18.7,
    portraitId: "noah",
  },
  {
    id: "amina",
    number: "#04",
    name: "Amina Yusuf",
    role: "Brand Designer",
    bio: "Building visual worlds with warmth and a point of view.",
    email: "amina@example.com",
    projects: [
      { category: "Brand", title: "Ordinary" },
      { category: "Editorial", title: "Field" },
    ],
    cordLength: 88,
    restTilt: 1.9,
    swayAmplitude: 2.5,
    swayPeriod: 4.9,
    swayPhase: 4.4,
    anchorYOffset: 8.5,
    portraitId: "amina",
  },
]

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function PortraitIllustration({
  portraitId,
  className,
}: {
  portraitId: TeamMember["portraitId"]
  className?: string
}) {
  if (portraitId === "maya") {
    return (
      <svg
        viewBox="0 0 220 220"
        className={className}
        role="img"
        aria-label="Maya Bennett 3D portrait"
      >
        <defs>
          <linearGradient id="maya-bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f3c5eb" />
            <stop offset="55%" stopColor="#efd0ee" />
            <stop offset="100%" stopColor="#e5d5f2" />
          </linearGradient>
          <radialGradient id="maya-skin" cx="40%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#f0cfa8" />
            <stop offset="65%" stopColor="#dfb48a" />
            <stop offset="100%" stopColor="#c49168" />
          </radialGradient>
          <linearGradient id="maya-hair" x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor="#9333ea" />
            <stop offset="58%" stopColor="#c026d3" />
            <stop offset="86%" stopColor="#f43f5e" />
            <stop offset="100%" stopColor="#fb923c" />
          </linearGradient>
          <linearGradient id="maya-hair-top" x1="30%" y1="0%" x2="70%" y2="100%">
            <stop offset="0%" stopColor="#7e22ce" />
            <stop offset="60%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#c026d3" />
          </linearGradient>
          <linearGradient id="maya-hoodie" x1="25%" y1="0%" x2="75%" y2="100%">
            <stop offset="0%" stopColor="#c952d6" />
            <stop offset="60%" stopColor="#a735b7" />
            <stop offset="100%" stopColor="#812392" />
          </linearGradient>
          <radialGradient id="maya-floor-shadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#a4699f" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#a4699f" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="220" height="220" fill="url(#maya-bg)" />
        <ellipse cx="110" cy="216" rx="88" ry="22" fill="url(#maya-floor-shadow)" />

        {/* Back hair flowing down with warm orange tips */}
        <path
          d="M66 96 C54 130, 56 175, 68 192 C78 202, 88 190, 88 175 L132 175 C132 190, 142 202, 152 192 C164 175, 166 130, 154 96 Z"
          fill="url(#maya-hair)"
        />
        {/* Side hair strands */}
        <path
          d="M72 86 C62 114, 65 156, 75 180 C79 188, 86 184, 85 170 C83 145, 86 112, 92 92 Z"
          fill="url(#maya-hair)"
        />
        <path
          d="M148 86 C158 114, 155 156, 145 180 C141 188, 134 184, 135 170 C137 145, 134 112, 128 92 Z"
          fill="url(#maya-hair)"
        />

        {/* Shoulders & hoodie */}
        <path
          d="M34 220 C36 184, 62 168, 110 168 C158 168, 184 184, 186 220 Z"
          fill="url(#maya-hoodie)"
        />
        {/* Hoodie collar */}
        <path
          d="M76 172 C84 196, 136 196, 144 172 C132 182, 88 182, 76 172 Z"
          fill="#922aa2"
        />
        <path
          d="M84 176 C92 188, 128 188, 136 176"
          fill="none"
          stroke="#d975e4"
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.55"
        />

        {/* Neck */}
        <path
          d="M93 130 L93 176 C93 185, 127 185, 127 176 L127 130 Z"
          fill="url(#maya-skin)"
        />
        <ellipse cx="110" cy="144" rx="17" ry="10" fill="#a8734d" opacity="0.28" />

        {/* Ears & gold hoops */}
        <ellipse cx="82" cy="108" rx="6" ry="9" fill="#d9aa82" />
        <ellipse cx="138" cy="108" rx="6" ry="9" fill="#c9966e" />
        <circle cx="80" cy="120" r="6" fill="none" stroke="#facc15" strokeWidth="2.2" />
        <circle cx="140" cy="120" r="6" fill="none" stroke="#eab308" strokeWidth="2.2" />

        {/* Head */}
        <rect x="83" y="68" width="54" height="72" rx="27" fill="url(#maya-skin)" />
        {/* Soft cheek highlight */}
        <ellipse cx="97" cy="112" rx="8" ry="5" fill="#f7d5b5" opacity="0.35" />

        {/* Top hair volume & half-ponytail */}
        <path
          d="M75 96 C70 68, 86 44, 110 44 C134 44, 150 68, 145 96 C138 78, 124 72, 110 74 C96 72, 82 78, 75 96 Z"
          fill="url(#maya-hair-top)"
        />
        {/* Top puff */}
        <path
          d="M84 52 C86 30, 104 26, 112 28 C124 26, 138 36, 136 54 C126 44, 96 44, 84 52 Z"
          fill="url(#maya-hair-top)"
        />
        {/* Mint hair tie */}
        <rect x="98" y="45" width="24" height="8" rx="4" fill="#8ce4d8" />
        <path
          d="M101 47 L119 47"
          stroke="#ffffff"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.6"
        />

        {/* Facial features */}
        <path d="M95 92 Q100 89 104 92" stroke="#2c222e" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        <path d="M116 92 Q120 89 125 92" stroke="#2c222e" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        <rect x="98.5" y="98" width="3.6" height="6.2" rx="1.8" fill="#1e1921" />
        <rect x="117.5" y="98" width="3.6" height="6.2" rx="1.8" fill="#1e1921" />
        {/* Nose */}
        <rect x="107.5" y="102" width="5" height="10" rx="2.5" fill="#d19d74" />
        <ellipse cx="109.5" cy="105" rx="1.3" ry="3" fill="#f3d2b3" opacity="0.45" />
      </svg>
    )
  }

  if (portraitId === "leo") {
    return (
      <svg
        viewBox="0 0 220 220"
        className={className}
        role="img"
        aria-label="Leo Carter 3D portrait"
      >
        <defs>
          <linearGradient id="leo-bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ece9f4" />
            <stop offset="55%" stopColor="#e2ddec" />
            <stop offset="100%" stopColor="#d5cfe3" />
          </linearGradient>
          <radialGradient id="leo-skin" cx="38%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#f8b796" />
            <stop offset="65%" stopColor="#ea9670" />
            <stop offset="100%" stopColor="#ce7652" />
          </radialGradient>
          <linearGradient id="leo-hair" x1="20%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#3b3538" />
            <stop offset="55%" stopColor="#262224" />
            <stop offset="100%" stopColor="#161415" />
          </linearGradient>
          <linearGradient id="leo-shirt" x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor="#856e60" />
            <stop offset="65%" stopColor="#695447" />
            <stop offset="100%" stopColor="#524036" />
          </linearGradient>
        </defs>
        <rect width="220" height="220" fill="url(#leo-bg)" />

        {/* Shoulders / crew neck */}
        <path
          d="M28 220 C32 184, 62 170, 110 170 C158 170, 188 184, 192 220 Z"
          fill="url(#leo-shirt)"
        />
        <ellipse cx="110" cy="176" rx="30" ry="12" fill="#523f35" />

        {/* Neck */}
        <path
          d="M88 128 L86 176 C86 186, 134 186, 134 176 L132 128 Z"
          fill="url(#leo-skin)"
        />
        <ellipse cx="110" cy="144" rx="22" ry="10" fill="#b85e3c" opacity="0.22" />

        {/* Ears */}
        <ellipse cx="77" cy="108" rx="7" ry="10" fill="#ea9772" />
        <ellipse cx="143" cy="108" rx="7" ry="10" fill="#d47d58" />

        {/* Head */}
        <rect x="80" y="62" width="60" height="78" rx="30" fill="url(#leo-skin)" />
        <ellipse cx="98" cy="112" rx="10" ry="6" fill="#fbcab2" opacity="0.32" />

        {/* Swept hair quiff */}
        <path
          d="M78 90 C72 60, 88 38, 116 40 C138 42, 162 48, 164 62 C166 74, 148 80, 136 78 C118 75, 104 72, 92 78 C84 82, 81 88, 78 90 Z"
          fill="url(#leo-hair)"
        />
        <path
          d="M96 48 C116 44, 140 50, 154 58"
          stroke="#554d52"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
          opacity="0.35"
        />

        {/* Eyes & nose */}
        <circle cx="99" cy="96" r="2.6" fill="#1c181a" />
        <circle cx="121" cy="96" r="2.6" fill="#1c181a" />
        <rect x="107.2" y="100" width="5.6" height="11" rx="2.8" fill="#db825c" />
        <ellipse cx="109.5" cy="103" rx="1.4" ry="3" fill="#f9c2a6" opacity="0.45" />
      </svg>
    )
  }

  if (portraitId === "noah") {
    return (
      <svg
        viewBox="0 0 220 220"
        className={className}
        role="img"
        aria-label="Noah Williams 3D portrait"
      >
        <defs>
          <linearGradient id="noah-bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#edc77e" />
            <stop offset="55%" stopColor="#e5b865" />
            <stop offset="100%" stopColor="#d9a54a" />
          </linearGradient>
          <radialGradient id="noah-skin" cx="38%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#be8f6e" />
            <stop offset="65%" stopColor="#a27253" />
            <stop offset="100%" stopColor="#80563c" />
          </radialGradient>
          <radialGradient id="noah-hair" cx="40%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#353136" />
            <stop offset="65%" stopColor="#201d21" />
            <stop offset="100%" stopColor="#121013" />
          </radialGradient>
          <linearGradient id="noah-shirt" x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor="#588092" />
            <stop offset="65%" stopColor="#426778" />
            <stop offset="100%" stopColor="#304e5c" />
          </linearGradient>
        </defs>
        <rect width="220" height="220" fill="url(#noah-bg)" />

        {/* Shoulders / slate-teal crew neck */}
        <path
          d="M28 220 C34 184, 62 170, 110 170 C158 170, 186 184, 192 220 Z"
          fill="url(#noah-shirt)"
        />
        <ellipse cx="110" cy="176" rx="28" ry="12" fill="#2d4956" />

        {/* Neck */}
        <path
          d="M91 128 L90 176 C90 185, 130 185, 130 176 L129 128 Z"
          fill="url(#noah-skin)"
        />
        <ellipse cx="110" cy="142" rx="19" ry="9" fill="#5e3d28" opacity="0.26" />

        {/* Ears */}
        <ellipse cx="81" cy="105" rx="6.5" ry="9" fill="#a8795b" />
        <ellipse cx="139" cy="105" rx="6.5" ry="9" fill="#8f6346" />

        {/* Head */}
        <rect x="83" y="64" width="54" height="72" rx="27" fill="url(#noah-skin)" />

        {/* Curly hair clusters */}
        <g fill="url(#noah-hair)">
          <circle cx="94" cy="54" r="14" />
          <circle cx="112" cy="48" r="16" />
          <circle cx="128" cy="56" r="13" />
          <circle cx="86" cy="68" r="11" />
          <circle cx="104" cy="64" r="13" />
          <circle cx="120" cy="65" r="13" />
          <circle cx="134" cy="70" r="10" />
        </g>

        {/* Facial features */}
        <path d="M96 90 Q100 87 104 90" stroke="#1e1918" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <path d="M116 90 Q120 87 124 90" stroke="#1e1918" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <circle cx="100" cy="96" r="2.4" fill="#171414" />
        <circle cx="120" cy="96" r="2.4" fill="#171414" />
        <rect x="107.5" y="100" width="5" height="9.5" rx="2.5" fill="#8b5e42" />
      </svg>
    )
  }

  return (
    <svg
      viewBox="0 0 220 220"
      className={className}
      role="img"
      aria-label="Amina Yusuf 3D portrait"
    >
      <defs>
        <linearGradient id="amina-bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ece8f3" />
          <stop offset="55%" stopColor="#e2ddec" />
          <stop offset="100%" stopColor="#d6d0e3" />
        </linearGradient>
        <radialGradient id="amina-skin" cx="40%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#f5ae8b" />
          <stop offset="65%" stopColor="#e68f68" />
          <stop offset="100%" stopColor="#ca714d" />
        </radialGradient>
        <linearGradient id="amina-hair" x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#2d2b32" />
          <stop offset="55%" stopColor="#1b1a1f" />
          <stop offset="100%" stopColor="#100f13" />
        </linearGradient>
        <linearGradient id="amina-shirt" x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#b58694" />
          <stop offset="65%" stopColor="#9a6b79" />
          <stop offset="100%" stopColor="#7c525f" />
        </linearGradient>
      </defs>
      <rect width="220" height="220" fill="url(#amina-bg)" />

      {/* Back hair framing neck/shoulders */}
      <path
        d="M72 72 C62 110, 56 150, 54 176 C68 182, 82 182, 88 174 L132 174 C138 182, 152 182, 166 176 C164 150, 158 110, 148 72 Z"
        fill="url(#amina-hair)"
      />

      {/* Shoulders / dusty-mauve sweater */}
      <path
        d="M28 220 C32 182, 62 168, 110 168 C158 168, 188 182, 192 220 Z"
        fill="url(#amina-shirt)"
      />
      <ellipse cx="110" cy="174" rx="28" ry="11" fill="#7d5360" />

      {/* Neck */}
      <path
        d="M89 128 L88 174 C88 184, 132 184, 132 174 L131 128 Z"
        fill="url(#amina-skin)"
      />
      <ellipse cx="110" cy="142" rx="20" ry="9" fill="#b45a38" opacity="0.2" />

      {/* Ears & gold hoops */}
      <ellipse cx="79" cy="108" rx="6" ry="9" fill="#ea9772" />
      <ellipse cx="141" cy="108" rx="6" ry="9" fill="#d47d58" />
      <circle cx="77" cy="119" r="5.5" fill="none" stroke="#eab308" strokeWidth="2.1" />
      <circle cx="143" cy="119" r="5.5" fill="none" stroke="#ca8a04" strokeWidth="2.1" />

      {/* Head */}
      <rect x="82" y="64" width="56" height="74" rx="28" fill="url(#amina-skin)" />

      {/* Sleek hair & straight bangs */}
      <path
        d="M74 102 C72 64, 86 46, 110 46 C134 46, 148 64, 146 102 L140 84 L80 84 Z"
        fill="url(#amina-hair)"
      />
      {/* Bangs */}
      <path
        d="M84 62 Q110 56 136 62 L134 83 Q122 81 114 83 L112 72 L108 83 Q96 81 86 83 Z"
        fill="url(#amina-hair)"
      />

      {/* Facial features */}
      <circle cx="99" cy="96" r="2.4" fill="#181517" />
      <circle cx="121" cy="96" r="2.4" fill="#181517" />
      <rect x="107.5" y="99" width="5" height="9.5" rx="2.5" fill="#d97d58" />
    </svg>
  )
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
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[7px] border border-black/8 bg-white p-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full" aria-hidden="true">
        {cells.map((cell) => (
          <rect
            key={`${cell.r}-${cell.c}`}
            x={cell.c}
            y={cell.r}
            width="0.92"
            height="0.92"
            rx="0.12"
            fill="#18181b"
          />
        ))}
      </svg>
    </div>
  )
}

function DiagonalArrowIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M3.25 8.75L8.75 3.25M8.75 3.25H4.5M8.75 3.25V7.5"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function LanyardClipTab() {
  return (
    <div
      className="pointer-events-none relative z-20 mx-auto -mb-[9px] flex h-[18px] w-[28px] flex-col items-center justify-start rounded-t-[7px] rounded-b-[4px] border border-[#c6cad2] bg-gradient-to-b from-[#eaedf2] via-[#d7dbe3] to-[#bfc4ce] shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
      aria-hidden="true"
    >
      <div className="mt-[3px] h-[5px] w-[5px] rounded-full border border-[#8e95a3] bg-[#f8fafc]" />
      <div className="mt-[3px] h-[2px] w-[14px] rounded-full bg-[#9ca3af]/65" />
    </div>
  )
}

interface HangingBadgeProps {
  member: TeamMember
  index: number
  isFlipped: boolean
  reducedMotion: boolean
  flipOnHover: boolean
  registerImpulseHandler: (
    index: number,
    handler: (deltaVelocity: number) => void
  ) => () => void
  onToggleFlip: (index: number) => void
  onBumpNeighbors: (sourceIndex: number, direction: number, strength?: number) => void
}

function HangingBadge({
  member,
  index,
  isFlipped,
  reducedMotion,
  flipOnHover,
  registerImpulseHandler,
  onToggleFlip,
  onBumpNeighbors,
}: HangingBadgeProps) {
  const [isHovered, setIsHovered] = React.useState(false)
  const [isDragging, setIsDragging] = React.useState(false)

  const swingAngle = useMotionValue(member.restTilt)
  const dragX = useMotionValue(0)
  const dragY = useMotionValue(0)

  const pointerNormX = useMotionValue(0)
  const pointerNormY = useMotionValue(0)

  const hoverTiltX = useTransform(pointerNormY, [-0.5, 0.5], [7, -7])
  const hoverTiltY = useTransform(pointerNormX, [-0.5, 0.5], [-9, 9])
  const shimmerOffsetX = useTransform(pointerNormX, [-0.5, 0.5], [-46, 46])
  const shimmerOffsetY = useTransform(pointerNormY, [-0.5, 0.5], [-46, 46])
  const shimmerRotate = useTransform(pointerNormX, [-0.5, 0.5], [-10, 10])

  const dragTilt = useTransform(dragX, [-120, 0, 120], [11, 0, -11])
  const combinedCardTiltZ = useTransform(
    [swingAngle, dragTilt],
    (latest: number[]) => (latest[0] ?? 0) + (latest[1] ?? 0)
  )

  const cordAngle = useTransform(
    [dragX, dragY],
    (latest: number[]) => {
      const dx = latest[0] ?? 0
      const dy = latest[1] ?? 0
      const cy = Math.max(24, member.cordLength + dy)
      return (-Math.atan2(dx, cy) * 180) / Math.PI
    }
  )
  const cordScaleY = useTransform(
    [dragX, dragY],
    (latest: number[]) => {
      const dx = latest[0] ?? 0
      const dy = latest[1] ?? 0
      const cy = Math.max(24, member.cordLength + dy)
      return Math.hypot(dx, cy) / member.cordLength
    }
  )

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
    bumpedSide: number
  } | null>(null)

  const suppressClickRef = React.useRef(false)
  const cardRef = React.useRef<HTMLDivElement | null>(null)

  React.useEffect(() => {
    return registerImpulseHandler(index, (deltaVelocity: number) => {
      const state = physicsStateRef.current
      state.velocity = clamp(state.velocity + deltaVelocity, -190, 190)
    })
  }, [index, registerImpulseHandler])

  useAnimationFrame((timeMs, deltaMs) => {
    if (reducedMotion) {
      swingAngle.set(member.restTilt)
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
    const idleSway =
      member.restTilt +
      member.swayAmplitude *
        Math.sin((t * 2 * Math.PI) / member.swayPeriod + member.swayPhase)

    swingAngle.set(idleSway + state.angleOffset)
  })

  const handlePointerEnter = () => {
    setIsHovered(true)
    if (!reducedMotion) {
      onBumpNeighbors(index, 0, 14)
    }
    if (flipOnHover && !isFlipped) {
      onToggleFlip(index)
    }
  }

  const handlePointerLeave = () => {
    setIsHovered(false)
    animate(pointerNormX, 0, { type: "spring", stiffness: 220, damping: 24 })
    animate(pointerNormY, 0, { type: "spring", stiffness: 220, damping: 24 })
    if (flipOnHover && isFlipped) {
      onToggleFlip(index)
    }
  }

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === "mouse") {
      return
    }
    event.currentTarget.setPointerCapture(event.pointerId)
    const now = performance.now()
    dragStartRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastTime: now,
      velX: 0,
      moved: false,
      bumpedSide: 0,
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

    const rubberX = Math.tanh(rawDx / 115) * 95
    const rubberY = Math.tanh(rawDy / 95) * 65

    dragX.set(rubberX)
    dragY.set(rubberY)

    const now = performance.now()
    const dt = Math.max(1, now - drag.lastTime)
    drag.velX = ((event.clientX - drag.lastX) / dt) * 1000
    drag.lastX = event.clientX
    drag.lastTime = now

    if (!reducedMotion) {
      if (rubberX > 28 && drag.bumpedSide !== 1) {
        drag.bumpedSide = 1
        onBumpNeighbors(index, 1, 32)
      } else if (rubberX < -28 && drag.bumpedSide !== -1) {
        drag.bumpedSide = -1
        onBumpNeighbors(index, -1, 32)
      }
    }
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

        const dir = releaseOffsetX >= 0 ? -1 : 1
        onBumpNeighbors(index, dir, 26)
      }
    }
  }

  const handleClick = () => {
    if (suppressClickRef.current) {
      return
    }
    onToggleFlip(index)
    if (!reducedMotion) {
      physicsStateRef.current.velocity = clamp(
        physicsStateRef.current.velocity + (isFlipped ? -24 : 24),
        -190,
        190
      )
      onBumpNeighbors(index, isFlipped ? -1 : 1, 24)
    }
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      handleClick()
    }
  }

  return (
    <div
      className="relative flex flex-col items-center pt-0 lg:pt-[var(--anchor-y)]"
      style={
        {
          "--anchor-y": `${member.anchorYOffset}px`,
          zIndex: isDragging ? 40 : isHovered ? 30 : isFlipped ? 20 : 10,
        } as React.CSSProperties
      }
    >
      {/* Pin on the overhead rail */}
      <div
        className="relative z-30 -mt-[4px] h-[8px] w-[8px] rounded-full border border-[#a1a1aa] bg-[#e4e4e7] shadow-[0_1px_2px_rgba(0,0,0,0.12)]"
        aria-hidden="true"
      />

      {/* Hanging assembly pivoted at the pin */}
      <motion.div
        className="relative flex flex-col items-center"
        style={{
          transformOrigin: "50% 0px",
          rotate: swingAngle,
        }}
      >
        {/* Thin vertical cord stretching/angling cleanly during drag via transform only */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none relative z-10 w-[1.5px] bg-gradient-to-b from-[#9ca3af] via-[#a1a1aa] to-[#b4b8c2]"
          style={{
            height: `${member.cordLength}px`,
            transformOrigin: "50% 0px",
            rotate: cordAngle,
            scaleY: cordScaleY,
          }}
        />

        {/* Drag + lift + 3D perspective container */}
        <motion.div
          ref={cardRef}
          role="button"
          tabIndex={0}
          aria-pressed={isFlipped}
          aria-label={`${member.name}, ${member.role}. Click or press Enter to flip badge, or drag to pull on cord.`}
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onClick={handleClick}
          onKeyDown={handleKeyDown}
          className="group relative -mt-[1px] cursor-grab touch-none outline-none focus-visible:ring-2 focus-visible:ring-[#8b7cf6] focus-visible:ring-offset-4 focus-visible:rounded-[20px] active:cursor-grabbing"
          style={{
            x: dragX,
            y: dragY,
            rotateZ: combinedCardTiltZ,
            transformOrigin: "50% 0px",
            perspective: 1200,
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
          {/* 3D Tilt wrapper (tracks cursor on hover) */}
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
            {/* 3D Flipper around the vertical cord axis (600ms spring) */}
            <motion.div
              className="relative w-[224px] sm:w-[234px]"
              style={{ transformStyle: "preserve-3d" }}
              animate={
                reducedMotion
                  ? { rotateY: 0 }
                  : { rotateY: isFlipped ? 180 : 0 }
              }
              transition={
                reducedMotion
                  ? { duration: 0.15 }
                  : {
                      type: "spring",
                      stiffness: 170,
                      damping: 20,
                      mass: 0.9,
                    }
              }
            >
              {/* Metallic lanyard clip tab at top center */}
              <LanyardClipTab />

              {/* Card faces container */}
              <div
                className="relative h-[306px] w-full sm:h-[318px]"
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* FRONT FACE */}
                <motion.div
                  className="absolute inset-0 flex flex-col overflow-hidden rounded-[18px] border border-black/[0.06] bg-[#fcfcfd] p-[14px] shadow-[0_18px_38px_-14px_rgba(15,23,42,0.12),0_4px_12px_-4px_rgba(15,23,42,0.05)]"
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    transform: reducedMotion ? undefined : "translateZ(1px)",
                    zIndex: isFlipped ? 0 : 2,
                    pointerEvents: isFlipped ? "none" : "auto",
                  }}
                  animate={
                    reducedMotion
                      ? { opacity: isFlipped ? 0 : 1 }
                      : { opacity: 1 }
                  }
                  transition={{ duration: 0.18 }}
                >
                  {/* Holographic shimmer overlay (subtle persistent foil on #01, active shimmer on hover for all) */}
                  <motion.div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-[18px]"
                    animate={{
                      opacity: isHovered
                        ? reducedMotion
                          ? 0.25
                          : 0.5
                        : member.isHolographicFront
                          ? 0.12
                          : 0,
                    }}
                    transition={{ duration: 0.25 }}
                  >
                    <motion.div
                      className="absolute -inset-[60%]"
                      style={{
                        x: reducedMotion ? 0 : shimmerOffsetX,
                        y: reducedMotion ? 0 : shimmerOffsetY,
                        rotate: reducedMotion ? 0 : shimmerRotate,
                        background:
                          "linear-gradient(122deg, rgba(168,85,247,0.16) 0%, rgba(56,189,248,0.22) 24%, rgba(167,243,208,0.2) 44%, rgba(253,230,138,0.16) 62%, rgba(244,114,182,0.22) 82%, rgba(139,92,246,0.16) 100%)",
                      }}
                    />
                  </motion.div>

                  {/* Top metadata row */}
                  <div className="relative z-10 flex items-center justify-between text-[9px] font-medium tracking-[0.14em] text-[#9ca3af] uppercase">
                    <span>PEOPLE · STUDIO</span>
                    <span>{member.number}</span>
                  </div>

                  {/* Portrait photo box */}
                  <div className="relative z-10 mt-2.5 aspect-[1.06/1] w-full overflow-hidden rounded-[12px] border border-black/[0.04]">
                    <PortraitIllustration
                      portraitId={member.portraitId}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  {/* Name & role */}
                  <div className="relative z-10 mt-3.5 px-0.5">
                    <h3 className="text-[17px] font-medium tracking-[-0.02em] text-[#111827] leading-tight">
                      {member.name}
                    </h3>
                    <p className="mt-0.5 text-[11.5px] font-normal text-[#6b7280]">
                      {member.role}
                    </p>
                  </div>

                  {/* Bottom action row */}
                  <div className="relative z-10 mt-auto flex items-center justify-between border-t border-black/[0.06] pt-2.5">
                    <span className="text-[9px] font-medium tracking-[0.13em] text-[#6b7280] uppercase">
                      VIEW PROFILE
                    </span>
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#18181b] text-white transition-transform duration-200 group-hover:scale-105">
                      <DiagonalArrowIcon className="h-2.5 w-2.5" />
                    </span>
                  </div>
                </motion.div>

                {/* BACK FACE (Holographic Iridescent Card) */}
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
                    className="relative flex h-full w-full flex-col overflow-hidden rounded-[18px] border border-black/[0.07] p-[15px] shadow-[0_18px_38px_-14px_rgba(15,23,42,0.13),0_4px_12px_-4px_rgba(15,23,42,0.05)]"
                    style={{
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                      background:
                        "linear-gradient(135deg, #f9edf7 0%, #eff3ff 34%, #e9fbf5 66%, #f6edff 100%)",
                    }}
                    animate={
                      reducedMotion
                        ? { opacity: isFlipped ? 1 : 0 }
                        : { opacity: 1 }
                    }
                    transition={{ duration: 0.18 }}
                  >
                  {/* Dynamic holographic rainbow sheen layer */}
                  <motion.div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-[65%] z-0"
                    style={{
                      x: reducedMotion ? 0 : shimmerOffsetX,
                      y: reducedMotion ? 0 : shimmerOffsetY,
                      rotate: reducedMotion ? 0 : shimmerRotate,
                      opacity: isHovered ? 0.92 : 0.68,
                      background:
                        "radial-gradient(circle at 30% 25%, rgba(244,114,182,0.28), transparent 46%), radial-gradient(circle at 75% 65%, rgba(56,189,248,0.28), transparent 48%), radial-gradient(circle at 45% 82%, rgba(167,243,208,0.3), transparent 46%), linear-gradient(115deg, rgba(168,85,247,0.14) 0%, rgba(125,211,252,0.18) 38%, rgba(253,224,71,0.14) 68%, rgba(236,72,153,0.18) 100%)",
                    }}
                  />

                  {/* Top metadata row */}
                  <div className="relative z-10 flex items-center justify-between text-[9px] font-medium tracking-[0.14em] text-[#64748b] uppercase">
                    <span>PROFILE · {member.number.replace("#", "")}</span>
                    <span>STUDIO</span>
                  </div>

                  {/* Mini avatar + name + role */}
                  <div className="relative z-10 mt-3.5 flex items-center gap-2.5">
                    <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-white/80 shadow-sm">
                      <PortraitIllustration
                        portraitId={member.portraitId}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-[14px] font-medium tracking-[-0.015em] text-[#111827] leading-tight">
                        {member.name}
                      </h3>
                      <p className="truncate text-[11px] text-[#64748b]">
                        {member.role}
                      </p>
                    </div>
                  </div>

                  {/* Short bio */}
                  <p className="relative z-10 mt-4 text-[11.5px] leading-[1.45] text-[#334155]">
                    {member.bio}
                  </p>

                  {/* Selected projects */}
                  <div className="relative z-10 mt-4 border-t border-black/[0.07] pt-3">
                    <div className="text-[8.5px] font-medium tracking-[0.14em] text-[#64748b] uppercase">
                      SELECTED PROJECTS
                    </div>
                    <ul className="mt-2 space-y-1.5">
                      {member.projects.map((proj) => (
                        <li
                          key={proj.title}
                          className="flex items-center justify-between text-[11px] text-[#1e293b]"
                        >
                          <span>
                            <span className="text-[#475569]">{proj.category}</span>{" "}
                            <span className="text-[#94a3b8]">/</span>{" "}
                            <span className="font-medium text-[#111827]">
                              {proj.title}
                            </span>
                          </span>
                          <DiagonalArrowIcon className="h-2.5 w-2.5 text-[#94a3b8]" />
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Bottom contact + QR code */}
                  <div className="relative z-10 mt-auto flex items-end justify-between border-t border-black/[0.07] pt-3">
                    <div className="min-w-0 pr-2">
                      <div className="text-[8.5px] font-medium tracking-[0.14em] text-[#64748b] uppercase">
                        LET&apos;S CONNECT
                      </div>
                      <div className="mt-0.5 truncate text-[11px] font-medium text-[#111827]">
                        {member.email}
                      </div>
                    </div>
                    <DeterministicQR seed={`${member.id}:${member.email}`} />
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

export function TeamBadgesSection({
  members = DEFAULT_TEAM_MEMBERS,
  flipOnHover = false,
  className = "",
}: TeamBadgesSectionProps) {
  const prefersReducedMotion = useReducedMotion()
  const reducedMotion = Boolean(prefersReducedMotion)

  const [flippedIds, setFlippedIds] = React.useState<Record<string, boolean>>({})

  const impulseHandlersRef = React.useRef<
    Map<number, (deltaVelocity: number) => void>
  >(new Map())

  const registerImpulseHandler = React.useCallback(
    (index: number, handler: (deltaVelocity: number) => void) => {
      impulseHandlersRef.current.set(index, handler)
      return () => {
        impulseHandlersRef.current.delete(index)
      }
    },
    []
  )

  const handleToggleFlip = React.useCallback(
    (index: number) => {
      const target = members[index]
      if (!target) return
      setFlippedIds((prev) => ({
        ...prev,
        [target.id]: !prev[target.id],
      }))
    },
    [members]
  )

  const handleBumpNeighbors = React.useCallback(
    (sourceIndex: number, direction: number, strength = 24) => {
      if (reducedMotion) return
      const handlers = impulseHandlersRef.current
      const left = handlers.get(sourceIndex - 1)
      const right = handlers.get(sourceIndex + 1)
      const farLeft = handlers.get(sourceIndex - 2)
      const farRight = handlers.get(sourceIndex + 2)

      if (direction === 0) {
        left?.(-strength)
        right?.(strength)
        return
      }

      left?.((direction < 0 ? -1.15 : -0.55) * strength)
      right?.((direction > 0 ? 1.15 : 0.55) * strength)
      farLeft?.(-strength * 0.35)
      farRight?.(strength * 0.35)
    },
    [reducedMotion]
  )

  return (
    <section
      className={`relative flex min-h-screen w-full flex-col justify-between overflow-x-clip bg-white px-6 py-9 text-[#111111] sm:px-10 md:px-14 md:py-11 ${className}`}
    >
      <div className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col justify-between">
        {/* Header */}
        <header className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-medium tracking-[0.16em] text-[#9ca3af] uppercase">
              <span
                className="inline-block h-[5px] w-[5px] rounded-full bg-[#8b7cf6]"
                aria-hidden="true"
              />
              <span>OUR STUDIO · THE PEOPLE</span>
            </div>
            <h1 className="mt-3 text-[38px] font-normal tracking-[-0.032em] leading-[1.06] sm:text-[48px] lg:text-[56px]">
              <span className="block text-[#111111]">Meet the people</span>
              <span className="block text-[#a69de2]">behind the work.</span>
            </h1>
          </div>

          <div className="max-w-[270px] md:pb-1">
            <p className="text-[12.5px] leading-[1.55] text-[#6b7280]">
              Different minds, shared curiosity. A small team making thoughtful
              things together.
            </p>
            <div className="mt-2.5 flex items-center gap-2 text-[10px] font-medium tracking-[0.16em] text-[#9ca3af] uppercase">
              <span
                className="inline-block h-[5px] w-[5px] rounded-full bg-[#34d399]"
                aria-hidden="true"
              />
              <span>04 PEOPLE, ONE TEAM</span>
            </div>
          </div>
        </header>

        {/* Hanging rail + 4 badges */}
        <div className="relative mx-auto my-8 w-full max-w-[1060px] pt-4 pb-6">
          {/* Overhead curved wire (desktop 4-column span) */}
          <div className="pointer-events-none relative hidden h-[36px] w-full lg:block">
            <svg
              viewBox="0 0 1060 36"
              preserveAspectRatio="none"
              className="h-full w-full overflow-visible"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="wire-fade" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#9ca3af" stopOpacity="0" />
                  <stop offset="6%" stopColor="#9ca3af" stopOpacity="0.85" />
                  <stop offset="94%" stopColor="#9ca3af" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#9ca3af" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M 55 4 Q 530 36 1005 4"
                fill="none"
                stroke="url(#wire-fade)"
                strokeWidth="1.4"
              />
            </svg>
          </div>

          {/* Mobile / tablet straight subtle rail */}
          <div
            className="pointer-events-none mx-auto mb-0 h-[1.5px] w-[92%] bg-gradient-to-r from-transparent via-[#a1a1aa]/75 to-transparent lg:hidden"
            aria-hidden="true"
          />

          {/* Four hanging badges */}
          <div className="relative grid grid-cols-1 justify-items-center gap-y-10 sm:grid-cols-2 sm:gap-x-6 lg:-mt-[36px] lg:grid-cols-4 lg:gap-x-5">
            {members.map((member, index) => (
              <HangingBadge
                key={member.id}
                member={member}
                index={index}
                isFlipped={Boolean(flippedIds[member.id])}
                reducedMotion={reducedMotion}
                flipOnHover={flipOnHover}
                registerImpulseHandler={registerImpulseHandler}
                onToggleFlip={handleToggleFlip}
                onBumpNeighbors={handleBumpNeighbors}
              />
            ))}
          </div>
        </div>

        {/* Footer captions */}
        <footer className="flex flex-wrap items-center justify-between gap-3 pt-4 text-[10px] font-medium tracking-[0.16em] text-[#9ca3af] uppercase">
          <span>THE PEOPLE MAKE THE WORK.</span>
          <span>HOVER TO SHIMMER · CLICK / TAP TO FLIP</span>
        </footer>
      </div>
    </section>
  )
}

export default TeamBadgesSection
