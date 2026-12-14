"use client"

import * as React from "react"

const cn = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(" ")

export interface TourCard {
  title: string
  /** A small line under the title, such as the years. */
  note?: string
  body?: React.ReactNode
  /** Along the bottom of the screen, to leave the view free. */
  low?: boolean
}

interface ShopTourProps {
  id: string
  name: string
  cards: TourCard[]
  open: boolean
  onClose: () => void
  /** How far it is scrolled: 0 at the first card, 1 at the second. */
  onStep: (step: number) => void
  /** The pointer, where it is not over the words. Says whether there is something to press. */
  onPoint: (x: number, y: number) => boolean
  onPress: (x: number, y: number) => void
  /** The side of the screen with the words. */
  side: "left" | "right"
  /** No 3D: the words simply follow each other down the page, on this plain colour. */
  flat?: string
}

const CARD = "overflow-hidden rounded-[22px] bg-white text-[#111216] md:rounded-[28px]"
const QUIET = "rounded-full text-[#111216] transition-[background-color,scale] duration-200 hover:bg-black/[0.07] active:scale-95 focus-visible:outline-2 focus-visible:outline-[#0038FF]"
const PLACE = "px-3 md:px-[max(40px,calc((100vw-1240px)/2))]"

/** What a shop has to tell, one card for each side of the building. Scrolling past the last one goes back to the road. */
export function ShopTour({ id, name, cards, open, onClose, onStep, onPoint, onPress, side, flat }: ShopTourProps) {
  const scrollRef = React.useRef<HTMLDivElement | null>(null)
  const [step, setStep] = React.useState(0)
  /** The camera has arrived, so the next cards need not wait for it. */
  const [arrived, setArrived] = React.useState(false)
  React.useEffect(() => {
    if (!open) return
    const timer = window.setTimeout(() => setArrived(true), 900)
    return () => {
      window.clearTimeout(timer)
      setArrived(false)
    }
  }, [open])
  React.useEffect(() => {
    const box = scrollRef.current
    if (!open || !box) return
    box.scrollTo({ top: 0, behavior: "instant" })
    box.focus({ preventScroll: true })
  }, [open])

  const onScroll = () => {
    const box = scrollRef.current
    if (!open || !box) return
    const at = box.scrollTop / box.clientHeight
    if (at > cards.length - 0.5) return onClose()
    onStep(Math.min(at, cards.length - 1))
    setStep(Math.min(Math.round(at), cards.length - 1))
  }
  const goTo = (next: number) => {
    if (next >= cards.length) return onClose()
    const box = scrollRef.current
    if (!box) return
    box.scrollTo({ top: next * box.clientHeight })
    box.focus({ preventScroll: true })
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.target !== event.currentTarget || event.ctrlKey || event.metaKey || event.altKey) return
    const by = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, " ": 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[event.key]
    if (!by) return
    event.preventDefault()
    if (step + by >= 0) goTo(step + by)
  }
  const onWords = (event: React.MouseEvent) => event.target instanceof Element && !!event.target.closest("[data-words]")

  if (flat)
    return (
      <section id={id} aria-labelledby={`${id}-title`} style={{ backgroundColor: flat }} className={cn("flex py-14", PLACE, side === "right" && "justify-end")}>
        <div className={cn(CARD, "w-full px-5 py-6 sm:px-8 sm:py-8 md:w-[min(48vw,600px)]")}>
          <h2 id={`${id}-title`} className="headline-serif text-[clamp(32px,9vw,46px)]">
            {name}
          </h2>
          {cards.map((card) => (
            <div key={card.title} className="mt-7">
              <h3 className="text-[20px] font-semibold">{card.title}</h3>
              {card.note && <p className="text-[14px] text-[#566377]">{card.note}</p>}
              <div className="mt-2 text-[15.5px] leading-relaxed text-[#3c4350]">{card.body}</div>
            </div>
          ))}
        </div>
      </section>
    )

  return (
    <section
      id={id}
      inert={!open}
      aria-label={name}
      style={{ "--wait": arrived ? "0.1s" : "0.5s" } as React.CSSProperties}
      className={cn("fixed inset-0 z-30 transition-[visibility] duration-300", open ? "visible" : "pointer-events-none invisible")}
    >
      {/* The glass fades by itself: inside something faded it would have nothing to blur. */}
      <style>{`
        @property --trip-turn { syntax: "<angle>"; inherits: false; initial-value: 0deg }
        .trip-glass {
          position: relative; pointer-events: auto; color: #111216;
          border-radius: 30px; opacity: 0;
          background: linear-gradient(165deg, rgb(255 255 255 / 0.8), rgb(255 255 255 / 0.6));
          -webkit-backdrop-filter: blur(26px) saturate(1.7); backdrop-filter: blur(26px) saturate(1.7);
          box-shadow: 0 30px 70px -28px rgb(30 20 10 / 0.5), 0 2px 10px rgb(30 20 10 / 0.08), inset 0 1px 0 rgb(255 255 255 / 0.95), inset 0 0 0 1px rgb(255 255 255 / 0.45);
        }
        .trip-glass[data-on="true"] { opacity: 1 }
        .trip-glass::after {
          content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 2px; pointer-events: none; opacity: 0;
          background: conic-gradient(from var(--trip-turn), #ff8a5c, #f5b921, #59c2b1, #8f9bff, #ff7eb0, #ff8a5c);
          -webkit-mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
        }
        @media (prefers-reduced-motion: no-preference) {
          .trip-glass { transform: translateY(var(--from)) scale(0.965); transition: opacity 0.25s, transform 0.4s cubic-bezier(0.32, 0.72, 0, 1) }
          .trip-glass[data-on="true"] { transform: none; transition: opacity 0.45s var(--wait), transform 0.85s cubic-bezier(0.22, 1.2, 0.36, 1) var(--wait) }
          .trip-glass[data-on="true"]::after { animation: trip-glow 2.4s ease-out var(--wait) }
          .trip-line { opacity: 0; transform: translateY(12px); filter: blur(7px) }
          .trip-glass[data-on="true"] .trip-line { opacity: 1; transform: none; filter: none; transition: opacity 0.6s, transform 0.8s cubic-bezier(0.22, 1, 0.36, 1), filter 0.6s; transition-delay: calc(var(--wait) + 0.12s + var(--n) * 0.08s) }
          @keyframes trip-glow { 0% { opacity: 0; --trip-turn: 0deg } 22% { opacity: 1 } 60% { opacity: 0.85 } 100% { opacity: 0; --trip-turn: 300deg } }
        }
        @media (prefers-reduced-transparency: reduce) { .trip-glass { background: #fff } }
      `}</style>
      <div ref={scrollRef} tabIndex={-1}
        onScroll={onScroll}
        onKeyDown={onKeyDown}
        onPointerMove={(event) => {
          if (event.pointerType !== "mouse") return
          const found = onPoint(onWords(event) ? -1 : event.clientX, event.clientY)
          event.currentTarget.style.cursor = found ? "pointer" : ""
        }}
        onClick={(event) => !onWords(event) && onPress(event.clientX, event.clientY)}
        className="trip-tour h-full snap-y snap-mandatory overflow-y-auto overscroll-contain outline-none motion-safe:scroll-smooth">
        {/* The cards stay in place while the screens below scroll past. */}
        <div className="pointer-events-none sticky top-0 z-10 h-0">
          <div className="relative h-[var(--tour-height)]">
            {cards.map((card, i) => (
              <div
                key={card.title}
                inert={i !== step}
                className={cn(
                  "absolute inset-0 flex items-end pb-[max(12px,env(safe-area-inset-bottom))] transition-[visibility] duration-300 md:items-center md:pb-0",
                  PLACE,
                  card.low ? "md:items-end md:justify-center md:pb-5" : side === "right" && "justify-end",
                  i === step ? "visible" : "invisible"
                )}
              >
                <div data-words data-on={open && i === step} style={{ "--from": i < step ? "-28px" : "28px" } as React.CSSProperties} className={cn("trip-glass flex max-h-[54svh] w-full flex-col md:max-h-[84svh]", card.low ? "md:w-[520px]" : "md:w-[min(42vw,460px)]")}>
                  <div className="flex items-center justify-between gap-4 pt-3 pr-3 pl-6 sm:pt-4 sm:pr-4 sm:pl-7">
                    <p className="text-[14px] font-medium text-[#3c4350]">{name}</p>
                    <button type="button" aria-label="Close" onClick={onClose} className={cn(QUIET, "grid size-11 place-items-center")}>
                      <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                        <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
                      </svg>
                    </button>
                  </div>
                  <div className="min-h-0 flex-auto overflow-y-auto px-6 pb-1 sm:px-7">
                    <h2 className="trip-line text-[26px] leading-[1.15] font-semibold tracking-[-0.022em] text-balance md:text-[31px]" style={{ "--n": 0 } as React.CSSProperties}>
                      {card.title}
                    </h2>
                    {card.note && (
                      <p className="trip-line mt-2 text-[14.5px] text-[#3c4350]" style={{ "--n": 1 } as React.CSSProperties}>
                        {card.note}
                      </p>
                    )}
                    {card.body && (
                      <div className="trip-line mt-3.5 text-[15.5px] leading-relaxed text-[#2b303a]" style={{ "--n": 2 } as React.CSSProperties}>
                        {card.body}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-3 px-6 pt-4 pb-4 sm:px-7 sm:pb-5">
                    <p className="flex items-center gap-1.5">
                      <span className="sr-only">
                        {i + 1} of {cards.length}
                      </span>
                      {cards.map((other, k) => (
                        <span key={other.title} aria-hidden="true" className={cn("h-1.5 rounded-full transition-[width,background-color] duration-500", k === step ? "w-5 bg-[#111216]" : "w-1.5 bg-black/25")} />
                      ))}
                    </p>
                    <div className="flex gap-1.5">
                      {i > 0 && (
                        <button type="button" onClick={() => goTo(i - 1)} className={cn(QUIET, "min-h-11 px-4 text-[14.5px] font-semibold")}>
                          Back
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => goTo(i + 1)}
                        className="min-h-11 rounded-full bg-[#111216] px-5 text-[14.5px] font-semibold whitespace-nowrap text-white transition-[background-color,scale] duration-200 hover:bg-[#34363d] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0038FF]"
                      >
                        {i === cards.length - 1 ? "Done" : "Next"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        {/* One screen of scrolling for each card, and one to leave. */}
        {Array.from({ length: cards.length + 1 }, (_, i) => (
          <div key={i} aria-hidden="true" className="h-full snap-start snap-always" />
        ))}
      </div>
    </section>
  )
}
