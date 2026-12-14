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

/** One small circle for every shop on the road: its number, then a tick once it was reached. Press one to ride there. */
export function CheckpointRow<Id extends string>({ points, done, onGo }: { points: Checkpoint<Id>[]; done: string[]; onGo: (id: Id) => void }) {
  return (
    <ol aria-label={`Checkpoints, ${done.length} of ${points.length} reached`} className="flex items-center">
      {points.map(({ id, name }, i) => {
        const reached = done.includes(id)
        return (
          <li key={id} className="relative">
            <button
              type="button"
              aria-label={`Ride to ${name}${reached ? ", reached" : ""}`}
              onClick={() => onGo(id)}
              className="group pointer-events-auto grid h-11 w-[29px] place-items-center outline-none"
            >
              <span
                className={`grid size-[23px] place-items-center rounded-full text-[12px] font-bold tabular-nums transition-[background-color,scale] duration-200 group-hover:scale-115 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-[#0038FF] group-active:scale-95 ${reached ? "bg-[#137a45] text-white" : "bg-black/[0.07] text-[#3c4350] group-hover:bg-[#fbc926] group-hover:text-[#111216]"}`}
              >
                {reached ? <Tick className="size-3.5" /> : i + 1}
              </span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-full left-1/2 mb-1.5 -translate-x-1/2 rounded-full bg-[#111216] px-3 py-1.5 text-[13px] font-semibold whitespace-nowrap text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
              >
                {name}
              </span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}

/** Comes up for a moment when a shop is reached for the first time. */
export function CheckpointNote({ points, done, fresh }: { points: Checkpoint[]; done: string[]; fresh: string | null }) {
  const i = points.findIndex(({ id }) => id === fresh)
  const left = points.length - done.length
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 top-[max(16px,env(safe-area-inset-top))] z-50 flex justify-center px-3 md:top-7">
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
