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

const CARD = "pointer-events-auto overflow-hidden rounded-[22px] bg-white text-[#111216] shadow-[0_30px_60px_-24px_rgb(60_40_20/0.55)] md:rounded-[28px]"
const PLACE = "px-3 md:px-[max(40px,calc((100vw-1240px)/2))]"

/** What a shop has to tell, one card for each side of the building. Scrolling past the last one goes back to the road. */
export function ShopTour({ id, name, cards, open, onClose, onStep, onPoint, onPress, side, flat }: ShopTourProps) {
  const scrollRef = React.useRef<HTMLDivElement | null>(null)
  const [step, setStep] = React.useState(0)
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
      className={cn("fixed inset-0 z-30 duration-300 motion-reduce:transition-none", open ? "visible opacity-100 transition-opacity delay-500" : "pointer-events-none invisible opacity-0 transition-[opacity,visibility]")}
    >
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
                  "absolute inset-0 flex items-end pb-[max(12px,env(safe-area-inset-bottom))] transition-[opacity,translate,visibility] duration-300 ease-out md:items-center md:pb-0 motion-reduce:transition-none",
                  PLACE,
                  card.low ? "md:items-end md:justify-center md:pb-5" : side === "right" && "justify-end",
                  i === step ? "visible opacity-100 delay-150" : cn("invisible opacity-0", i < step ? "-translate-y-10" : "translate-y-10")
                )}
              >
                <div data-words className={cn(CARD, "flex max-h-[54svh] w-full flex-col md:max-h-[84svh]", card.low ? "md:w-[560px]" : "md:w-[min(42vw,500px)]")}>
                  <div className="flex items-center justify-between gap-4 px-5 pt-3 sm:px-7 sm:pt-4">
                    <p className="text-[14px] font-medium text-[#566377]">{name}</p>
                    <button type="button" onClick={onClose} className="-mr-2 min-h-11 rounded-full px-3 text-[14px] font-semibold hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-[#0038FF]">
                      Close
                    </button>
                  </div>
                  <div className="min-h-0 flex-auto overflow-y-auto px-5 pb-1 sm:px-7">
                    <h2 className="headline-serif text-[clamp(27px,7.6vw,34px)] text-balance md:text-[36px]">{card.title}</h2>
                    {card.note && <p className="mt-1.5 text-[14px] text-[#566377]">{card.note}</p>}
                    {card.body && <div className="mt-3 text-[15.5px] leading-relaxed text-[#3c4350]">{card.body}</div>}
                  </div>
                  <div className="flex items-center justify-between gap-3 px-5 pt-2 pb-4 sm:px-7 sm:pb-5">
                    <p className="text-[14px] text-[#566377] tabular-nums">
                      {i + 1} of {cards.length}
                    </p>
                    <div className="flex gap-2">
                      {i > 0 && (
                        <button type="button" onClick={() => goTo(i - 1)} className="min-h-11 rounded-full px-4 text-[14px] font-semibold hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-[#0038FF]">
                          Back
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => goTo(i + 1)}
                        className="min-h-11 rounded-full bg-[#111216] px-5 text-[14px] font-semibold text-white hover:bg-[#34363d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0038FF]"
                      >
                        {i === cards.length - 1 ? "Back to the road" : "Next"}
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
