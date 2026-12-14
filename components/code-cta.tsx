"use client"

import * as React from "react"
import { AnimatePresence, animate, motion, type Transition } from "motion/react"
import { GLOW_EVENT } from "@/components/edge-glow"
import { useReducedMotion } from "@/lib/use-reduced-motion"

interface CodeCtaProps {
  href: string
  label: string
  /** Six letters. They type themselves, so nobody has to know them. */
  code?: string
}

type View = "idle" | "boxes" | "verifying" | "done" | "link"

const LENGTH = 6
const BOX = 40
const GAP = 5
const BOXES_WIDTH = LENGTH * BOX + (LENGTH - 1) * GAP
const MORPH: Transition = { type: "spring", stiffness: 420, damping: 30 }
const POP: Transition = { type: "spring", stiffness: 620, damping: 30 }
const SWAP: Transition = { duration: 0.16, ease: "easeOut" }

const FILL: Record<View, string> = {
  idle: "#0038ff",
  boxes: "#ffffff",
  verifying: "#edede9",
  done: "#129d55",
  link: "#0038ff",
}
const INK: Record<View, string> = {
  idle: "#ffffff",
  boxes: "#111216",
  verifying: "#111216",
  done: "#ffffff",
  link: "#ffffff",
}
const CONFETTI = ["#129d55", "#57c08c", "#a5dcc0", "#0b7a4b", "#b9d64a"]

/** Rounder on the outer ends, so the row of boxes still reads as the pill. */
const corners = (i: number) =>
  i === 0 ? "22px 12px 12px 22px" : i === LENGTH - 1 ? "12px 22px 22px 12px" : "12px"

/** A burst from the edge of the pill. Cleans up after itself. */
function burst(layer: HTMLElement) {
  const { width, height } = layer.getBoundingClientRect()
  for (let i = 0; i < 44; i += 1) {
    const turn = (i / 44) * Math.PI * 2 + Math.random() * 0.3
    const bit = document.createElement("span")
    const size = 3 + Math.random() * 4
    Object.assign(bit.style, {
      position: "absolute",
      left: `${width / 2 + (Math.cos(turn) * width) / 2}px`,
      top: `${height / 2 + (Math.sin(turn) * height) / 2}px`,
      width: `${size}px`,
      height: `${i % 3 ? size : size / 2.4}px`,
      borderRadius: i % 3 ? "50%" : "1px",
      background: CONFETTI[i % CONFETTI.length],
    })
    layer.append(bit)
    const far = 26 + Math.random() * 46
    const x = Math.cos(turn) * far * 1.2
    const y = Math.sin(turn) * far
    bit
      .animate(
        [
          { transform: "translate(-50%, -50%) scale(0.4)", opacity: 1, easing: "cubic-bezier(0.1, 0.8, 0.3, 1)" },
          { transform: `translate(${x}px, ${y}px) rotate(${Math.random() * 200}deg)`, opacity: 1, offset: 0.45 },
          { transform: `translate(${x * 1.15}px, ${y + 26}px) rotate(${Math.random() * 400}deg)`, opacity: 0 },
        ],
        { duration: 800 + Math.random() * 400, fill: "both" }
      )
      .finished.then(
        () => bit.remove(),
        () => bit.remove()
      )
  }
}

export function CodeCta({ href, label, code = "SAMEER" }: CodeCtaProps) {
  const reducedMotion = Boolean(useReducedMotion())
  const [view, setView] = React.useState<View>("idle")
  const [value, setValue] = React.useState("")
  const [wrong, setWrong] = React.useState(false)

  const shellRef = React.useRef<HTMLDivElement | null>(null)
  const contentRef = React.useRef<HTMLElement | null>(null)
  const confettiRef = React.useRef<HTMLSpanElement | null>(null)
  const inputRef = React.useRef<HTMLInputElement | null>(null)
  const timers = React.useRef<number[]>([])
  const typingItself = React.useRef(false)
  const moved = React.useRef(false)

  const clearTimers = React.useCallback(() => {
    timers.current.forEach((timer) => window.clearTimeout(timer))
    timers.current = []
  }, [])
  const later = (ms: number, run: () => void) => {
    timers.current.push(window.setTimeout(run, ms))
  }
  React.useEffect(() => clearTimers, [clearTimers])

  // The pill is always as wide as what is in it. It starts from wherever it is now.
  React.useLayoutEffect(() => {
    const shell = shellRef.current
    const content = contentRef.current
    if (!shell || !content || !moved.current) return
    const from = shell.offsetWidth
    const to = (view === "boxes" ? BOXES_WIDTH : content.offsetWidth) + 10
    const motionTo = animate(from, to, {
      ...MORPH,
      onUpdate: (width) => {
        shell.style.width = `${width}px`
      },
      onComplete: () => {
        if (view === "idle") shell.style.width = ""
      },
    })
    return () => motionTo.stop()
  }, [view])

  const reset = () => {
    clearTimers()
    typingItself.current = false
    setWrong(false)
    setValue("")
    setView("idle")
  }

  const submit = (entered: string) => {
    clearTimers()
    typingItself.current = false
    later(240, () => setView("verifying"))
    later(1000, () => {
      if (entered === code) {
        setView("done")
        window.dispatchEvent(new Event(GLOW_EVENT))
        later(90, () => confettiRef.current && burst(confettiRef.current))
        later(620, () => {
          const opened = window.open(href, "_blank")
          if (opened) {
            opened.opener = null
            later(1100, reset)
          } else {
            // The browser blocked the new tab: hand over a link to press instead.
            setView("link")
          }
        })
        return
      }
      setView("boxes")
      setWrong(true)
      later(560, () => setValue(""))
      later(980, () => setWrong(false))
      later(1250, typeItself)
    })
  }

  function typeItself() {
    typingItself.current = true
    Array.from(code).forEach((_, i) => {
      later(i * 125, () => {
        setValue(code.slice(0, i + 1))
        if (i === LENGTH - 1) submit(code)
      })
    })
  }

  const start = () => {
    moved.current = true
    clearTimers()
    setValue("")
    setWrong(false)
    setView("boxes")
    later(460, typeItself)
    // Phones would open their keyboard for something that types itself.
    if (window.matchMedia("(pointer: fine)").matches) {
      requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }))
    }
  }

  const enter = (next: string) => {
    if (wrong) return
    const typed = next.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, LENGTH)
    clearTimers()
    typingItself.current = false
    setValue(typed)
    if (typed.length === LENGTH) submit(typed)
    // Left half finished: it carries on by itself.
    else later(4000, typeItself)
  }

  const swap = {
    initial: { opacity: 0, filter: "blur(6px)", scale: 0.92 },
    animate: { opacity: 1, filter: "blur(0px)", scale: 1 },
    exit: { opacity: 0, filter: "blur(6px)", scale: 0.92 },
    transition: SWAP,
  }
  const pill = "flex h-full w-max items-center gap-2.5 px-6 whitespace-nowrap sm:px-7"
  const active = Math.min(value.length, LENGTH - 1)

  return (
    <div
      ref={shellRef}
      data-spider="off"
      className="relative h-[54px] w-max max-w-full rounded-full bg-white p-[5px] shadow-[0_0_0_1px_rgb(17_18_22/0.07),0_10px_24px_-8px_rgb(17_18_22/0.28)]"
      onKeyDown={(event) => {
        if (event.key === "Escape" && view !== "idle") reset()
      }}
    >
      <span ref={confettiRef} aria-hidden="true" className="pointer-events-none absolute inset-0" />
      <motion.div
        initial={false}
        animate={{ backgroundColor: FILL[view], color: INK[view], x: wrong ? [0, -9, 8, -6, 4, 0] : 0 }}
        transition={{ duration: 0.2, x: { duration: 0.38 } }}
        className="relative h-full rounded-full text-[15px] font-semibold sm:text-[16px]"
      >
        <AnimatePresence initial={false}>
          {view === "idle" && (
            <motion.a
              key="idle"
              ref={(node) => {
                if (node) contentRef.current = node
              }}
              {...swap}
              href={href}
              target="_blank"
              rel="noreferrer"
              className={`group relative rounded-full transition-colors duration-150 hover:bg-[#002fd6] focus-visible:outline-2 focus-visible:outline-offset-[7px] focus-visible:outline-[#0038FF] ${pill}`}
              onClick={(event) => {
                // A plain link with reduced motion, or when opening in a new tab or window.
                if (reducedMotion || event.ctrlKey || event.metaKey || event.shiftKey) return
                event.preventDefault()
                start()
              }}
            >
              <svg viewBox="0 0 20 20" aria-hidden="true" className="size-[1.1em] fill-none stroke-current stroke-[1.8]" strokeLinecap="round" strokeLinejoin="round">
                <rect x="4" y="9" width="12" height="8" rx="2.2" />
                <path d="M6.800 9V6.200a3.200 3.200 0 0 1 6.400 0V9" />
              </svg>
              {label}
            </motion.a>
          )}

          {view === "boxes" && (
            <motion.div
              key="boxes"
              ref={(node) => {
                if (node) contentRef.current = node
              }}
              {...swap}
              className="absolute inset-0 flex justify-between"
            >
              {Array.from({ length: LENGTH }, (_, i) => (
                <span
                  key={i}
                  aria-hidden="true"
                  className={`relative flex h-full flex-1 items-center justify-center text-[17px] transition-colors duration-200 ${
                    wrong ? "bg-[#fde4e0] text-[#e5483b]" : "bg-[#edede9] text-[#111216]"
                  }`}
                  style={{ borderRadius: corners(i), marginLeft: i ? GAP : 0 }}
                >
                  <AnimatePresence>
                    {value[i] && (
                      <motion.span
                        key={value[i]}
                        initial={{ opacity: 0, y: 14, scale: 0.6, filter: "blur(3px)" }}
                        animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                        exit={{
                          opacity: 0,
                          y: 14,
                          filter: "blur(3px)",
                          transition: { duration: 0.14, delay: wrong ? (LENGTH - 1 - i) * 0.045 : 0 },
                        }}
                        transition={POP}
                        className="absolute"
                      >
                        {value[i]}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
              ))}
              {!wrong && value.length < LENGTH && (
                <motion.span
                  aria-hidden="true"
                  initial={false}
                  animate={{
                    left: `calc((100% + ${GAP}px) / ${LENGTH} * ${active})`,
                    borderRadius: corners(active),
                  }}
                  transition={POP}
                  className="absolute inset-y-0 flex items-center justify-center border-2 border-[#111216]"
                  style={{ width: `calc((100% - ${GAP * (LENGTH - 1)}px) / ${LENGTH})` }}
                >
                  <span className="code-caret h-4 w-[1.5px] bg-[#111216]" />
                </motion.span>
              )}
              <input
                ref={inputRef}
                value={value}
                onChange={(event) => enter(event.target.value)}
                onKeyDown={(event) => {
                  // The visitor takes over from the start.
                  if (typingItself.current && event.key.length === 1 && !event.ctrlKey && !event.metaKey) {
                    clearTimers()
                    typingItself.current = false
                    event.preventDefault()
                    enter(event.key)
                  }
                }}
                aria-label="Code, filled in for you"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                maxLength={LENGTH}
                className="absolute inset-0 w-full cursor-text rounded-full text-transparent caret-transparent opacity-0"
              />
            </motion.div>
          )}

          {view === "verifying" && (
            <motion.span
              key="verifying"
              ref={(node) => {
                if (node) contentRef.current = node
              }}
              {...swap}
              className={`absolute top-0 left-0 ${pill}`}
            >
              <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-black/15 border-t-[#111216]" />
              Verifying
            </motion.span>
          )}

          {view === "done" && (
            <motion.span
              key="done"
              ref={(node) => {
                if (node) contentRef.current = node
              }}
              {...swap}
              className={`absolute top-0 left-0 ${pill}`}
            >
              <svg viewBox="0 0 20 20" aria-hidden="true" className="size-[1.1em] fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m4 10.500 4 4 8-9" />
              </svg>
              Verified
            </motion.span>
          )}

          {view === "link" && (
            <motion.a
              key="link"
              ref={(node) => {
                if (node) contentRef.current = node
              }}
              {...swap}
              href={href}
              target="_blank"
              rel="noreferrer"
              onClick={() => later(400, reset)}
              className={`absolute top-0 left-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-[7px] focus-visible:outline-[#0038FF] ${pill}`}
            >
              Open portfolio ↗
            </motion.a>
          )}
        </AnimatePresence>
      </motion.div>
      <span role="status" className="sr-only">
        {view === "done" ? "Opening the detailed portfolio in a new tab" : ""}
      </span>
    </div>
  )
}
