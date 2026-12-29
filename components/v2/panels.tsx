"use client"

import * as React from "react"
import Image from "next/image"
import { LINKEDIN } from "@/components/trip/content"
import { CV, GRAPHIC_PORTFOLIO, PAGES, UIUX_PORTFOLIO, type PageId } from "@/components/v2/content"
import { Icon, type IconName } from "@/components/v2/icons"
import { Menu, type Choice } from "@/components/v2/menu"
import type { Kind } from "@/components/v2/pages"

export interface Layer {
  el: HTMLElement
  name: string
  kind: Kind
  depth: number
}

/** What is selected, measured in the pixels of the design. */
export interface Picked {
  el: HTMLElement
  /** Where it was picked. */
  at: string
  name: string
  kind: Kind
  /** From the top left of the page. */
  x: number
  y: number
  w: number
  h: number
  turn: number
  radius: number
  fill: string | null
  type: { family: string; weight: number; size: number; leading: number; tracking: number; color: string } | null
}

const ICONS: Record<Kind, IconName> = { frame: "frame", stack: "stack", text: "text", image: "image", component: "component", instance: "instance" }
const WEIGHTS: Record<number, string> = { 400: "Regular", 500: "Medium", 600: "Semi Bold", 700: "Bold" }

const TAB = "rounded-md px-2.5 py-1.5 text-[12.5px] font-medium transition-colors"
const PANEL = "pointer-events-auto fixed inset-y-2 z-30 hidden flex-col rounded-xl border border-(--line) bg-(--panel) text-[12.5px]"

interface LeftPanelProps {
  page: PageId
  away: boolean
  layers: Layer[]
  picked: HTMLElement | null
  menu: Choice[]
  onPick: (el: HTMLElement) => void
  onHover: (el: HTMLElement | null) => void
  onNew: () => void
}

export function LeftPanel({ page, away, layers, picked, menu, onPick, onHover, onNew }: LeftPanelProps) {
  const [tab, setTab] = React.useState<"file" | "assets">("file")
  const [query, setQuery] = React.useState<string | null>(null)
  const found = query ? layers.filter(({ name }) => name.toLowerCase().includes(query.toLowerCase())) : layers
  const asset = "flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-(--soft)"
  return (
    <aside aria-label="File" className={`v2-left ${PANEL} left-2 w-56 lg:flex ${away ? "-translate-x-64" : ""}`}>
      <div className="flex items-center gap-2.5 px-3 pt-3">
        <span className="relative size-8 shrink-0 overflow-hidden rounded-full bg-[#dfe6ff]">
          <Image src="/images/sameer-portrait.png" alt="" fill sizes="32px" className="origin-[50%_8%] scale-[1.35] object-cover object-top" />
        </span>
        <Menu label="File menu" choices={menu} className="flex flex-col items-start rounded-md text-left" place="top-full left-0 mt-3">
          <span className="flex items-center gap-1 text-[13.5px] font-semibold">
            sameer_final_v2
            <Icon name="down" size={13} />
          </span>
          <span className="text-(--mute)">Sameer Ahmed · 2026</span>
        </Menu>
      </div>
      <div className="flex gap-1 border-b border-(--line) px-2 py-2.5">
        {(["file", "assets"] as const).map((one) => (
          <button key={one} type="button" aria-pressed={tab === one} onClick={() => setTab(one)} className={`${TAB} ${tab === one ? "bg-(--soft)" : "text-(--mute) hover:text-(--ink)"}`}>
            {one === "file" ? "File" : "Assets"}
          </button>
        ))}
      </div>
      {tab === "file" ? (
        <>
          <div className="border-b border-(--line) p-2 pb-3">
            <div className="flex items-center gap-1 pb-1 pl-2">
              <h2 className="flex-1 font-semibold">Pages</h2>
              <button type="button" aria-label="Find a layer" aria-pressed={query !== null} onClick={() => setQuery(query === null ? "" : null)} className="grid size-7 place-items-center rounded-md hover:bg-(--soft)">
                <Icon name="search" size={16} />
              </button>
              <button type="button" aria-label="Add a page" onClick={onNew} className="grid size-7 place-items-center rounded-md hover:bg-(--soft)">
                <Icon name="plus" size={16} />
              </button>
            </div>
            {PAGES.map(({ id, name }) => (
              <a key={id} href={`#${id}`} aria-current={page === id ? "page" : undefined} className={`block rounded-md px-2.5 py-1.5 transition-colors ${page === id ? "bg-(--soft) font-medium" : "hover:bg-(--soft)"}`}>
                {name}
              </a>
            ))}
          </div>
          <div className="px-4 pt-3 pb-1.5">
            {query === null ? (
              <h2 className="font-semibold">Layers</h2>
            ) : (
              <input autoFocus aria-label="Find a layer" placeholder="Find a layer…" value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => event.key === "Escape" && setQuery(null)} className="w-full rounded-md bg-(--soft) px-2 py-1.5" />
            )}
          </div>
          <ul className="v2-scroll min-h-0 flex-1 overflow-y-auto px-2 pb-3" onPointerLeave={() => onHover(null)}>
            {found.map(({ el, name, kind, depth }, i) => (
              <li key={i}>
                <button
                  type="button"
                  aria-pressed={picked === el}
                  onClick={() => onPick(el)}
                  onPointerEnter={() => onHover(el)}
                  style={{ paddingLeft: 8 + (query ? 0 : Math.min(depth, 5) * 11) }}
                  className={`flex w-full items-center gap-2 rounded-md py-1.5 pr-2 text-left ${picked === el ? "bg-(--picked)" : "hover:bg-(--soft)"} ${kind === "component" || kind === "instance" ? "text-(--component)" : ""} ${kind === "frame" ? "font-medium" : ""}`}
                >
                  <Icon name={ICONS[kind]} size={12} className="opacity-70" />
                  <span className="truncate">{name}</span>
                </button>
              </li>
            ))}
            {!found.length && query && <li className="px-2 py-2 text-(--mute)">No layer has that name.</li>}
          </ul>
        </>
      ) : (
        <div className="p-2">
          <h2 className="px-2 pt-2 pb-1 font-semibold">Documents</h2>
          <a href={CV} download className={asset}>
            <span className="grid size-8 place-items-center rounded-md bg-[#d63a26] text-[10px] font-bold text-white">PDF</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">Sameer-Ahmed-CV.pdf</span>
              <span className="text-(--mute)">CV · English</span>
            </span>
            <Icon name="download" size={16} />
          </a>
          <h2 className="px-2 pt-4 pb-1 font-semibold">Links</h2>
          {[
            { sign: "UI", color: "#7a3fe0", name: "UI/UX portfolio", note: "Apps and websites", href: UIUX_PORTFOLIO },
            { sign: "G", color: "#0038ff", name: "Graphic portfolio", note: "Figma", href: GRAPHIC_PORTFOLIO },
            { sign: "in", color: "#0a66c2", name: "LinkedIn", note: "Sameer Ahmed", href: LINKEDIN },
            { sign: "V1", color: "#1b7f4b", name: "Version 1", note: "Drive through Karachi", href: "/" },
          ].map(({ sign, color, name, note, href }) => (
            <a key={name} href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className={asset}>
              <span style={{ backgroundColor: color }} className="grid size-8 place-items-center rounded-md text-[13px] font-bold text-white">
                {sign}
              </span>
              <span>
                <span className="block font-medium">{name}</span>
                <span className="text-(--mute)">{note}</span>
              </span>
            </a>
          ))}
        </div>
      )}
    </aside>
  )
}

function Field({ sign, children, wide }: { sign?: React.ReactNode; children: React.ReactNode; wide?: boolean }) {
  return (
    <span className={`flex h-7 items-center gap-2 overflow-hidden rounded-md bg-(--soft) px-2 whitespace-nowrap tabular-nums ${wide ? "col-span-2" : ""}`}>
      {sign && <span className="text-(--mute)">{sign}</span>}
      {children}
    </span>
  )
}

const Swatch = ({ color }: { color: string }) => <span style={{ backgroundColor: color }} className="size-3.5 rounded-[3px] border border-black/15" />

interface RightPanelProps {
  away: boolean
  picked: Picked | null
  zoom: number
  dark: boolean
  /** Who is in the file now. */
  here: { job: string; color: string }[]
  hello: React.ReactNode
  onFit: () => void
}

export function RightPanel({ away, picked, zoom, dark, here, hello, onFit }: RightPanelProps) {
  const [tab, setTab] = React.useState<"design" | "dev">("design")
  const head = "flex items-center justify-between pb-2 font-semibold"
  const box = "border-b border-(--line) px-3 py-3.5"
  const rules: [string, string][] = !picked
    ? []
    : [
        ["width", `${picked.w}px`],
        ["height", `${picked.h}px`],
        ...(picked.radius ? [["border-radius", `${picked.radius}px`] as [string, string]] : []),
        ...(picked.fill ? [["background", picked.fill] as [string, string]] : []),
        ...(picked.type
          ? ([
              ["font-family", picked.type.family],
              ["font-size", `${picked.type.size}px`],
              ["font-weight", `${picked.type.weight}`],
              ["line-height", `${picked.type.leading}px`],
              ["color", picked.type.color],
            ] as [string, string][])
          : []),
      ]
  return (
    <aside aria-label="Properties" className={`v2-right ${PANEL} right-2 w-56 xl:flex ${away ? "translate-x-64" : ""}`}>
      <div className="flex items-center justify-between px-3 pt-3">
        <span className="flex">
          {[{ job: "Sameer", color: "#0038ff" }, ...here].map(({ job, color }) => (
            <span key={job} title={job} style={{ backgroundColor: color }} className="-mr-1.5 grid size-7 place-items-center rounded-full border-2 border-(--panel) text-[11px] font-semibold text-white">
              {job[0]}
            </span>
          ))}
        </span>
        {hello}
      </div>
      <div className="flex items-center gap-1 border-b border-(--line) px-2 py-2.5">
        {(["design", "dev"] as const).map((one) => (
          <button key={one} type="button" aria-pressed={tab === one} onClick={() => setTab(one)} className={`${TAB} ${tab === one ? "bg-(--soft)" : "text-(--mute) hover:text-(--ink)"}`}>
            {one === "design" ? "Design" : "Dev"}
          </button>
        ))}
        <button type="button" title="Fit to screen" aria-label={`Zoom ${zoom}%, fit to screen`} onClick={onFit} className={`${TAB} ml-auto text-(--mute) tabular-nums hover:bg-(--soft)`}>
          {zoom}%
        </button>
      </div>
      <div className="v2-scroll min-h-0 flex-1 overflow-y-auto">
        {!picked ? (
          tab === "design" ? (
            <>
              <div className={box}>
                <h2 className={head}>Page</h2>
                <Field>
                  <Swatch color={dark ? "#1E1E1E" : "#F2F2F2"} />
                  {dark ? "1E1E1E" : "F2F2F2"}
                </Field>
              </div>
              <div className="px-3 py-3.5">
                <h2 className="font-semibold">This is my file. Come in.</h2>
                <p className="mt-1 leading-relaxed text-(--mute)">Click anything to see how it’s made. Drag things around, nothing breaks.</p>
              </div>
            </>
          ) : (
            <p className="px-3 py-3.5 leading-relaxed text-(--mute)">Select a layer to read its CSS.</p>
          )
        ) : tab === "design" ? (
          <>
            <div className={box}>
              <h2 className={head}>
                <span className="capitalize">{picked.kind}</span>
                <span className="max-w-28 truncate font-normal text-(--mute)">{picked.name}</span>
              </h2>
              <div className="grid grid-cols-2 gap-1.5">
                <Field sign="X">{picked.x}</Field>
                <Field sign="Y">{picked.y}</Field>
                <Field sign="W">{picked.w}</Field>
                <Field sign="H">{picked.h}</Field>
                <Field sign="∠">{picked.turn}°</Field>
                <Field sign="◜">{picked.radius}</Field>
              </div>
            </div>
            {picked.type && (
              <div className={box}>
                <h2 className={head}>Typography</h2>
                <div className="grid grid-cols-2 gap-1.5">
                  <Field wide>{picked.type.family}</Field>
                  <Field>{WEIGHTS[picked.type.weight] ?? picked.type.weight}</Field>
                  <Field>{picked.type.size}</Field>
                  <Field sign="↕">{picked.type.leading}</Field>
                  <Field sign="↔">{picked.type.tracking}</Field>
                </div>
              </div>
            )}
            {(picked.fill || picked.type) && (
              <div className={box}>
                <h2 className={head}>Fill</h2>
                <Field>
                  <Swatch color={picked.fill ?? picked.type!.color} />
                  {(picked.fill ?? picked.type!.color).slice(1)}
                  <span className="text-(--mute)">100%</span>
                </Field>
              </div>
            )}
          </>
        ) : (
          <div className={box}>
            <h2 className={head}>
              CSS<span className="max-w-28 truncate font-normal text-(--mute)">{picked.name}</span>
            </h2>
            <pre className="overflow-x-auto rounded-md bg-(--soft) p-2.5 font-mono text-[11.5px] leading-relaxed">
              {rules.map(([rule, value]) => (
                <span key={rule} className="block">
                  <span className="text-(--code-a)">{rule}</span>: <span className="text-(--code-b)">{value}</span>;
                </span>
              ))}
            </pre>
          </div>
        )}
      </div>
    </aside>
  )
}
