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

/** One small circle for every shop on the road: its number, then a tick once it was reached. */
export function CheckpointRow({ points, done }: { points: Checkpoint[]; done: string[] }) {
  return (
    <ol aria-label={`Checkpoints, ${done.length} of ${points.length} reached`} className="flex items-center gap-1">
      {points.map(({ id, name }, i) => {
        const reached = done.includes(id)
        return (
          <li
            key={id}
            title={`Checkpoint ${i + 1}: ${name}`}
            className={`grid size-[22px] place-items-center rounded-full text-[12px] font-bold tabular-nums transition-colors duration-300 ${reached ? "bg-[#137a45] text-white" : "bg-black/[0.07] text-[#3c4350]"}`}
          >
            <span className="sr-only">{`${name}${reached ? ", reached" : ""}`}</span>
            {reached ? <Tick className="size-3.5" /> : <span aria-hidden="true">{i + 1}</span>}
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
