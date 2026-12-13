"use client"

import * as React from "react"
import { motion, useReducedMotion, type Transition } from "motion/react"

const EMAIL = "sameerahmednasrullah@gmail.com"

const INK = "#17181c"
const ORANGE = "#ff6a00"
const FADED = "#cbcdd2"

interface ContactTarget {
  id: string
  label: string
  /** Accessible name for the icon. */
  action: string
  /** Part of EMAIL to highlight. */
  part: string
  href?: string
  external?: boolean
  icon: React.ReactNode
}

const TARGETS: ContactTarget[] = [
  {
    id: "name",
    label: "Name",
    action: "Go to profile",
    part: "sameerahmed",
    href: "#top",
    icon: (
      <>
        <circle cx="12" cy="7.5" r="3.75" />
        <path d="M5 20.500c.6-4.200 3.300-6.500 7-6.500s6.400 2.300 7 6.500" />
      </>
    ),
  },
  {
    id: "gmail",
    label: "Gmail",
    action: "Write to me in Gmail",
    part: "gmail.com",
    href: `https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}`,
    external: true,
    icon: (
      <>
        <circle cx="12" cy="12" r="8.75" />
        <path d="M3.250 12h17.500M12 3.250c2.500 2.600 3.600 5.500 3.600 8.750s-1.100 6.150-3.600 8.750c-2.500-2.600-3.600-5.500-3.600-8.750s1.100-6.150 3.600-8.750Z" />
      </>
    ),
  },
  {
    id: "email",
    label: "Email",
    action: "Copy email address",
    part: EMAIL,
    icon: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2.500" />
        <path d="m3.750 7.250 7 5.400a2 2 0 0 0 2.500 0l7-5.400" />
      </>
    ),
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    action: "Open LinkedIn profile",
    part: "sameerahmednasrullah",
    href: "https://www.linkedin.com/in/sameerahmednasurllah",
    external: true,
    icon: (
      <>
        <rect x="3.500" y="3.500" width="17" height="17" rx="4" />
        <path d="M8 11v5.500M8 7.750v.01M12 16.500V11M12 13.750c0-1.700 1-2.750 2.300-2.750s2.200.9 2.200 2.750v2.750" />
      </>
    ),
  },
]

// Timed from the reference: colour settles in ~110ms, the bracket just after it.
const COLOUR: Transition = { duration: 0.11, ease: "linear" }
const DROP: Transition = { type: "spring", stiffness: 620, damping: 38 }

export function ContactLine() {
  const reducedMotion = Boolean(useReducedMotion())
  const [hovered, setHovered] = React.useState<string | null>(null)
  const [focused, setFocused] = React.useState<string | null>(null)
  const [copied, setCopied] = React.useState(false)
  const copyTimer = React.useRef(0)

  React.useEffect(() => () => window.clearTimeout(copyTimer.current), [])

  const activeId = hovered ?? focused
  const active = TARGETS.find((target) => target.id === activeId)
  const from = active ? EMAIL.indexOf(active.part) : 0
  const until = active ? from + active.part.length : 0

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setCopied(true)
      window.clearTimeout(copyTimer.current)
      copyTimer.current = window.setTimeout(() => setCopied(false), 1600)
    } catch {
      // No clipboard access: open the visitor's mail app instead.
      window.location.href = `mailto:${EMAIL}`
    }
  }

  return (
    <div className="contact-line">
      <p className="contact-address">
        <a href={`mailto:${EMAIL}`} aria-label={EMAIL}>
          {Array.from(EMAIL).map((char, i) => (
            <motion.span
              key={i}
              data-spider
              aria-hidden="true"
              initial={false}
              animate={{ color: !active ? INK : i >= from && i < until ? ORANGE : FADED }}
              transition={COLOUR}
            >
              {char}
            </motion.span>
          ))}
        </a>

        {/* Invisible copies of the address put each bracket exactly under its part */}
        {TARGETS.map((target) => {
          const on = target.id === activeId
          const start = EMAIL.indexOf(target.part)
          return (
            <span key={target.id} aria-hidden="true" className="contact-ghost">
              <span className="invisible">{EMAIL.slice(0, start)}</span>
              <span className="relative">
                <span className="invisible">{target.part}</span>
                <motion.span
                  className="contact-bracket"
                  initial={false}
                  animate={{ opacity: on ? 1 : 0, scaleY: on || reducedMotion ? 1 : 0.2 }}
                  transition={{ scaleY: DROP, opacity: COLOUR }}
                />
                <motion.span
                  className="contact-label"
                  initial={false}
                  animate={{ opacity: on ? 1 : 0, y: on || reducedMotion ? 0 : -12 }}
                  transition={{ y: DROP, opacity: COLOUR }}
                >
                  {target.id === "email" && copied ? "Copied" : target.label}
                </motion.span>
              </span>
            </span>
          )
        })}
      </p>

      <ul className="contact-icons">
        {TARGETS.map((target) => {
          const on = target.id === activeId
          const shared = {
            "aria-label": target.action,
            className: "contact-icon",
            onPointerEnter: () => setHovered(target.id),
            onPointerLeave: () => setHovered(null),
            onFocus: () => setFocused(target.id),
            onBlur: () => setFocused(null),
          }
          const icon = (
            <motion.svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              initial={false}
              animate={{ stroke: on ? "#3c3f46" : "#8d9199", y: on && !reducedMotion ? -1 : 0 }}
              transition={COLOUR}
            >
              {target.icon}
            </motion.svg>
          )
          return (
            <li key={target.id}>
              {target.href ? (
                <a
                  {...shared}
                  href={target.href}
                  {...(target.external ? { target: "_blank", rel: "noreferrer" } : {})}
                >
                  {icon}
                </a>
              ) : (
                <button {...shared} type="button" onClick={copyEmail}>
                  {icon}
                </button>
              )}
            </li>
          )
        })}
      </ul>
      <span role="status" className="sr-only">
        {copied ? "Email address copied" : ""}
      </span>
    </div>
  )
}
