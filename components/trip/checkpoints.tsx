import * as React from "react"

export interface Checkpoint<Id extends string = string> {
  id: Id
  name: string
}

const Tick = ({ className }: { className: string }) => (
  <svg aria-hidden="true" viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
    <path className="trip-tick" pathLength={1} d="M3.2 8.600l3.200 3.200 6.400-7.200" />
  </svg>
)

interface CheckpointListProps<Id extends string> {
  points: Checkpoint<Id>[]
  done: string[]
  /** Where the rickshaw is now, or where it is heading. */
  at: string
  shown: boolean
  onGo: (id: Id) => void
}

/** The menu: every shop on the road by name, with its number, then a tick once it was reached. Press one to ride there. */
export function CheckpointList<Id extends string>({ points, done, at, shown, onGo }: CheckpointListProps<Id>) {
  return (
    <nav
      aria-label="Checkpoints"
      inert={!shown}
      className={`pointer-events-none fixed bottom-[calc(max(14px,env(safe-area-inset-bottom))+116px)] left-3 z-20 rounded-[22px] bg-white p-1 shadow-[0_18px_40px_-16px_rgb(30_20_10/0.5)] transition-[opacity,visibility] duration-300 md:top-1/2 md:bottom-auto md:left-5 md:-translate-y-1/2 md:p-1.5 ${shown ? "visible opacity-100" : "invisible opacity-0"}`}
    >
      <ol aria-label={`${done.length} of ${points.length} reached`}>
        {points.map(({ id, name }, i) => {
          const reached = done.includes(id)
          const here = id === at
          return (
            <li key={id}>
              <button
                type="button"
                aria-label={`${name}, ride there${reached ? ", reached" : ""}`}
                aria-current={here ? "location" : undefined}
                onClick={() => onGo(id)}
                className={`group flex h-10 w-full origin-left items-center gap-2 rounded-full pr-3 pl-1.5 text-left text-[13px] font-semibold whitespace-nowrap text-[#111216] transition-[background-color,scale] duration-150 hover:bg-black/[0.07] focus-visible:outline-2 focus-visible:outline-[#0038FF] active:scale-95 motion-safe:hover:scale-[1.07] md:h-11 md:gap-2.5 md:pr-4 md:text-[14.5px] ${shown ? "pointer-events-auto" : ""} ${here ? "bg-black/[0.07]" : ""}`}
              >
                <span
                  className={`grid size-[23px] shrink-0 place-items-center rounded-full text-[12px] font-bold tabular-nums transition-[background-color] duration-200 md:size-[26px] ${reached ? "bg-[#137a45] text-white" : here ? "bg-[#fbc926] text-[#111216]" : "bg-black/[0.07] text-[#3c4350] group-hover:bg-[#fbc926] group-hover:text-[#111216]"}`}
                >
                  {reached ? <Tick className="size-3.5" /> : i + 1}
                </span>
                {name}
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/** Says where the rickshaw is heading, for as long as it is on its way. */
export function HeadingNote({ points, to }: { points: Checkpoint[]; to: string | null }) {
  const i = points.findIndex(({ id }) => id === to)
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 top-[calc(max(12px,env(safe-area-inset-top))+56px)] z-50 flex justify-center px-3 md:top-7">
      {i >= 0 && (
        <div
          key={to}
          className="trip-heading flex items-center gap-3.5 rounded-full bg-white py-2.5 pr-7 pl-3 text-[#111216] shadow-[0_24px_50px_-20px_rgb(30_20_10/0.55)]"
        >
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#fbc926] text-[17px] font-bold text-[#111216] tabular-nums">{i + 1}</span>
          <span>
            <span className="block text-[13.5px] leading-tight text-[#3c4350]">Heading to</span>
            <span className="block text-[18px] leading-snug font-semibold">{points[i].name}</span>
            <svg aria-hidden="true" viewBox="0 0 110 4" className="mt-1 h-1 w-[110px]" fill="none" stroke="#fbc926" strokeWidth="3" strokeLinecap="round" strokeDasharray="7 7">
              <path className="trip-road" d="M2 2H108" />
            </svg>
          </span>
        </div>
      )}
    </div>
  )
}

/** Comes up for a moment when a shop is reached for the first time. */
export function CheckpointNote({ points, done, fresh }: { points: Checkpoint[]; done: string[]; fresh: string | null }) {
  const i = points.findIndex(({ id }) => id === fresh)
  const left = points.length - done.length
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 top-[calc(max(12px,env(safe-area-inset-top))+56px)] z-50 flex justify-center px-3 md:top-7">
      {i >= 0 && (
        <div
          key={fresh}
          className="trip-check flex items-center gap-3.5 rounded-full bg-white/80 py-2.5 pr-7 pl-2.5 text-[#111216] shadow-[0_24px_50px_-20px_rgb(30_20_10/0.55),inset_0_0_0_1px_rgb(255_255_255/0.6)] backdrop-blur-xl backdrop-saturate-150"
        >
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#137a45] text-white">
            <Tick className="size-6" />
          </span>
          <span>
            <span className="block text-[17px] leading-tight font-semibold">Checkpoint {i + 1}</span>
            <span className="block text-[14px] text-[#3c4350]">{left ? `${points[i].name}. ${left} more to go.` : `${points[i].name}. That's all ${points.length}!`}</span>
          </span>
        </div>
      )}
    </div>
  )
}
