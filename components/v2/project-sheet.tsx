"use client"

import * as React from "react"
import Image from "next/image"
import { SAYS, requestHref, type Project } from "@/components/v2/content"
import { Icon } from "@/components/v2/icons"
import { largeSrc, smallSrc, type GalleryPhoto } from "@/lib/gallery-types"

/** A project with its pictures looked up. */
export type Shown = Omit<Project, "photos"> & { photos: GalleryPhoto[] }

interface ProjectSheetProps {
  projects: Shown[]
  open: number
  onOpen: (at: number) => void
  onClose: () => void
}

/** Blurs what a project shown on request says about itself. */
const HIDE = ({ locked }: { locked?: boolean }) => (locked ? " blur-[5px] select-none" : "")

/** The preview of a project, over the file. */
export function ProjectSheet({ projects, open, onOpen, onClose }: ProjectSheetProps) {
  const sheetRef = React.useRef<HTMLDialogElement | null>(null)
  const scrollRef = React.useRef<HTMLDivElement | null>(null)
  const [at, setAt] = React.useState(0)
  // Leaving the page also closes it; closing it here would count as the visitor doing so.
  React.useEffect(() => sheetRef.current?.showModal(), [])
  const go = (to: number) => {
    setAt(0)
    onOpen((to + projects.length) % projects.length)
    scrollRef.current?.scrollTo({ top: 0 })
  }
  const shown = projects[open]
  const next = projects[(open + 1) % projects.length]
  const photo = shown.photos[Math.min(at, shown.photos.length - 1)]
  const small = "grid size-11 place-items-center rounded-md transition-colors hover:bg-(--soft) lg:size-9"
  const facts: [string, string][] = shown.year ? [...shown.facts, ["Year", shown.year]] : shown.facts
  return (
    <dialog
      ref={sheetRef}
      aria-label={shown.name}
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && sheetRef.current?.close()}
      onKeyDown={(event) => {
        event.stopPropagation()
        if (event.key === "ArrowRight") go(open + 1)
        if (event.key === "ArrowLeft") go(open - 1)
      }}
      className="v2-sheet m-auto h-[min(92dvh,900px)] w-[min(94vw,1160px)] max-w-none overflow-hidden rounded-xl border border-(--line) bg-(--panel) p-0 text-(--ink) shadow-[0_30px_80px_-20px_rgb(0_0_0/0.5)] lg:h-[min(80dvh,640px)]"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center gap-0.5 border-b border-(--line) px-2 py-1">
          <button type="button" aria-label="Previous project" onClick={() => go(open - 1)} className={small}>
            <Icon name="left" />
          </button>
          <button type="button" aria-label="Next project" onClick={() => go(open + 1)} className={small}>
            <Icon name="right" />
          </button>
          <span className="flex-1 px-2 text-[13px] text-(--mute) tabular-nums">
            {open + 1} / {projects.length}
          </span>
          <button type="button" aria-label="Close" onClick={() => sheetRef.current?.close()} className={small}>
            <Icon name="close" />
          </button>
        </div>
        <div ref={scrollRef} className="v2-scroll min-h-0 flex-1 overflow-y-auto lg:grid lg:grid-cols-[56%_1fr] lg:overflow-hidden">
          <div style={{ backgroundColor: shown.paper }} className="flex flex-col max-lg:h-[52dvh] lg:min-h-0">
            <div className="relative m-4 min-h-0 flex-1 lg:m-6">
              <Image key={photo.id} src={largeSrc(photo.id)} alt={shown.locked ? "" : `${shown.name}, picture ${at + 1} of ${shown.photos.length}`} fill sizes="(min-width: 1024px) 620px, 94vw" className="v2-claim object-contain" />
              {shown.locked && (
                <div className="absolute inset-0 grid place-items-center p-4">
                  <div className="flex max-w-xs flex-col items-center rounded-xl bg-white/90 px-6 py-5 text-center text-[#0b1a4d] shadow-[0_12px_30px_-14px_rgb(0_0_0/0.45)]">
                    <Icon name="lock" size={22} />
                    <p className="mt-2 text-[17px] font-semibold">{SAYS.private}</p>
                    <p className="mt-1 text-[14px] text-[#0b1a4d]/70">{SAYS.privateWhy}</p>
                    <a href={requestHref(shown.name)} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#0038ff] px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#002bc4]">
                      {SAYS.request}
                    </a>
                  </div>
                </div>
              )}
            </div>
            {shown.photos.length > 1 && (
              <div className="v2-scroll flex shrink-0 gap-2 overflow-x-auto p-3 pt-1 lg:justify-center">
                {shown.photos.map(({ id }, i) => (
                  <button
                    key={id}
                    type="button"
                    aria-label={`Picture ${i + 1}`}
                    aria-pressed={i === at}
                    onClick={() => setAt(i)}
                    className={`relative size-13 shrink-0 overflow-hidden rounded-md bg-white transition-opacity ${i === at ? "outline-2 outline-offset-1 outline-[#0d99ff]" : "opacity-65 hover:opacity-100"}`}
                  >
                    <Image src={smallSrc(id)} alt="" fill sizes="52px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="v2-scroll flex flex-col p-6 lg:min-h-0 lg:overflow-y-auto lg:p-9">
            <h2 className="text-[28px] leading-tight font-semibold tracking-[-0.03em] lg:text-[32px]">{shown.name}</h2>
            <p className="mt-1.5 text-[16px] text-(--mute)">
              {shown.kind}
              {shown.year && ` · ${shown.year}`}
            </p>
            {shown.locked && <p className="sr-only">{SAYS.private}. {SAYS.privateWhy}</p>}
            <p aria-hidden={shown.locked || undefined} className={"mt-5 text-[16px] leading-relaxed text-(--mute)" + HIDE(shown)}>
              {shown.about}
            </p>
            <dl className="mt-6 grid grid-cols-[110px_1fr] gap-y-2.5 text-[14px]">
              {facts.map(([label, value]) => (
                <React.Fragment key={label}>
                  <dt className="text-(--mute)">{label}</dt>
                  <dd aria-hidden={shown.locked || undefined} className={"font-medium" + HIDE(shown)}>{value}</dd>
                </React.Fragment>
              ))}
            </dl>
            {shown.locked && (
              <a href={requestHref(shown.name)} className="mt-7 inline-flex min-h-12 items-center gap-2 self-start rounded-lg bg-[#0038ff] px-5 text-[16px] font-semibold text-white transition-colors hover:bg-[#002bc4]">
                <Icon name="lock" size={16} />
                {SAYS.request}
              </a>
            )}
            {shown.link && !shown.locked && (
              <a href={shown.link} target="_blank" rel="noreferrer" className="mt-7 inline-flex min-h-12 items-center gap-2 self-start rounded-lg bg-[#0038ff] px-5 text-[16px] font-semibold text-white transition-colors hover:bg-[#002bc4]">
                {SAYS.visit}
                <Icon name="out" size={16} />
              </a>
            )}
            <button type="button" onClick={() => go(open + 1)} className="group mt-8 flex items-center gap-3 border-t border-(--line) pt-5 text-left lg:mt-auto">
              <span style={{ backgroundColor: next.paper }} className="relative h-12 w-16 overflow-hidden rounded-md border border-(--line)">
                <Image src={smallSrc(next.photos[0].id)} alt="" fill sizes="64px" className="object-cover" />
              </span>
              <span className="flex-1">
                <span className="block text-[13px] text-(--mute)">{SAYS.next}</span>
                <span className="block text-[16px] font-semibold">{next.name}</span>
              </span>
              <Icon name="right" className="transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </div>
    </dialog>
  )
}
