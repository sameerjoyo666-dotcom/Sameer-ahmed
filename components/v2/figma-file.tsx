"use client"

import * as React from "react"
import "./v2.css"
import { LINKEDIN } from "@/components/trip/content"
import { CV, EMAIL, GRAPHIC_PORTFOLIO, PAGES, PROJECTS, SAYS, TEAM, UIUX_PORTFOLIO, WHATSAPP, type Lang, type PageId } from "@/components/v2/content"
import { Icon } from "@/components/v2/icons"
import { Menu, type Choice } from "@/components/v2/menu"
import { AboutPage, HomePage, ProjectsPage, Scraps, type Kind } from "@/components/v2/pages"
import { LeftPanel, RightPanel, type Layer, type Picked } from "@/components/v2/panels"
import { ProjectSheet, type Shown } from "@/components/v2/project-sheet"
import { useMedia, usePage, useStored } from "@/components/v2/store"
import { CursorChat, Pins, Team, type Note } from "@/components/v2/team"
import type { GalleryPhoto } from "@/lib/gallery-types"
import { useReducedMotion } from "@/lib/use-reduced-motion"

const WIDE = "(min-width: 1024px)"
const ROOMY = "(min-width: 1280px)"
const [LEAST, MOST] = [0.2, 3]
const clamp = (value: number, least: number, most: number) => Math.min(most, Math.max(least, value))

/** The page in front, as an element. */
const frameOf = (world: HTMLElement | null) => world?.querySelector<HTMLElement>("[data-page]:not([hidden])") ?? null
/** How big the canvas is drawn right now. */
const scaleOf = (world: HTMLElement) => Number(world.style.getPropertyValue("--k")) || 1

/** Where something is on the canvas. */
const boxOf = (world: HTMLElement, el: Element) => {
  const [from, box, k] = [world.getBoundingClientRect(), el.getBoundingClientRect(), scaleOf(world)]
  return { x: (box.left - from.left) / k, y: (box.top - from.top) / k, w: box.width / k, h: box.height / k }
}

/** rgb(…) as #RRGGBB, or null when there is nothing to see. */
const hex = (color: string) => {
  const parts = color.match(/[\d.]+/g)?.map(Number)
  if (!parts || !color.startsWith("rgb") || parts[3] === 0) return null
  return `#${parts.slice(0, 3).map((part) => Math.round(part).toString(16).padStart(2, "0")).join("")}`.toUpperCase()
}

const measure = (world: HTMLElement, el: HTMLElement, at: string): Picked => {
  const [box, look] = [boxOf(world, el), getComputedStyle(el)]
  const kind = el.dataset.kind as Kind
  const type = kind === "text" || kind === "instance" || kind === "component"
  return {
    el,
    at,
    name: el.dataset.layer!,
    kind,
    x: Math.round(box.x),
    y: Math.round(box.y),
    w: Math.round(box.w),
    h: Math.round(box.h),
    turn: parseFloat(look.rotate) || 0,
    radius: Math.min(Math.round(parseFloat(look.borderRadius) || 0), Math.round(box.h / 2)),
    fill: hex(look.backgroundColor),
    type: type
      ? {
          family: "Inter",
          weight: Number(look.fontWeight),
          size: Math.round(parseFloat(look.fontSize) * 10) / 10,
          leading: Math.round(parseFloat(look.lineHeight) * 10) / 10 || Math.round(parseFloat(look.fontSize) * 1.5),
          tracking: Math.round((parseFloat(look.letterSpacing) || 0) * 10) / 10,
          color: hex(look.color) ?? "#000000",
        }
      : null,
  }
}

/** The second version of the portfolio: a design file one can walk around in. On a phone it is a page with a bar. */
export function FigmaFile({ photos }: { photos: GalleryPhoto[] }) {
  const page = usePage()
  const wide = useMedia(WIDE)
  const reducedMotion = useReducedMotion()
  const [theme, setTheme] = useStored("theme", "light")
  const [stored, setLang] = useStored("lang", "en")
  const [saved, setSaved] = useStored("notes", "[]")
  const lang: Lang = stored === "ur" ? "ur" : "en"
  const dark = theme === "dark"
  /** A picture only counts where it was seen. */
  const view = `${page} ${lang} ${theme}`

  const stageRef = React.useRef<HTMLDivElement | null>(null)
  const worldRef = React.useRef<HTMLDivElement | null>(null)
  const camera = React.useRef({ x: 0, y: 0, k: 1, frame: 0, moved: false })
  const pointer = React.useRef({ x: 300, y: 300 })
  const dragged = React.useRef(false)

  const [arrived, setArrived] = React.useState(false)
  const [zoom, setZoom] = React.useState(100)
  const [tool, setTool] = React.useState<"move" | "comment">("move")
  const [hand, setHand] = React.useState(false)
  const [picked, setPicked] = React.useState<Picked | null>(null)
  const [hovered, setHovered] = React.useState<{ at: string; el: HTMLElement; box: ReturnType<typeof boxOf> } | null>(null)
  const [layers, setLayers] = React.useState<Layer[]>([])
  const [muted, setMuted] = React.useState(false)
  const [tip, setTip] = React.useState(false)
  const [here, setHere] = React.useState<number[]>([0, 1])
  const [draft, setDraft] = React.useState<{ at: string; x: number; y: number } | null>(null)
  const [chat, setChat] = React.useState<{ x: number; y: number } | null>(null)
  const [open, setOpen] = React.useState<number | null>(null)
  const [toast, setToast] = React.useState<string | null>(null)

  const projects = React.useMemo(
    () => PROJECTS.map((project): Shown => ({ ...project, photos: [...project.photos.flatMap((start) => photos.find(({ id }) => id.startsWith(start)) ?? []), ...(project.screens ?? []).map((screen) => ({ ...screen, title: "", text: "" }))] })).filter((project) => project.photos.length),
    [photos]
  )
  const notes = React.useMemo((): Note[] => {
    try {
      const list = JSON.parse(saved)
      return Array.isArray(list) ? list : []
    } catch {
      return []
    }
  }, [saved])

  // --- The camera ---------------------------------------------------------------------------------------
  const paint = React.useCallback(() => {
    const [world, stage] = [worldRef.current, stageRef.current]
    if (!world || !stage) return
    const { x, y, k } = camera.current
    world.style.transform = `translate(${x}px, ${y}px) scale(${k})`
    world.style.setProperty("--k", String(k))
    const gap = 24 * k * (k < 0.45 ? 2 : 1)
    stage.style.backgroundSize = `${gap}px ${gap}px`
    stage.style.backgroundPosition = `${x}px ${y}px`
    setZoom(Math.round(k * 100))
  }, [])

  const moveTo = React.useCallback(
    (to: { x: number; y: number; k: number }, time = 600) => {
      const now = camera.current
      cancelAnimationFrame(now.frame)
      if (!time) {
        Object.assign(now, to)
        return paint()
      }
      const [from, began] = [{ ...now }, performance.now()]
      const step = (clock: number) => {
        const part = clamp((clock - began) / time, 0, 1)
        const ease = 1 - (1 - part) ** 4
        now.k = from.k + (to.k - from.k) * ease
        now.x = from.x + (to.x - from.x) * ease
        now.y = from.y + (to.y - from.y) * ease
        paint()
        if (part < 1) now.frame = requestAnimationFrame(step)
      }
      now.frame = requestAnimationFrame(step)
    },
    [paint]
  )

  /** The place from which the whole page is in view between the panels. */
  const wholePage = React.useCallback(() => {
    const [stage, frame] = [stageRef.current, frameOf(worldRef.current)]
    if (!stage || !frame) return null
    const [left, right] = [232, window.matchMedia(ROOMY).matches ? 232 : 0]
    const [w, h] = [stage.clientWidth - left - right, stage.clientHeight]
    const k = clamp(Math.min((w - (right ? 130 : 60)) / frame.offsetWidth, (h - 184) / frame.offsetHeight), 0.4, 1.25)
    return { k, x: left + (w - frame.offsetWidth * k) / 2, y: Math.max(40, (h - 110 - frame.offsetHeight * k) / 2) }
  }, [])

  const fit = React.useCallback(
    (time = 600) => {
      const to = wholePage()
      camera.current.moved = false
      if (to) moveTo(to, reducedMotion ? 0 : time)
    },
    [wholePage, moveTo, reducedMotion]
  )

  /** Zooms towards a point on the screen. */
  const zoomAt = React.useCallback(
    (x: number, y: number, by: number, time = 0) => {
      const now = camera.current
      const k = clamp(now.k * by, LEAST, MOST)
      now.moved = true
      moveTo({ k, x: x - ((x - now.x) / now.k) * k, y: y - ((y - now.y) / now.k) * k }, time)
    },
    [moveTo]
  )

  const pan = React.useCallback(
    (dx: number, dy: number) => {
      const [now, stage] = [camera.current, stageRef.current!]
      now.moved = true
      // The page never gets lost.
      const reach = 1500 * now.k
      moveTo({ k: now.k, x: clamp(now.x + dx, -reach, stage.clientWidth + reach * 0.35), y: clamp(now.y + dy, -reach, stage.clientHeight + reach * 0.35) }, 0)
    },
    [moveTo]
  )

  // It opens from far away, and every page glides in.
  React.useLayoutEffect(() => {
    if (!wide) {
      worldRef.current?.style.removeProperty("transform")
      worldRef.current?.style.removeProperty("--k")
      window.scrollTo({ top: 0, behavior: "instant" })
      return
    }
    const to = wholePage()
    if (!to || !stageRef.current) return
    const [cx, cy] = [stageRef.current.clientWidth / 2, stageRef.current.clientHeight / 2]
    const far = reducedMotion ? 1 : 0.72
    moveTo({ k: to.k * far, x: cx - (cx - to.x) * far, y: cy - (cy - to.y) * far }, 0)
    fit(900)
    const now = camera.current
    return () => cancelAnimationFrame(now.frame)
  }, [page, wide, wholePage, moveTo, fit, reducedMotion])

  React.useEffect(() => {
    if (!wide) return
    const stage = stageRef.current!
    let first = true
    const watch = new ResizeObserver(() => {
      if (!first && !camera.current.moved) fit(0)
      first = false
    })
    watch.observe(stage)
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      const unit = event.deltaMode === 1 ? 16 : 1
      if (event.ctrlKey || event.metaKey) zoomAt(event.clientX, event.clientY, Math.exp(-clamp(event.deltaY * unit, -60, 60) * 0.006))
      else if (event.shiftKey && !event.deltaX) pan(-event.deltaY * unit, 0)
      else pan(-event.deltaX * unit, -event.deltaY * unit)
    }
    // The browser scrolls to what gets the focus; here the camera decides.
    const still = () => stage.scrollTo(0, 0)
    stage.addEventListener("wheel", onWheel, { passive: false })
    stage.addEventListener("scroll", still)
    return () => {
      watch.disconnect()
      stage.removeEventListener("wheel", onWheel)
      stage.removeEventListener("scroll", still)
    }
  }, [wide, fit, zoomAt, pan])

  React.useEffect(() => {
    const timers = [window.setTimeout(() => setArrived(true), 250), window.setTimeout(() => setTip(true), 4500), window.setTimeout(() => setTip(false), 10500)]
    return () => timers.forEach((timer) => window.clearTimeout(timer))
  }, [])
  React.useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 3200)
    return () => window.clearTimeout(timer)
  }, [toast])

  // The list of layers is read from the page itself.
  React.useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const world = worldRef.current
      if (!world) return
      const all = [...world.querySelectorAll<HTMLElement>("[data-layer]")].filter((el) => !el.closest("[hidden]"))
      setLayers(
        all.map((el) => {
          let depth = 0
          for (let up = el.parentElement?.closest("[data-layer]"); up; up = up.parentElement?.closest("[data-layer]")) depth += 1
          return { el, name: el.dataset.layer!, kind: el.dataset.kind as Kind, depth }
        })
      )
    })
    return () => cancelAnimationFrame(frame)
  }, [page, lang, projects])

  // --- Hands --------------------------------------------------------------------------------------------
  const pick = React.useCallback((el: HTMLElement | null) => setPicked(el && worldRef.current ? measure(worldRef.current, el, view) : null), [view])
  const hover = (el: HTMLElement | null) => setHovered(el && worldRef.current ? { at: view, el, box: boxOf(worldRef.current, el) } : null)

  const onPointerDown = (event: React.PointerEvent) => {
    const target = event.target as Element
    dragged.current = false
    if (!wide || target.closest("[data-ui]") || event.button === 2) return
    const world = worldRef.current!
    const grab = hand || event.button === 1
    if (tool === "comment" && !grab) {
      event.preventDefault()
      const [from, k] = [world.getBoundingClientRect(), scaleOf(world)]
      setDraft({ at: view, x: (event.clientX - from.left) / k, y: (event.clientY - from.top) / k })
      dragged.current = true
      return
    }
    if (event.button === 1) event.preventDefault()
    if (document.activeElement instanceof HTMLElement && !target.closest("a, button")) document.activeElement.blur()
    const el = grab ? null : target.closest<HTMLElement>("[data-layer]:not([data-page])")
    const start = { x: event.clientX, y: event.clientY }
    let last = start
    const [ox, oy] = (el?.style.translate || "0 0").split(" ").map((part) => parseFloat(part) || 0)
    const onMove = (move: PointerEvent) => {
      if (!dragged.current && Math.hypot(move.clientX - start.x, move.clientY - start.y) < 4) return
      dragged.current = true
      if (el) {
        const k = scaleOf(world)
        el.style.translate = `${ox + (move.clientX - start.x) / k}px ${(oy ?? 0) + (move.clientY - start.y) / k}px`
        pick(el)
        setHovered(null)
      } else pan(move.clientX - last.x, move.clientY - last.y)
      last = { x: move.clientX, y: move.clientY }
    }
    const onUp = () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", onUp)
      // A link is there to be followed.
      if (!dragged.current && !grab && !target.closest("a, button")) pick(el ?? target.closest<HTMLElement>("[data-page]"))
    }
    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp)
    window.addEventListener("pointercancel", onUp)
  }

  const onPointerMove = (event: React.PointerEvent) => {
    if (!wide || event.buttons || tool !== "move" || hand) return
    const target = event.target as Element
    const el = target.closest("[data-ui]") ? null : target.closest<HTMLElement>("[data-layer]:not([data-page])")
    if (el !== over.current) hover((over.current = el))
  }
  const over = React.useRef<HTMLElement | null>(null)

  const tidy = React.useCallback(() => {
    worldRef.current?.querySelectorAll<HTMLElement>("[data-layer]").forEach((el) => el.style.removeProperty("translate"))
    setPicked(null)
    fit()
  }, [fit])

  React.useEffect(() => {
    const track = (event: PointerEvent) => {
      pointer.current = { x: event.clientX, y: event.clientY }
    }
    const onKey = (event: KeyboardEvent) => {
      const target = event.target instanceof Element ? event.target : null
      if (event.ctrlKey || event.metaKey || event.altKey || target?.closest("input, textarea, dialog")) return
      const key = event.key.toLowerCase()
      if (key === "d" && !event.repeat) setTheme(dark ? "light" : "dark")
      if (!wide) return
      if (key === "v") setTool("move")
      if (key === "c") setTool("comment")
      if (key === "p") setMuted((now) => !now)
      if (event.code === "Digit1" && event.shiftKey) fit()
      if (key === "+" || key === "=" || key === "-") zoomAt(window.innerWidth / 2, window.innerHeight / 2, key === "-" ? 0.8 : 1.25, reducedMotion ? 0 : 200)
      if (key === "/") {
        event.preventDefault()
        setChat({ ...pointer.current })
      }
      if (key === " " && !target?.closest("a, button")) {
        event.preventDefault()
        setHand(true)
      }
      if (key === "escape") {
        setDraft(null)
        setPicked(null)
        setTool("move")
      }
    }
    const onUp = (event: KeyboardEvent) => event.key === " " && setHand(false)
    const drop = () => setHand(false)
    window.addEventListener("pointermove", track)
    window.addEventListener("keydown", onKey)
    window.addEventListener("keyup", onUp)
    window.addEventListener("blur", drop)
    return () => {
      window.removeEventListener("pointermove", track)
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("keyup", onUp)
      window.removeEventListener("blur", drop)
    }
  }, [wide, dark, setTheme, fit, zoomAt, reducedMotion])

  /** What the team can look at on this page. */
  const spots = React.useCallback(() => {
    const [world, frame] = [worldRef.current, frameOf(worldRef.current)]
    if (!world || !frame) return []
    return [...frame.querySelectorAll("[data-layer]")].map((el) => boxOf(world, el)).filter(({ h }) => h > 14 && h < 260)
  }, [])

  // --- Drawing ------------------------------------------------------------------------------------------
  const chosen = picked?.at === view ? picked : null
  const outline = hovered?.at === view && hovered.el !== chosen?.el ? hovered.box : null
  const hiChoices: Choice[] = [
    { label: "Email", href: `mailto:${EMAIL}?subject=${encodeURIComponent("Project Inquiry")}` },
    { label: "WhatsApp", href: WHATSAPP },
    { label: "LinkedIn", href: LINKEDIN },
  ]
  const fileChoices: Choice[] = [
    { label: "Fit to screen", hint: "⇧1", onPick: () => fit() },
    { label: "Tidy up", onPick: tidy },
    { label: dark ? "Light mode" : "Dark mode", hint: "D", onPick: () => setTheme(dark ? "light" : "dark") },
    { label: "UI/UX portfolio", href: UIUX_PORTFOLIO, apart: true },
    { label: "Graphic portfolio", href: GRAPHIC_PORTFOLIO },
    { label: "Download CV", href: CV, download: true },
    { label: "Open version 1, the drive", href: "/" },
  ]
  const langs = (["en", "ur"] as const).map((one) => (
    <button key={one} type="button" lang="en" aria-label={one === "en" ? "English" : "Urdu"} aria-pressed={lang === one} onClick={() => setLang(one)} className={`min-h-9 min-w-9 rounded-lg px-2 text-[13px] font-semibold transition-colors ${lang === one ? "bg-(--panel) shadow-sm" : "text-(--mute) hover:text-(--ink)"}`}>
      {one.toUpperCase()}
    </button>
  ))
  const themeButton = (
    <button type="button" aria-label="Dark mode" aria-pressed={dark} title="Dark mode (D)" onClick={() => setTheme(dark ? "light" : "dark")} className="grid size-10 place-items-center rounded-lg transition-colors hover:bg-(--soft)">
      <Icon name="dark" />
    </button>
  )
  const [settings, setSettings] = React.useState(false)
  const key = "rounded border border-(--line) bg-(--panel) px-1.5 py-0.5 font-medium text-(--ink)"
  const pages: Record<PageId, React.ReactNode> = {
    home: <HomePage lang={lang} still={reducedMotion} />,
    projects: (
      <ProjectsPage
        lang={lang}
        projects={projects}
        onOpen={setOpen}
        hello={
          <Menu label="Say hi" choices={hiChoices} place="top-full right-0 mt-2 max-lg:right-auto max-lg:left-0" className="border-b border-dashed border-(--mute) font-semibold text-(--ink)">
            <span lang={lang === "ur" ? "ur" : undefined}>{SAYS.hi[lang]}</span>
          </Menu>
        }
      />
    ),
    about: <AboutPage lang={lang} projects={projects} onOpen={setOpen} />,
  }

  return (
    <div data-dark={dark || undefined} data-tool={tool} data-hand={hand || undefined} className="v2 min-h-dvh font-(family-name:--font-inter) lg:fixed lg:inset-0 lg:min-h-0 lg:overflow-hidden">
      <div
        ref={stageRef}
        data-canvas
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerLeave={() => hover((over.current = null))}
        onDragStart={(event) => event.preventDefault()}
        onClickCapture={(event) => {
          // The end of a drag is not a click.
          if (!dragged.current) return
          dragged.current = false
          if ((event.target as Element).closest("[data-ui]")) return
          event.preventDefault()
          event.stopPropagation()
        }}
        className="max-lg:p-3 max-lg:pb-28 v2-dots lg:absolute lg:inset-0 lg:touch-none lg:overflow-hidden"
      >
        <div ref={worldRef} className="lg:absolute lg:top-0 lg:left-0 lg:origin-top-left">
          {PAGES.map(({ id, name }) => (
            <main
              key={id}
              hidden={id !== page}
              data-page={id}
              data-layer={name}
              data-kind="frame"
              className={`relative rounded-2xl bg-(--frame) px-5 py-10 max-lg:border max-lg:border-(--line) sm:px-10 lg:w-[1080px] lg:rounded-none lg:px-20 lg:pt-16 lg:pb-9 ${id === page ? "flex flex-col lg:min-h-[690px]" : ""}`}
            >
              <span aria-hidden="true" className="v2-upright absolute top-0 left-0 hidden lg:block">
                <span className="absolute bottom-1.5 left-0 text-[12.5px] whitespace-nowrap text-(--mute)">{name}</span>
              </span>
              {pages[id]}
              {id === page && (
                <span aria-hidden="true" className="v2-upright absolute top-full left-0 hidden text-[12.5px] whitespace-nowrap text-(--mute) lg:block">
                  <span className="mt-3 flex items-center gap-2">
                    <kbd className={key}>V</kbd> move <kbd className={key}>C</kbd> comment <kbd className={key}>D</kbd> dark <kbd className={key}>/</kbd> chat <kbd className={key}>P</kbd> mute <kbd className={key}>Ctrl</kbd> + scroll to zoom
                  </span>
                </span>
              )}
            </main>
          ))}
          <Scraps page={page} photos={photos} />
          {outline && <div aria-hidden="true" style={{ left: outline.x, top: outline.y, width: outline.w, height: outline.h, borderWidth: "calc(1.5px / var(--k, 1))" }} className="pointer-events-none absolute z-10 hidden border-(--pick) lg:block" />}
          {chosen && wide && <Selection picked={chosen} />}
          {wide && !muted && <Team key={page} boxes={spots} onHere={setHere} />}
          <Pins
            page={page}
            notes={notes}
            draft={draft?.at === view ? draft : null}
            onPost={(text) => {
              setSaved(JSON.stringify([...notes, { page, x: draft!.x, y: draft!.y, text }]))
              setDraft(null)
              setTool("move")
            }}
            onCancel={() => setDraft(null)}
            onDelete={(note) => setSaved(JSON.stringify(notes.filter((one) => one !== note)))}
          />
        </div>
      </div>

      <LeftPanel page={page} away={!arrived} layers={layers} picked={chosen?.el ?? null} menu={fileChoices} onPick={pick} onHover={hover} onNew={() => setToast("That page is for your project. Say hi and we’ll fill it.")} />
      <RightPanel
        away={!arrived}
        picked={chosen}
        zoom={zoom}
        dark={dark}
        here={muted ? [] : here.map((who) => TEAM[who])}
        onFit={() => fit()}
        hello={
          <Menu label="Say hi" choices={hiChoices} place="top-full right-0 mt-2" className="min-h-9 rounded-lg bg-(--ink) px-3.5 text-[13px] font-semibold text-(--panel) hover:opacity-85">
            Say hi!
          </Menu>
        }
      />

      {/* The bar: on a phone it has the pages as pictures. */}
      <nav aria-label="Pages and tools" className={`v2-bar fixed bottom-[max(12px,env(safe-area-inset-bottom))] left-1/2 z-30 flex -translate-x-1/2 items-center gap-1.5 rounded-2xl border border-(--line) bg-(--panel) p-1.5 shadow-[0_8px_28px_-10px_rgb(0_0_0/0.3)] ${arrived ? "" : "translate-y-28"}`}>
        <div className="flex rounded-xl bg-(--soft) p-1">
          {PAGES.map(({ id, name, word }) => (
            <a key={id} href={`#${id}`} aria-label={name} aria-current={page === id ? "page" : undefined} className={`grid min-h-10 min-w-12 place-items-center rounded-lg px-3 text-[13.5px] font-medium transition-colors lg:min-h-9 ${page === id ? "bg-(--panel) shadow-sm" : "text-(--mute) hover:text-(--ink)"}`}>
              <Icon name={id} size={20} className="lg:hidden" />
              <span className="max-lg:hidden" lang={lang === "ur" ? "ur" : undefined}>
                {word[lang]}
              </span>
            </a>
          ))}
        </div>
        <div className="hidden items-center gap-1.5 lg:flex">
          <span className="mx-1 h-6 w-px bg-(--line)" />
          {(["move", "comment"] as const).map((one) => (
            <button
              key={one}
              type="button"
              aria-label={one === "move" ? "Move" : "Comment"}
              title={one === "move" ? "Move (V)" : "Comment (C)"}
              aria-pressed={tool === one}
              onClick={() => {
                setTool(one)
                setDraft(null)
              }}
              className={`grid size-10 place-items-center rounded-lg transition-colors ${tool === one ? "bg-[#0a7ad1] text-white" : "hover:bg-(--soft)"}`}
            >
              <Icon name={one} />
            </button>
          ))}
          <span className="mx-1 h-6 w-px bg-(--line)" />
          <span className="relative">
            {tip && !muted && (
              <span className="v2-pop absolute bottom-full left-1/2 mb-4 w-max -translate-x-1/2 rounded-lg bg-[#1e1e1e] px-3 py-2 text-[13px] font-medium text-white after:absolute after:top-full after:left-1/2 after:-translate-x-1/2 after:border-6 after:border-transparent after:border-t-[#1e1e1e]">Too busy in here? Mute them</span>
            )}
            <button type="button" aria-pressed={muted} title="P" onClick={() => setMuted(!muted)} className="min-h-10 rounded-lg px-3 text-[13.5px] font-medium whitespace-nowrap transition-colors hover:bg-(--soft)">
              {muted ? "Unmute the team" : "Mute the team"}
            </button>
          </span>
          <span className="mx-1 h-6 w-px bg-(--line)" />
          {themeButton}
          <div className="flex rounded-xl bg-(--soft) p-0.5">{langs}</div>
        </div>
        <div className="flex items-center gap-1.5 lg:hidden">
          <Menu label="Say hi" choices={hiChoices} place="bottom-full left-1/2 mb-4 -translate-x-1/2" className="min-h-12 rounded-xl bg-(--ink) px-4 text-[15px] font-semibold whitespace-nowrap text-(--panel)">
            Say hi!
          </Menu>
          <button type="button" aria-label="Theme and language" aria-expanded={settings} onClick={() => setSettings(!settings)} className={`grid size-12 place-items-center rounded-xl ${settings ? "bg-[#0a7ad1] text-white" : "bg-(--soft)"}`}>
            <Icon name="settings" size={20} />
          </button>
          {settings && (
            <div className="v2-pop absolute right-0 bottom-full mb-3 flex items-center gap-1.5 rounded-2xl border border-(--line) bg-(--panel) p-1.5 shadow-[0_8px_28px_-10px_rgb(0_0_0/0.3)]">
              {themeButton}
              <div className="flex rounded-xl bg-(--soft) p-0.5">{langs}</div>
            </div>
          )}
        </div>
      </nav>

      {tool === "comment" && !draft && wide && <Hint>Click anywhere to leave a comment</Hint>}
      {toast && <Hint>{toast}</Hint>}
      {chat && <CursorChat start={chat} onClose={() => setChat(null)} />}
      {open !== null && <ProjectSheet projects={projects} open={open} lang={lang} onOpen={setOpen} onClose={() => setOpen(null)} />}
    </div>
  )
}

const Hint = ({ children }: { children: React.ReactNode }) => (
  <p role="status" className="v2-pop pointer-events-none fixed inset-x-0 bottom-24 z-40 mx-auto w-max max-w-[90vw] rounded-lg bg-[#1e1e1e] px-3.5 py-2 text-[13.5px] font-medium text-white">
    {children}
  </p>
)

/** The blue box with its handles and its size. Components are purple, as in Figma. */
function Selection({ picked }: { picked: Picked }) {
  const color = picked.kind === "component" || picked.kind === "instance" ? "#8b3dff" : "#0d99ff"
  return (
    <div aria-hidden="true" style={{ left: picked.x, top: picked.y, width: picked.w, height: picked.h, borderColor: color, borderWidth: "calc(1.5px / var(--k, 1))" }} className="pointer-events-none absolute z-10">
      {["0% 0%", "100% 0%", "0% 100%", "100% 100%"].map((corner) => {
        const [left, top] = corner.split(" ")
        return (
          <span key={corner} style={{ left, top }} className="absolute">
            <span className="v2-upright block">
              <span style={{ borderColor: color }} className="absolute -top-[4px] -left-[4px] size-2 border-[1.5px] bg-white" />
            </span>
          </span>
        )
      })}
      <span className="absolute top-full left-1/2">
        <span className="v2-upright block">
          <span style={{ backgroundColor: color }} className="absolute top-2 left-0 -translate-x-1/2 rounded px-1.5 py-0.5 text-[11.5px] font-medium whitespace-nowrap text-white">
            {picked.w} × {picked.h}
          </span>
        </span>
      </span>
    </div>
  )
}
