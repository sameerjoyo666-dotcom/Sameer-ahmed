"use client"

import * as React from "react"
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react"
import type { AnimatedIconHandle } from "@/components/icons/types"
import { UserIcon } from "@/components/icons/user-icon"
import { FolderIcon } from "@/components/icons/folder-icon"
import { LayersIcon } from "@/components/icons/layers-icon"
import { CompassIcon } from "@/components/icons/compass-icon"
import { SparklesIcon } from "@/components/icons/sparkles-icon"
import { SendIcon } from "@/components/icons/send-icon"
import { BellIcon } from "@/components/icons/bell-icon"

export interface DockNavItem {
  id: string
  label: string
  href: string
  accent: string
  tileBg: string
  iconColor: string
  renderIcon: (ref: React.RefObject<AnimatedIconHandle | null>) => React.ReactNode
}

const DOCK_ITEMS: DockNavItem[] = [
  {
    id: "about",
    label: "Profile",
    href: "#top",
    accent: "from-[#2b59ff] to-[#0038ff]",
    tileBg: "bg-gradient-to-b from-[#eff3ff] to-[#dce5ff] border-[#c4d3ff]",
    iconColor: "#0038FF",
    renderIcon: (ref) => (
      <UserIcon ref={ref} size={22} color="#0038FF" trigger="manual" strokeWidth={1.85} />
    ),
  },
  {
    id: "works",
    label: "Works",
    href: "#works",
    accent: "from-[#18181b] to-[#27272a]",
    tileBg: "bg-gradient-to-b from-[#f4f4f6] to-[#e4e5eb] border-[#d4d6df]",
    iconColor: "#111827",
    renderIcon: (ref) => (
      <FolderIcon ref={ref} size={22} color="#111827" trigger="manual" strokeWidth={1.85} />
    ),
  },
  {
    id: "capabilities",
    label: "Skills",
    href: "#capabilities",
    accent: "from-[#10b981] to-[#059669]",
    tileBg: "bg-gradient-to-b from-[#ecfdf5] to-[#d1fae5] border-[#a7f3d0]",
    iconColor: "#059669",
    renderIcon: (ref) => (
      <LayersIcon ref={ref} size={22} color="#059669" trigger="manual" strokeWidth={1.85} />
    ),
  },
  {
    id: "experience",
    label: "Career",
    href: "#experience",
    accent: "from-[#8b5cf6] to-[#6d28d9]",
    tileBg: "bg-gradient-to-b from-[#f5f3ff] to-[#ede9fe] border-[#ddd6fe]",
    iconColor: "#6D28D9",
    renderIcon: (ref) => (
      <CompassIcon ref={ref} size={22} color="#6D28D9" trigger="manual" strokeWidth={1.85} />
    ),
  },
  {
    id: "services",
    label: "Services",
    href: "#services",
    accent: "from-[#f59e0b] to-[#d97706]",
    tileBg: "bg-gradient-to-b from-[#fffbeb] to-[#fef3c7] border-[#fde68a]",
    iconColor: "#B45309",
    renderIcon: (ref) => (
      <SparklesIcon ref={ref} size={22} color="#B45309" trigger="manual" strokeWidth={1.85} />
    ),
  },
  {
    id: "contact",
    label: "Contact",
    href: "#contact",
    accent: "from-[#0ea5e9] to-[#0284c7]",
    tileBg: "bg-gradient-to-b from-[#f0f9ff] to-[#e0f2fe] border-[#bae6fd]",
    iconColor: "#0369A1",
    renderIcon: (ref) => (
      <SendIcon ref={ref} size={22} color="#0369A1" trigger="manual" strokeWidth={1.85} />
    ),
  },
]

interface DockTileProps {
  item: DockNavItem
  mouseX: MotionValue<number>
  reducedMotion: boolean
  isActive: boolean
  onSelect: (item: DockNavItem) => void
}

function DockTile({
  item,
  mouseX,
  reducedMotion,
  isActive,
  onSelect,
}: DockTileProps) {
  const tileRef = React.useRef<HTMLAnchorElement | null>(null)
  const iconRef = React.useRef<AnimatedIconHandle | null>(null)
  const [hovered, setHovered] = React.useState(false)

  const distance = useTransform(mouseX, (val) => {
    const bounds = tileRef.current?.getBoundingClientRect()
    if (!bounds || val === Infinity) {
      return 200
    }
    return val - (bounds.left + bounds.width / 2)
  })

  const rawScale = useTransform(distance, [-120, -55, 0, 55, 120], [1, 1.14, 1.38, 1.14, 1])
  const scale = useSpring(rawScale, {
    mass: 0.14,
    stiffness: 260,
    damping: 18,
  })

  const rawLiftY = useTransform(distance, [-110, 0, 110], [0, 7, 0])
  const liftY = useSpring(rawLiftY, {
    mass: 0.14,
    stiffness: 260,
    damping: 18,
  })

  return (
    <motion.a
      ref={tileRef}
      href={item.href}
      aria-label={item.label}
      onClick={(e) => {
        e.preventDefault()
        onSelect(item)
      }}
      onPointerEnter={() => {
        setHovered(true)
        iconRef.current?.startAnimation()
      }}
      onPointerLeave={() => {
        setHovered(false)
        iconRef.current?.stopAnimation()
      }}
      style={
        reducedMotion
          ? undefined
          : {
              scale,
              y: liftY,
              transformOrigin: "50% 20%",
            }
      }
      whileTap={reducedMotion ? undefined : { scale: 0.94 }}
      className={`group relative flex h-11 min-w-0 max-w-11 flex-1 items-center sm:w-11 sm:flex-none justify-center rounded-[14px] border shadow-[0_6px_14px_-4px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,0.9)] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#0038FF] ${item.tileBg}`}
    >
      {/* Subtle 3D glossy top highlight */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-1 top-0.5 h-3 rounded-full bg-white/55 blur-[1px]"
      />

      <span className="relative z-10 flex items-center justify-center">
        {item.renderIcon(iconRef)}
      </span>

      {/* Active indicator dot */}
      {isActive && (
        <span
          aria-hidden="true"
          className="absolute -bottom-1.5 h-1 w-1 rounded-full bg-[#0038FF]"
        />
      )}

      {/* Tooltip label below dock item */}
      <AnimatePresence>
        {hovered && (
          <motion.span
            data-spider-skip
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.92 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -3, scale: 0.92 }}
            transition={{ duration: 0.14 }}
            className="pointer-events-none absolute top-[52px] z-50 whitespace-nowrap rounded-full bg-[#111216] px-2.5 py-0.5 text-[10px] font-medium tracking-wide text-white shadow-md"
          >
            {item.label}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.a>
  )
}

export interface MacTopDockProps {
  activeSection?: string
  onNavigate?: (sectionId: string) => void
}

export function MacTopDock({
  activeSection = "about",
  onNavigate,
}: MacTopDockProps) {
  const prefersReducedMotion = useReducedMotion()
  const reducedMotion = Boolean(prefersReducedMotion)
  const mouseX = useMotionValue(Infinity)
  const bellRef = React.useRef<AnimatedIconHandle | null>(null)
  const [showStatus, setShowStatus] = React.useState(false)

  const handleSelect = (item: DockNavItem) => {
    onNavigate?.(item.id)
    const targetId = item.href.replace("#", "")
    const el = document.getElementById(targetId)
    if (el) {
      el.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" })
    }
  }

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-2 sm:top-4 sm:px-4">
      <div className="pointer-events-auto relative flex w-full max-w-[400px] items-center gap-2 sm:w-auto sm:max-w-none">
        <nav
          aria-label="Primary portfolio navigation"
          onPointerMove={(e) => {
            if (!reducedMotion && e.pointerType === "mouse") {
              mouseX.set(e.clientX)
            }
          }}
          onPointerLeave={() => mouseX.set(Infinity)}
          className="flex w-full items-center justify-between gap-1 rounded-[20px] border border-black/[0.09] bg-[#e5e7eb]/75 px-1.5 py-1.5 sm:w-auto sm:justify-start sm:gap-2 sm:rounded-[22px] sm:px-3 sm:py-2 shadow-[0_14px_38px_-10px_rgba(15,23,42,0.18),inset_0_1px_0_rgba(255,255,255,0.8)] backdrop-blur-xl"
        >
          {DOCK_ITEMS.map((item) => (
            <DockTile
              key={item.id}
              item={item}
              mouseX={mouseX}
              reducedMotion={reducedMotion}
              isActive={activeSection === item.id}
              onSelect={handleSelect}
            />
          ))}

          {/* Divider */}
          <div className="mx-0.5 hidden h-7 w-[1px] bg-black/10 sm:block" aria-hidden="true" />

          {/* Snapicon Bell notification / availability button */}
          <div className="relative min-w-0 max-w-11 flex-1 sm:flex-none">
            <motion.button
              type="button"
              aria-label="Availability and recent status"
              aria-expanded={showStatus}
              onClick={() => {
                setShowStatus((s) => !s)
                bellRef.current?.startAnimation()
              }}
              onPointerEnter={() => bellRef.current?.startAnimation()}
              onPointerLeave={() => bellRef.current?.stopAnimation()}
              whileHover={reducedMotion ? undefined : { scale: 1.15, y: 3 }}
              whileTap={reducedMotion ? undefined : { scale: 0.94 }}
              transition={{ type: "spring", stiffness: 360, damping: 20 }}
              className="relative flex h-11 w-full items-center justify-center rounded-[14px] border border-[#fde68a] sm:w-11 bg-gradient-to-b from-[#fffbeb] to-[#fef3c7] shadow-[0_6px_14px_-4px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,0.9)] outline-none focus-visible:ring-2 focus-visible:ring-[#0038FF]"
            >
              <BellIcon
                ref={bellRef}
                size={21}
                originalColor
                trigger="manual"
                strokeWidth={1.75}
              />
              <span
                aria-hidden="true"
                className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#10b981] ring-2 ring-[#fffbeb]"
              />
            </motion.button>

            <AnimatePresence>
              {showStatus && (
                <motion.div
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.96 }}
                  animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.96 }}
                  transition={{ duration: 0.16 }}
                  className="absolute right-0 top-[54px] z-50 w-64 rounded-2xl border border-black/[0.08] bg-white p-3.5 text-left shadow-[0_20px_44px_-12px_rgba(15,23,42,0.22)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.12em] text-[#059669] uppercase">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#10b981]" />
                      Open for Projects
                    </span>
                    <span className="text-[10px] text-[#9ca3af]">2026</span>
                  </div>
                  <p className="mt-1.5 text-[12px] leading-relaxed text-[#374151]">
                    UI/UX, Brand Identity & AI-driven product sprints. Based in
                    Karachi — working with US & global teams.
                  </p>
                  <a
                    href="mailto:sameerahmednasrullah@gmail.com"
                    className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#0038FF] hover:underline"
                  >
                    sameerahmednasrullah@gmail.com ↗
                  </a>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>
      </div>
    </header>
  )
}
