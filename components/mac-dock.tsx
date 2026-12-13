"use client"

import * as React from "react"
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react"
import { useReducedMotion } from "@/lib/use-reduced-motion"
import type { AnimatedIconHandle } from "@/components/icons/types"
import { UserIcon } from "@/components/icons/user-icon"
import { FolderIcon } from "@/components/icons/folder-icon"
import { LayersIcon } from "@/components/icons/layers-icon"
import { CompassIcon } from "@/components/icons/compass-icon"
import { SparklesIcon } from "@/components/icons/sparkles-icon"
import { SendIcon } from "@/components/icons/send-icon"
import { BellIcon } from "@/components/icons/bell-icon"
import { DockWindows, type DockWindowsHandle } from "@/components/dock-windows"

export interface DockNavItem {
  id: string
  label: string
  href: string
  /** The two ends of the square's colour. */
  tileBg: string
  renderIcon: (
    ref: React.RefObject<AnimatedIconHandle | null>
  ) => React.ReactNode
}

const DOCK_ITEMS: DockNavItem[] = [
  {
    id: "about",
    label: "Profile",
    href: "#top",
    tileBg: "from-[#4d7dff] to-[#0038ff]",
    renderIcon: (ref) => (
      <UserIcon
        ref={ref}
        size={22}
        color="#fff"
        trigger="manual"
        strokeWidth={1.85}
      />
    ),
  },
  {
    id: "works",
    label: "Works",
    href: "#works",
    tileBg: "from-[#34c795] to-[#059669]",
    renderIcon: (ref) => (
      <FolderIcon
        ref={ref}
        size={22}
        color="#fff"
        trigger="manual"
        strokeWidth={1.85}
      />
    ),
  },
  {
    id: "capabilities",
    label: "Skills",
    href: "#capabilities",
    tileBg: "from-[#fbb040] to-[#e67e00]",
    renderIcon: (ref) => (
      <LayersIcon
        ref={ref}
        size={22}
        color="#fff"
        trigger="manual"
        strokeWidth={1.85}
      />
    ),
  },
  {
    id: "experience",
    label: "Career",
    href: "#experience",
    tileBg: "from-[#fb86b0] to-[#e2477f]",
    renderIcon: (ref) => (
      <CompassIcon
        ref={ref}
        size={22}
        color="#fff"
        trigger="manual"
        strokeWidth={1.85}
      />
    ),
  },
  {
    id: "services",
    label: "Services",
    href: "#services",
    tileBg: "from-[#a48bfa] to-[#7545e6]",
    renderIcon: (ref) => (
      <SparklesIcon
        ref={ref}
        size={22}
        color="#fff"
        trigger="manual"
        strokeWidth={1.85}
      />
    ),
  },
  {
    id: "contact",
    label: "Contact",
    href: "#contact",
    tileBg: "from-[#fb8079] to-[#e5483b]",
    renderIcon: (ref) => (
      <SendIcon
        ref={ref}
        size={22}
        color="#fff"
        trigger="manual"
        strokeWidth={1.85}
      />
    ),
  },
]

interface DockTileProps {
  item: DockNavItem
  mouseX: MotionValue<number>
  reducedMotion: boolean
  isActive: boolean
  /** Its window is out. */
  isOpen: boolean
  onSelect: (item: DockNavItem) => void
}

function DockTile({
  item,
  mouseX,
  reducedMotion,
  isActive,
  isOpen,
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

  const rawScale = useTransform(
    distance,
    [-120, -55, 0, 55, 120],
    [1, 1.14, 1.38, 1.14, 1]
  )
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
      aria-haspopup="dialog"
      aria-expanded={isOpen}
      data-dock-icon={item.id}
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
      className={`group relative flex h-11 max-w-11 min-w-0 flex-1 items-center justify-center rounded-[12px] bg-gradient-to-b shadow-[0_3px_8px_-2px_rgba(15,23,42,0.3),inset_0_1px_0_rgba(255,255,255,0.35)] outline-none focus-visible:ring-2 focus-visible:ring-[#0038FF] focus-visible:ring-offset-2 sm:w-11 sm:flex-none ${item.tileBg}`}
    >
      <span className="relative z-10 flex items-center justify-center">
        {item.renderIcon(iconRef)}
      </span>

      {/* Active indicator dot */}
      {isActive && (
        <span
          aria-hidden="true"
          className="absolute -bottom-[7px] h-1 w-1 rounded-full bg-[#374151]"
        />
      )}

      {/* Tooltip label below dock item */}
      <AnimatePresence>
        {hovered && !isOpen && (
          <motion.span
            data-spider-skip
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -4, scale: 0.92 }
            }
            animate={
              reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -3, scale: 0.92 }
            }
            transition={{ duration: 0.14 }}
            className="pointer-events-none absolute top-[52px] z-50 rounded-full bg-[#111216] px-2.5 py-0.5 text-[10px] font-medium tracking-wide whitespace-nowrap text-white shadow-md"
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
  const windowsRef = React.useRef<DockWindowsHandle | null>(null)
  const navRef = React.useRef<HTMLElement | null>(null)
  const [openWindow, setOpenWindow] = React.useState<string | null>(null)

  const getIcon = React.useCallback(
    (id: string) =>
      navRef.current?.querySelector<HTMLElement>(`[data-dock-icon="${id}"]`) ??
      null,
    []
  )

  const goTo = (id: string, href: string) => {
    onNavigate?.(id)
    document
      .getElementById(href.replace("#", ""))
      ?.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      })
  }

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-2 sm:top-4 sm:px-4">
        <div className="pointer-events-auto relative flex w-full max-w-[400px] items-center gap-2 sm:w-auto sm:max-w-none">
          <nav
            ref={navRef}
            data-dock
            onPointerEnter={() => windowsRef.current?.prepare()}
            onFocus={() => windowsRef.current?.prepare()}
            aria-label="Primary portfolio navigation"
            onPointerMove={(e) => {
              if (!reducedMotion && e.pointerType === "mouse") {
                mouseX.set(e.clientX)
              }
            }}
            onPointerLeave={() => mouseX.set(Infinity)}
            className="flex w-full items-center justify-between gap-1 rounded-[20px] border border-black/[0.09] bg-[#f3f4f6]/90 px-1.5 py-1.5 shadow-[0_14px_38px_-10px_rgba(15,23,42,0.18),inset_0_1px_0_rgba(255,255,255,0.8)] backdrop-blur-xl sm:w-auto sm:justify-start sm:gap-2 sm:rounded-[22px] sm:px-3 sm:py-2"
          >
            {DOCK_ITEMS.map((item) => (
              <DockTile
                key={item.id}
                item={item}
                mouseX={mouseX}
                reducedMotion={reducedMotion}
                isActive={activeSection === item.id}
                isOpen={openWindow === item.id}
                onSelect={() => windowsRef.current?.toggle(item.id)}
              />
            ))}

            {/* Divider */}
            <div
              className="mx-0.5 hidden h-7 w-[1px] bg-black/10 sm:block"
              aria-hidden="true"
            />

            {/* Snapicon Bell notification / availability button */}
            <div className="relative max-w-11 min-w-0 flex-1 sm:flex-none">
              <motion.button
                type="button"
                aria-label="Availability and recent status"
                aria-haspopup="dialog"
                aria-expanded={openWindow === "status"}
                data-dock-icon="status"
                onClick={() => {
                  windowsRef.current?.toggle("status")
                  bellRef.current?.startAnimation()
                }}
                onPointerEnter={() => bellRef.current?.startAnimation()}
                onPointerLeave={() => bellRef.current?.stopAnimation()}
                whileHover={reducedMotion ? undefined : { scale: 1.15, y: 3 }}
                whileTap={reducedMotion ? undefined : { scale: 0.94 }}
                transition={{ type: "spring", stiffness: 360, damping: 20 }}
                className="relative flex h-11 w-full items-center justify-center rounded-[12px] bg-gradient-to-b from-[#b3b9c5] to-[#868d9b] shadow-[0_3px_8px_-2px_rgba(15,23,42,0.3),inset_0_1px_0_rgba(255,255,255,0.35)] outline-none focus-visible:ring-2 focus-visible:ring-[#0038FF] focus-visible:ring-offset-2 sm:w-11"
              >
                <BellIcon
                  ref={bellRef}
                  size={21}
                  color="#fff"
                  trigger="manual"
                  strokeWidth={1.75}
                />
                <span
                  aria-hidden="true"
                  className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#10b981] ring-2 ring-white"
                />
              </motion.button>
            </div>
          </nav>
        </div>
      </header>
      <DockWindows
        handleRef={windowsRef}
        getIcon={getIcon}
        onOpen={setOpenWindow}
        onGo={(item) =>
          goTo(item.id === "status" ? "contact" : item.id, item.href)
        }
      />
    </>
  )
}
