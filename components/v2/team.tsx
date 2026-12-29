"use client"

import * as React from "react"
import Image from "next/image"
import { CLIENT_QUOTES, TEAM_QUOTES } from "@/components/trip/content"
import { EMAIL, TEAM, THREADS, type PageId } from "@/components/v2/content"
import { Icon } from "@/components/v2/icons"

const Arrow = ({ color }: { color: string }) => (
  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" className="block">
    <path d="M2 1.5 16 7l-6 2.4L7.4 15.6Z" fill={color} stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
  </svg>
)

interface Peer {
  who: number
  x: number
  y: number
  says?: string
  /** What it has selected. */
  box?: { x: number; y: number; w: number; h: number }
}

/** Two of the team at a time, wandering over the page. `boxes` gives the things they can look at. */
export function Team({ boxes, onHere }: { boxes: () => { x: number; y: number; w: number; h: number }[]; onHere: (who: number[]) => void }) {
  const [peers, setPeers] = React.useState<Peer[]>([])
  React.useEffect(() => {
    let turn = 0
    const some = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)]
    const timer = window.setInterval(() => {
      if (document.hidden) return
      const spots = boxes()
      if (!spots.length) return
      turn += 1
      // Every now and then somebody leaves and the next one comes in.
      const crew = [Math.floor(turn / 9) % TEAM.length, (Math.floor(turn / 9) + 1) % TEAM.length]
      const mover = crew[turn % 2]
      const spot = some(spots)
      const next: Peer = { who: mover, x: spot.x + spot.w * (0.3 + Math.random() * 0.6), y: spot.y + spot.h * (0.4 + Math.random() * 0.6) }
      if (turn % 5 === 2) next.says = some(TEAM[mover].says)
      else if (turn % 3 === 0) next.box = spot
      setPeers((now) => [...now.filter(({ who }) => who !== mover && crew.includes(who)), next].sort((a, b) => a.who - b.who))
      onHere(crew)
    }, 2600)
    return () => window.clearInterval(timer)
  }, [boxes, onHere])
  return (
    <div aria-hidden="true" className="pointer-events-none absolute top-0 left-0 z-20 hidden lg:block">
      {peers.map(({ who, x, y, says, box }) => {
        const { job, color } = TEAM[who]
        return (
          <React.Fragment key={who}>
            {box && <div style={{ left: box.x, top: box.y, width: box.w, height: box.h, borderColor: color, borderWidth: "calc(1.5px / var(--k, 1))" }} className="v2-pop absolute" />}
            <div style={{ translate: `${x}px ${y}px` }} className="v2-peer absolute top-0 left-0">
              <div className="v2-upright">
                <Arrow color={color} />
                <span style={{ backgroundColor: color }} className={`ml-3.5 block w-max text-[12px] font-semibold text-white ${says ? "rounded-xl rounded-tl-sm px-3 py-2" : "rounded-full px-2 py-0.5"}`}>
                  {says && <span className="block text-[10.5px] opacity-80">{job}</span>}
                  {says ? <span className="text-[14px] font-medium">{says}</span> : job}
                </span>
              </div>
            </div>
          </React.Fragment>
        )
      })}
    </div>
  )
}

/** What the visitor types next to the pointer. */
export function CursorChat({ start, onClose }: { start: { x: number; y: number }; onClose: () => void }) {
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  React.useEffect(() => {
    const move = (event: PointerEvent) => {
      if (rootRef.current) rootRef.current.style.translate = `${event.clientX + 12}px ${event.clientY + 14}px`
    }
    window.addEventListener("pointermove", move)
    return () => window.removeEventListener("pointermove", move)
  }, [])
  return (
    <div ref={rootRef} style={{ translate: `${start.x + 12}px ${start.y + 14}px` }} className="pointer-events-none fixed top-0 left-0 z-40 rounded-xl rounded-tl-sm bg-[#0038ff] px-3 py-2 text-white">
      <input
        autoFocus
        maxLength={80}
        aria-label="Say something next to your pointer"
        placeholder="Say something"
        onBlur={onClose}
        onKeyDown={(event) => {
          event.stopPropagation()
          if (event.key === "Escape" || event.key === "Enter") onClose()
        }}
        className="field-sizing-content max-w-72 min-w-28 bg-transparent text-[14px] font-medium outline-none! placeholder:text-white/70"
      />
    </div>
  )
}

export interface Note {
  page: PageId
  x: number
  y: number
  text: string
}

interface PinProps {
  x: number
  y: number
  letter: string
  color: string
  label: string
  open: boolean
  onOpen: (open: boolean) => void
  children: React.ReactNode
}

function Pin({ x, y, letter, color, label, open, onOpen, children }: PinProps) {
  return (
    <div data-ui style={{ left: x, top: y }} className={`absolute hidden lg:block ${open ? "z-30" : "z-10"}`}>
      <div className="v2-upright relative size-8">
        <button type="button" aria-label={label} aria-expanded={open} onClick={() => onOpen(!open)} className="grid size-8 shrink-0 place-items-center rounded-full rounded-tl-none bg-(--panel) shadow-[0_3px_12px_-2px_rgb(0_0_0/0.3)] transition-transform hover:scale-110">
          <span style={{ backgroundColor: color }} className="grid size-6 place-items-center rounded-full text-[12px] font-semibold text-white">
            {letter}
          </span>
        </button>
        {/* Towards the middle of the page, clear of the panels. */}
        {open && <div className={`v2-pop v2-scroll absolute top-0 max-h-[60vh] w-84 overflow-y-auto ${x > 540 ? "right-full mr-2" : "left-full ml-2"} rounded-xl bg-(--panel) p-4 text-[14px] leading-relaxed text-(--ink) shadow-[0_12px_36px_-10px_rgb(0_0_0/0.4)] select-text`}>{children}</div>}
      </div>
    </div>
  )
}

const Said = ({ letter, color, name, children }: { letter?: string; color?: string; name: string; children: React.ReactNode }) => (
  <div className="flex gap-2.5 not-first:mt-3 not-first:border-t not-first:border-(--line) not-first:pt-3">
    <span style={{ backgroundColor: color ?? "#dfe6ff" }} className="relative grid size-7 shrink-0 place-items-center overflow-hidden rounded-full text-[12px] font-semibold text-white">
      {letter ?? <Image src="/images/sameer-portrait.png" alt="" fill sizes="28px" className="origin-[50%_8%] scale-[1.35] object-cover object-top" />}
    </span>
    <div className="min-w-0">
      <p className="font-semibold">{name}</p>
      {children}
    </div>
  </div>
)

/** Where the real reviews hang in the file. */
const REVIEWS: { page: PageId; x: number; y: number; at: number }[] = [
  { page: "home", x: 880, y: 236, at: 0 },
  { page: "home", x: 862, y: 420, at: 3 },
  { page: "projects", x: 1012, y: 470, at: 2 },
  { page: "about", x: 1010, y: 150, at: 1 },
]
const REAL = [...TEAM_QUOTES, ...CLIENT_QUOTES]
const INKS = ["#5b6b84", "#a0522d", "#6b4bb8", "#0b7a75"]

interface PinsProps {
  page: PageId
  notes: Note[]
  draft: { x: number; y: number } | null
  onPost: (text: string) => void
  onCancel: () => void
  onDelete: (note: Note) => void
}

/** The comments in the file: jokes of the team, real reviews, and what the visitor leaves behind. */
export function Pins({ page, notes, draft, onPost, onCancel, onDelete }: PinsProps) {
  const [open, setOpen] = React.useState<string | null>(null)
  const [text, setText] = React.useState("")
  const pin = (key: string) => ({ open: open === key && !draft, onOpen: (yes: boolean) => setOpen(yes ? key : null) })
  const post = () => {
    if (!text.trim()) return
    onPost(text.trim())
    setText("")
  }
  React.useEffect(() => {
    if (!open) return
    const shut = (event: Event) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !(event.target as Element).closest?.("[data-ui]")) setOpen(null)
    }
    window.addEventListener("keydown", shut)
    window.addEventListener("pointerdown", shut, true)
    return () => {
      window.removeEventListener("keydown", shut)
      window.removeEventListener("pointerdown", shut, true)
    }
  }, [open])
  return (
    <>
      {THREADS.map((thread, i) => {
        if (thread.page !== page) return null
        const color = TEAM.find(({ job }) => job === thread.job)!.color
        return (
          <Pin key={`t${i}`} {...pin(`t${i}`)} x={thread.x} y={thread.y} letter={thread.job[0]} color={color} label={`Comment by ${thread.job}`}>
            <Said letter={thread.job[0]} color={color} name={thread.job}>
              {thread.asks}
            </Said>
            <Said name="Sameer">{thread.answer}</Said>
          </Pin>
        )
      })}
      {REVIEWS.map((review, i) => {
        if (review.page !== page) return null
        const { words, by, role, source, href } = REAL[review.at]
        return (
          <Pin key={`r${i}`} {...pin(`r${i}`)} x={review.x} y={review.y} letter={by[0]} color={INKS[i]} label={`Review by ${by}`}>
            <Said letter={by[0]} color={INKS[i]} name={by}>
              <p className="text-[13px] text-(--mute)">{role}</p>
              <p className="mt-2">{words}</p>
              <p className="mt-2 text-[13px] text-(--mute)">
                Review on{" "}
                {href ? (
                  <a href={href} target="_blank" rel="noreferrer" className="underline underline-offset-3">
                    {source}
                  </a>
                ) : (
                  source
                )}
              </p>
            </Said>
          </Pin>
        )
      })}
      {notes.map((note, i) =>
        note.page !== page ? null : (
          <Pin key={`n${i}`} {...pin(`n${i}`)} x={note.x} y={note.y} letter="Y" color="#0038ff" label="Your comment">
            <Said letter="Y" color="#0038ff" name="You">
              <p className="break-words whitespace-pre-wrap">{note.text}</p>
              <p className="mt-2 text-[13px] text-(--mute)">Only you see this, until you send it.</p>
              <p className="mt-1 flex gap-4 text-[13px] font-semibold">
                <a href={`mailto:${EMAIL}?subject=${encodeURIComponent("A comment on your portfolio")}&body=${encodeURIComponent(note.text)}`} className="text-(--pick) hover:underline">
                  Email it to Sameer
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(null)
                    onDelete(note)
                  }}
                  className="hover:underline"
                >
                  Delete
                </button>
              </p>
            </Said>
          </Pin>
        )
      )}
      {draft && (
        <div data-ui style={{ left: draft.x, top: draft.y }} className="absolute z-30 hidden lg:block">
          <div className="v2-upright flex items-start gap-2">
            <span className="grid size-8 shrink-0 place-items-center rounded-full rounded-tl-none bg-[#0038ff] text-white">
              <Icon name="plus" size={16} />
            </span>
            <form
              onSubmit={(event) => {
                event.preventDefault()
                post()
              }}
              className="v2-pop w-68 rounded-xl bg-(--panel) p-2 shadow-[0_12px_36px_-10px_rgb(0_0_0/0.4)]"
            >
              <textarea
                autoFocus
                rows={2}
                maxLength={400}
                aria-label="Your comment"
                placeholder="Add a comment…"
                value={text}
                onChange={(event) => setText(event.target.value)}
                onKeyDown={(event) => {
                  event.stopPropagation()
                  if (event.key === "Escape") onCancel()
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault()
                    post()
                  }
                }}
                className="block w-full resize-none rounded-md bg-transparent p-2 text-[14px] text-(--ink)"
              />
              <button type="submit" aria-label="Post" disabled={!text.trim()} className="mt-1 ml-auto grid size-8 place-items-center rounded-full bg-[#0038ff] text-white disabled:opacity-40">
                <Icon name="up" size={16} />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
