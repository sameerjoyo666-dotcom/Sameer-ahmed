"use client"

import * as React from "react"
import { useInView, useReducedMotion } from "motion/react"

interface BioLine {
  lead: string
  color: string
  /** At least three, so the word leaving is never also the next one waiting. */
  options: string[]
}

const LINES: BioLine[] = [
  {
    lead: "I'm",
    color: "#c99b7e",
    options: ["Sameer Ahmed", "a UI/UX Designer", "a Brand Designer", "a Graphic Designer"],
  },
  {
    lead: "I design",
    color: "#f2553d",
    options: ["SaaS platforms", "Mobile apps", "Brand identities", "Packaging", "US campaigns", "2D games"],
  },
  {
    lead: "I worked for",
    color: "#7c8dba",
    options: ["Silk Crafts", "Chalo", "Backtech", "DES Pakistan"],
  },
  {
    lead: "And with",
    color: "#e5b45b",
    options: ["The Paleta Bar", "Prepaid Recon", "Great View", "Purelane", "MedPlus", "My Gulf"],
  },
  {
    lead: "I made",
    color: "#f78fb3",
    options: ["200+ SaaS screens", "60+ app screens", "10+ brand systems", "a playable 2D game", "5+ event campaigns"],
  },
]

/** One line changes per beat, in this order, so each word stays long enough to read. */
const BEAT_MS = 1000
const ORDER = [0, 3, 1, 4, 2]

interface SwapLineProps extends BioLine {
  /** How many times this line has changed. */
  turns: number
  /** Read changes out: only for ones the visitor asked for. */
  announce: boolean
  onSwap: () => void
}

function SwapLine({ lead, color, options, turns, announce, onSwap }: SwapLineProps) {
  const reducedMotion = Boolean(useReducedMotion())
  const wordRef = React.useRef<HTMLSpanElement | null>(null)
  const pillRef = React.useRef<HTMLSpanElement | null>(null)
  const current = turns % options.length
  const next = (current + 1) % options.length

  // The line is as wide as its word. Stored in em, so it follows the responsive text size.
  React.useEffect(() => {
    const word = wordRef.current
    if (!word) return
    let alive = true
    const fit = () => {
      const option = word.children[current] as HTMLElement
      word.style.width = `${option.offsetWidth / parseFloat(getComputedStyle(word).fontSize)}em`
    }
    fit()
    void document.fonts.ready.then(() => alive && fit())
    return () => {
      alive = false
    }
  }, [current])

  React.useEffect(() => {
    const pill = pillRef.current
    if (!pill || turns === 0 || reducedMotion) return
    // Squeeze from wherever the last squeeze got to, so quick clicks never jump.
    const from = getComputedStyle(pill).transform
    pill.getAnimations().forEach((a) => a instanceof CSSTransition || a.cancel())
    pill.animate(
      [
        { transform: from === "none" ? "scale(1)" : from, easing: "ease-out" },
        { transform: "scale(0.76)", offset: 0.25 },
        { transform: "scale(0.78)", offset: 0.6, easing: "ease-out" },
        { transform: "scale(1.05)", offset: 0.85 },
        { transform: "scale(1)" },
      ],
      { duration: 440 }
    )
  }, [turns, reducedMotion])

  return (
    <li className="bio-line" style={{ "--bio-color": color } as React.CSSProperties}>
      <span>{lead}</span>
      <button
        type="button"
        className="bio-toggle"
        aria-pressed={current !== 0}
        aria-label={`Change “${lead} ${options[current]}”`}
        onClick={onSwap}
      >
        <span ref={pillRef} className="bio-pill">
          <svg viewBox="0 0 78 42" aria-hidden="true" className="bio-pill-shape">
            <path d="M21 0C28 0 32 2 39 2S50 0 57 0a21 21 0 0 1 0 42c-7 0-11-2-18-2s-11 2-18 2a21 21 0 0 1 0-42Z" />
          </svg>
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="bio-arrows"
            style={{ transform: `rotate(${turns * 360}deg)` }}
          >
            <path d="M5.200 13.500a7 7 0 0 0 12 3.400M18.800 10.500a7 7 0 0 0-12-3.400" />
            <path className="bio-arrow-heads" d="m1.800 14.200 3.200-4.700 3.800 4.200ZM22.200 9.800 19 14.500l-3.800-4.200Z" />
          </svg>
        </span>
      </button>
      {/* All options are stacked; CSS transitions move each letter, so every swap can be interrupted. */}
      <span ref={wordRef} aria-hidden="true" className="bio-word">
        {options.map((option, i) => (
          <span
            key={option}
            className="bio-option"
            data-state={i === current ? "in" : i === next ? "below" : "above"}
          >
            {Array.from(option).map((char, j) => (
              <span key={j} className="bio-letter" style={{ "--i": j } as React.CSSProperties}>
                {char}
              </span>
            ))}
          </span>
        ))}
      </span>
      <span aria-live={announce ? "polite" : "off"} className="sr-only">
        {options[current]}
      </span>
    </li>
  )
}

export function WorkBio() {
  const reducedMotion = Boolean(useReducedMotion())
  const cardRef = React.useRef<HTMLDivElement | null>(null)
  const inView = useInView(cardRef, { amount: 0.3 })
  const [turns, setTurns] = React.useState(() => LINES.map(() => 0))
  const [hovered, setHovered] = React.useState(false)
  const [focused, setFocused] = React.useState(false)
  const beat = React.useRef(0)

  const swap = (line: number) =>
    setTurns((prev) => prev.map((n, i) => (i === line ? n + 1 : n)))

  // Runs only while it is on screen and nobody is pointing at it or tabbing through it.
  const held = hovered || focused
  const playing = inView && !held && !reducedMotion
  React.useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => {
      if (document.hidden) return
      swap(ORDER[beat.current % ORDER.length])
      beat.current += 1
    }, BEAT_MS)
    return () => window.clearInterval(timer)
  }, [playing])

  return (
    <div
      ref={cardRef}
      className="bio-card"
      onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={(event) => setFocused(event.target.matches(":focus-visible"))}
      onBlur={() => setFocused(false)}
    >
      <ul className="bio-lines">
        {LINES.map((line, i) => (
          <SwapLine
            key={line.lead}
            {...line}
            turns={turns[i]}
            announce={held}
            onSwap={() => swap(i)}
          />
        ))}
      </ul>
    </div>
  )
}
