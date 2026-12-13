"use client"

import * as React from "react"
import { motion, type Transition } from "motion/react"
import { useReducedMotion } from "@/lib/use-reduced-motion"
import { EMOJI_SETS, HeadlineEmoji, type EmojiId, type EmojiSetName } from "@/components/headline-emoji"

export interface EmojiHeadlineProps {
  lines: string[]
  emojiSet?: EmojiSetName
  /** Emoji size relative to the font size. */
  size?: number
  /** Words that may be replaced, as "line:word" keys. Omit to allow all. */
  words?: string[]
  className?: string
  /** Lets the spider take the headline; see SpiderThief. */
  "data-spider"?: string
}

interface Slot {
  char: string
  line: number
  /** "line:word", or null for a gap between words. */
  word: string | null
  /** Gaps can be replaced when the word before them can. */
  owner: string
  replaceable: boolean
}

interface Pop {
  emoji: EmojiId
  rotate: number
  on: boolean
}

interface Box {
  left: number
  top: number
  width: number
  height: number
}

/** Most letters that can be swapped at once. */
const MAX_ACTIVE = 4

// Damping ratio ≈ 0.52, which overshoots to ~1.15 about 140ms in.
const POP: Transition = { type: "spring", stiffness: 700, damping: 27.5, mass: 1 }
const PUSH: Transition = { type: "spring", stiffness: 520, damping: 36, mass: 1 }
const LEAVE: Transition = { duration: 0.18, ease: [0.4, 0, 0.6, 1] }
const FADE: Transition = { duration: 0.13, ease: "linear" }
const INSTANT: Transition = { duration: 0 }

const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)]
const holdTime = () => 420 + Math.random() * 280

export function getWords(lines: string[]) {
  return lines.flatMap((line, l) =>
    line.split(" ").map((label, w) => ({ key: `${l}:${w}`, label }))
  )
}

function toSlots(lines: string[]): Slot[] {
  return lines.flatMap((text, line) => {
    let w = 0
    return Array.from(text).map((char) => {
      const gap = char === " "
      const owner = `${line}:${w}`
      if (gap) w += 1
      return {
        char: gap ? "\u00A0" : char,
        line,
        word: gap ? null : owner,
        owner,
        replaceable: gap || /[\p{L}\p{N}]/u.test(char),
      }
    })
  })
}

export function EmojiHeadline({
  lines,
  emojiSet = "all",
  size = 0.84,
  words,
  className = "",
  "data-spider": spider,
}: EmojiHeadlineProps) {
  const reducedMotion = Boolean(useReducedMotion())
  const text = lines.join("\n")
  const slots = React.useMemo(() => toSlots(text.split("\n")), [text])

  const rootRef = React.useRef<HTMLHeadingElement | null>(null)
  const slotRefs = React.useRef<(HTMLSpanElement | null)[]>([])
  const timers = React.useRef(new Map<number, number>())
  const hovered = React.useRef<number | null>(null)

  const [pops, setPops] = React.useState<Record<number, Pop>>({})
  const [metrics, setMetrics] = React.useState<{ boxes: Box[]; em: number }>({ boxes: [], em: 0 })

  // Resting letter boxes. offset* ignores transforms, so this is safe mid-animation
  // and only runs when the headline itself changes size, never per frame.
  React.useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const measure = () =>
      setMetrics({
        em: parseFloat(getComputedStyle(root).fontSize),
        boxes: slots.map((_, i) => {
          const el = slotRefs.current[i]
          return {
            left: el?.offsetLeft ?? 0,
            top: el?.offsetTop ?? 0,
            width: el?.offsetWidth ?? 0,
            height: el?.offsetHeight ?? 0,
          }
        }),
      })
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    let alive = true
    void document.fonts.ready.then(() => alive && measure())
    return () => {
      alive = false
      observer.disconnect()
    }
  }, [slots])

  const release = React.useCallback((index: number) => {
    window.clearTimeout(timers.current.get(index))
    timers.current.delete(index)
    setPops((prev) => (prev[index]?.on ? { ...prev, [index]: { ...prev[index], on: false } } : prev))
  }, [])

  const arm = React.useCallback(
    (index: number) => {
      window.clearTimeout(timers.current.get(index))
      // Re-insert so the map stays ordered from oldest to newest.
      timers.current.delete(index)
      const expire = () => {
        // Hold while pointed at, and while the spider has it, so it returns unchanged.
        const taken = slotRefs.current[index]?.dataset.stolen !== undefined
        if (hovered.current === index || taken) {
          timers.current.set(index, window.setTimeout(expire, 200))
        } else {
          release(index)
        }
      }
      timers.current.set(index, window.setTimeout(expire, holdTime()))
    },
    [release]
  )

  /** Nothing queues: an active letter only has its hold extended, and the oldest makes room. */
  const trigger = React.useCallback(
    (index: number) => {
      if (timers.current.has(index)) {
        arm(index)
        return
      }
      while (timers.current.size >= MAX_ACTIVE) {
        const oldest = timers.current.keys().next().value
        if (oldest === undefined) break
        release(oldest)
      }
      const emoji = pick(EMOJI_SETS[emojiSet])
      const rotate = Math.round(Math.random() * 24 - 12)
      setPops((prev) => ({ ...prev, [index]: { emoji, rotate, on: true } }))
      arm(index)
    },
    [arm, emojiSet, release]
  )

  const allowed = React.useCallback(
    (slot: Slot) => slot.replaceable && (!words || words.includes(slot.owner)),
    [words]
  )

  // Clear everything when the headline changes or unmounts.
  React.useEffect(() => {
    const pending = timers.current
    return () => {
      pending.forEach((timer) => window.clearTimeout(timer))
      pending.clear()
      setPops({})
    }
  }, [slots])

  /** Tells the spider which letter is pointed at; moving letters make its own hit test unreliable. */
  const markHovered = (index: number) => {
    slotRefs.current.forEach((el, i) => el?.toggleAttribute("data-spider-hover", i === index))
  }

  const handlePointer = (event: React.PointerEvent<HTMLHeadingElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    // Hit-test resting positions: the moving letters would flicker under the cursor.
    const index = metrics.boxes.findIndex(
      (b) => x >= b.left && x < b.left + b.width && y >= b.top && y < b.top + b.height
    )
    markHovered(index)
    const hit = index >= 0 && allowed(slots[index]) ? index : null
    hovered.current = event.pointerType === "mouse" ? hit : null
    if (hit !== null) trigger(hit)
  }

  const handleLeave = () => {
    hovered.current = null
    markHovered(-1)
  }

  // Neighbours make room with transforms only, keeping each line anchored on the left.
  const emojiWidth = size * metrics.em * 0.94
  const extra = slots.map((_, i) =>
    pops[i]?.on && metrics.boxes[i] ? Math.max(0, emojiWidth - metrics.boxes[i].width) : 0
  )
  const shifts = slots.map((slot, i) => {
    let before = 0
    slots.forEach((other, j) => {
      if (other.line === slot.line && j < i) before += extra[j]
    })
    return before + extra[i] / 2
  })

  return (
    <h1
      ref={rootRef}
      data-spider={spider}
      aria-label={lines.join(" ")}
      onPointerMove={handlePointer}
      onPointerDown={handlePointer}
      onPointerLeave={handleLeave}
      className={`relative cursor-default text-left whitespace-nowrap select-none ${className}`}
    >
      {lines.map((_, line) => (
        <span key={line} aria-hidden="true" className="block">
          {slots.map((slot, i) => {
            if (slot.line !== line) return null
            const pop = pops[i]
            const on = Boolean(pop?.on)
            return (
              <motion.span
                key={i}
                ref={(el) => {
                  slotRefs.current[i] = el
                }}
                className="inline-block"
                style={{ zIndex: on ? 2 : 1, position: "relative" }}
                initial={false}
                animate={{ x: shifts[i] }}
                transition={reducedMotion ? INSTANT : PUSH}
              >
                <motion.span
                  className="inline-block"
                  initial={false}
                  animate={{ opacity: on ? 0 : 1, scale: on && !reducedMotion ? 0.7 : 1 }}
                  transition={FADE}
                >
                  {slot.char}
                </motion.span>
                {pop && (
                  <span
                    data-spider-box={on ? "" : undefined}
                    className="pointer-events-none absolute top-1/2 left-1/2"
                    style={{
                      width: `${size}em`,
                      height: `${size}em`,
                      marginLeft: `${-size / 2}em`,
                      marginTop: `${-size / 2 + 0.03}em`,
                    }}
                  >
                    <motion.span
                      className="relative block h-full w-full"
                      initial={{ opacity: 0, scale: reducedMotion ? 1 : 0, rotate: 0 }}
                      animate={{
                        opacity: on ? 1 : 0,
                        scale: on || reducedMotion ? 1 : 0,
                        rotate: reducedMotion ? 0 : on ? pop.rotate : 0,
                      }}
                      transition={
                        reducedMotion
                          ? FADE
                          : on
                            ? { ...POP, opacity: { duration: 0.08 } }
                            : LEAVE
                      }
                    >
                      <span className="absolute inset-x-[-18%] top-[38%] bottom-[-34%] bg-[radial-gradient(closest-side,rgba(17,18,22,0.2),transparent)]" />
                      <HeadlineEmoji emoji={pop.emoji} />
                    </motion.span>
                  </span>
                )}
              </motion.span>
            )
          })}
        </span>
      ))}
    </h1>
  )
}
