"use client"

import * as React from "react"
import Image from "next/image"
import { CERTIFICATES, CLIENT_QUOTES, LINKEDIN, TEAM_QUOTES } from "@/components/trip/content"
import { CLAIMS, CV, GRAPHIC_PORTFOLIO, LEARNED, NAMES, SAYS, TOOLS, UIUX_PORTFOLIO, WORKED, type Lang, type Words } from "@/components/v2/content"
import { Icon } from "@/components/v2/icons"
import { Menu } from "@/components/v2/menu"
import type { Shown } from "@/components/v2/project-sheet"
import { largeSrc, type GalleryPhoto } from "@/lib/gallery-types"

/** What the panels need to know about a thing on the canvas. */
export const layer = (name: string, kind: Kind) => ({ "data-layer": name, "data-kind": kind })
export type Kind = "frame" | "stack" | "text" | "image" | "component" | "instance"

const DARK = "inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-(--ink) px-5 text-[16px] font-semibold text-(--frame) transition-opacity hover:opacity-85"
const LIGHT = "inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-(--line) px-5 text-[16px] font-semibold transition-colors hover:bg-(--soft)"
const SMALL = "text-[13px] font-medium tracking-[0.1em] text-(--mute) uppercase"

/** Text in the language that was picked. */
function Say({ words, lang }: { words: Words; lang: Lang }) {
  return lang === "ur" ? (
    <span lang="ur" dir="rtl">
      {words.ur}
    </span>
  ) : (
    words.en
  )
}

/** One for the screens, one for the rest. */
const Portfolios = ({ lang }: { lang: Lang }) =>
  [
    { name: "Button / UI/UX", href: UIUX_PORTFOLIO, words: SAYS.uiux },
    { name: "Button / Graphic", href: GRAPHIC_PORTFOLIO, words: SAYS.graphic },
  ].map(({ name, href, words }) => {
    const away = href.startsWith("http")
    return (
      <a key={name} {...layer(name, "instance")} href={href} target={away ? "_blank" : undefined} rel="noreferrer" className={LIGHT}>
        <Say words={words} lang={lang} />
        {away && <Icon name="out" size={16} />}
      </a>
    )
  })

const Footer = () => (
  <p {...layer("Footer", "text")} className="mt-12 border-t border-(--line) pt-6 text-[13px] text-(--mute) in-[[dir=rtl]]:text-right lg:mt-auto lg:border-0 lg:pt-10" dir="ltr">
    © 2026 Sameer Ahmed · Layout inspired by Mattia Gatti
  </p>
)

export function HomePage({ lang, still }: { lang: Lang; still: boolean }) {
  const [name, setName] = React.useState(NAMES[0])
  const [claim, setClaim] = React.useState(0)
  React.useEffect(() => {
    if (still) return
    const timer = window.setInterval(() => setClaim((now) => (now + 1) % CLAIMS.length), 6000)
    return () => window.clearInterval(timer)
  }, [still])
  return (
    <div {...layer("Hero", "stack")} dir={lang === "ur" ? "rtl" : undefined} className="flex flex-1 flex-col items-stretch lg:mx-auto lg:w-[600px] lg:justify-center">
      <div {...layer("Photo", "image")} className="relative size-24 overflow-hidden rounded-full bg-[#dfe6ff]">
        <Image src="/images/sameer-portrait.png" alt="Sameer Ahmed" fill priority sizes="96px" className="origin-[50%_8%] scale-[1.35] object-cover object-top" />
      </div>
      <h1 {...layer("Hello", "text")} className="mt-6 text-[clamp(32px,9vw,42px)] leading-tight font-medium tracking-[-0.035em]">
        <Say words={SAYS.hey} lang={lang} />{" "}
        <Menu
          label={`Name: ${name}`}
          choices={[...NAMES.map((one) => ({ label: one, picked: one === name, onPick: () => setName(one) })), { label: "Colleague", picked: name === "your next colleague", onPick: () => setName("your next colleague"), apart: true }]}
          className="inline-flex items-center gap-1 border-b-2 border-dashed border-(--mute)/60 leading-tight"
        >
          {name}
          <Icon name="down" size={18} className="text-(--mute)" />
        </Menu>
        .
      </h1>
      <p {...layer("Currently at", "stack")} className="mt-4 flex items-center gap-3 text-[15px] text-(--mute)">
        <Say words={SAYS.currently} lang={lang} />
        <span {...layer("Chip / Backtech", "component")} dir="ltr" className="inline-flex items-center gap-2 rounded-lg border border-(--line) px-3 py-1.5 font-medium text-(--ink)">
          <span className="size-2.5 rounded-[3px] bg-[#0038ff]" />
          Backtech
        </span>
      </p>
      <p {...layer("Claim", "text")} className="mt-8 min-h-[2lh] text-[22px] leading-snug font-medium tracking-[-0.015em] lg:min-h-0">
        <span key={`${claim}${lang}`} className="v2-claim block">
          <Say words={CLAIMS[claim]} lang={lang} />
        </span>
      </p>
      <p {...layer("Bio", "text")} className="mt-4 text-[17px] leading-relaxed text-(--mute)">
        <Say words={SAYS.bio} lang={lang} />
      </p>
      <p {...layer("How", "text")} className="mt-3 text-[17px] leading-relaxed text-(--mute)">
        <Say words={SAYS.how} lang={lang} />
      </p>
      <div {...layer("Buttons", "stack")} className="mt-8 flex flex-col gap-3 sm:grid sm:w-fit sm:grid-cols-2">
        <a {...layer("Button / Primary", "instance")} href="#projects" className={DARK}>
          <Say words={SAYS.work} lang={lang} />
        </a>
        <a {...layer("Button / Secondary", "instance")} href="#about" className={LIGHT}>
          <Say words={SAYS.me} lang={lang} />
        </a>
        <Portfolios lang={lang} />
      </div>
      <Footer />
    </div>
  )
}

/** The cover of a project: a photo fills it, a poster or a logo stays whole. */
export function Cover({ shown, sizes, first }: { shown: Shown; sizes: string; first?: boolean }) {
  const photo = shown.photos[0]
  return <Image src={largeSrc(photo.id)} alt="" fill sizes={sizes} priority={first} className={photo.width > photo.height ? "object-cover" : "object-contain"} />
}

/** The first projects are shown large, the rest in a list under them. */
const LARGE = 2
/** The name turns blue with the pointer anywhere on the project. */
const BLUE = " transition-colors group-hover:text-(--blue) group-focus-visible:text-(--blue)"

export function ProjectsPage({ lang, projects, onOpen, hello }: { lang: Lang; projects: Shown[]; onOpen: (at: number) => void; hello: React.ReactNode }) {
  const kind = ({ kind, year }: Shown) => (
    <>
      <Say words={kind} lang={lang} />
      {year && ` · ${year}`}
    </>
  )
  return (
    <>
      <header {...layer("Header", "stack")} dir={lang === "ur" ? "rtl" : undefined} className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <h1 {...layer("Title", "text")} className="text-[clamp(36px,10vw,46px)] leading-tight font-semibold tracking-[-0.035em]">
          <Say words={SAYS.projects} lang={lang} />
        </h1>
        <p {...layer("Question", "text")} className="flex items-center gap-2 text-[16px] text-(--mute)">
          <Say words={SAYS.mind} lang={lang} /> {hello}
        </p>
      </header>
      <ul {...layer("Latest", "stack")} className="mt-8 grid gap-7 lg:grid-cols-2 lg:gap-5">
        {projects.slice(0, LARGE).map((shown, i) => (
          <li key={shown.id}>
            <button {...layer(shown.name, "frame")} type="button" onClick={() => onOpen(i)} className="group block w-full text-left">
              <span style={{ backgroundColor: shown.paper }} className="relative block aspect-[2/1] overflow-hidden rounded-lg border border-(--line) max-lg:aspect-[4/3]">
                <span className="absolute inset-0 transition-transform duration-500 group-hover:scale-[1.03]">
                  <Cover shown={shown} sizes="(min-width: 1024px) 460px, 90vw" first />
                </span>
              </span>
              <span className="mt-3 flex flex-col gap-0.5 lg:flex-row lg:items-baseline lg:justify-between">
                <span className={"text-[17px] font-semibold" + BLUE}>{shown.name}</span>
                <span className="text-[14px] text-(--mute)">{kind(shown)}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <ul {...layer("More projects", "stack")} className="-mx-3 mt-8 border-t border-(--line) lg:mt-9">
        {projects.slice(LARGE).map((shown, i) => (
          <li key={shown.id} className="border-b border-(--line)">
            <button
              {...layer(shown.name, "frame")}
              type="button"
              onClick={() => onOpen(i + LARGE)}
              className="group grid w-full grid-cols-[84px_1fr_20px] items-center gap-x-4 px-3 py-2.5 text-left transition-colors hover:bg-(--soft) lg:grid-cols-[84px_1fr_270px_20px] lg:gap-x-5 lg:py-1.5"
            >
              <span style={{ backgroundColor: shown.paper }} className="relative block aspect-[8/5] overflow-hidden rounded-md border border-(--line) max-lg:row-span-2">
                <Cover shown={shown} sizes="140px" />
              </span>
              <span className={"text-[17px] leading-snug font-semibold max-lg:self-end" + BLUE}>{shown.name}</span>
              <span className="text-[14px] text-(--mute) max-lg:col-start-2 max-lg:self-start">{kind(shown)}</span>
              <Icon name="out" size={20} className="text-(--mute) transition-colors group-hover:text-(--blue) max-lg:col-start-3 max-lg:row-span-2 max-lg:row-start-1" />
            </button>
          </li>
        ))}
      </ul>
      <Footer />
    </>
  )
}

/** One job or school, on the line of the years. */
function Entry({ years, title, at, now }: { years: string; title: React.ReactNode; at: string; now?: boolean }) {
  return (
    <li {...layer(at.split(" · ")[0], "instance")} className="relative border-l border-(--line) pb-5 pl-5 last:pb-1">
      <span className={`absolute top-1 -left-[5px] size-2.5 rounded-full border-2 ${now ? "border-[#0038ff] bg-[#0038ff]" : "border-(--mute) bg-(--frame)"}`} />
      <span className="block text-[13px] text-(--mute)">{years}</span>
      <span className="block text-[17px] leading-snug font-semibold tracking-[-0.01em]">{title}</span>
      <span className="mt-0.5 block text-[14px] text-(--mute)">{at}</span>
    </li>
  )
}

export function AboutPage({ lang, projects, onOpen }: { lang: Lang; projects: Shown[]; onOpen: (at: number) => void }) {
  const at = Math.max(
    0,
    projects.findIndex(({ id }) => id === "adventure-of-indus")
  )
  const latest = projects[at]
  return (
    <>
      <header {...layer("Header", "stack")} className="flex flex-col gap-6 border-b border-(--line) pb-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4">
          <div {...layer("Avatar", "image")} className="relative size-16 overflow-hidden rounded-full bg-[#dfe6ff]">
            <Image src="/images/sameer-portrait.png" alt="" fill sizes="64px" className="origin-[50%_8%] scale-[1.35] object-cover object-top" />
          </div>
          <h1 {...layer("Title", "text")} className="text-[clamp(36px,10vw,46px)] leading-tight font-semibold tracking-[-0.035em]">
            <Say words={SAYS.about} lang={lang} />
          </h1>
        </div>
        <div {...layer("Get in touch", "stack")} className="flex flex-wrap gap-2.5 lg:max-w-[700px] lg:justify-end">
          <a {...layer("Button / CV", "instance")} href={CV} download className={DARK}>
            <Icon name="download" size={16} />
            <Say words={SAYS.cv} lang={lang} />
          </a>
          <a {...layer("Button / LinkedIn", "instance")} href={LINKEDIN} target="_blank" rel="noreferrer" className={LIGHT}>
            LinkedIn
          </a>
          <Portfolios lang={lang} />
        </div>
      </header>
      <div className="mt-8 grid gap-10 lg:grid-cols-[340px_300px_1fr] lg:gap-9">
        <section {...layer("Experience", "stack")}>
          <h2 className={SMALL}>
            <Say words={SAYS.experience} lang={lang} />
          </h2>
          <ul className="mt-4 ml-1.5">
            {WORKED.map(({ from, to, role, at }) => (
              <Entry key={from} years={`${from} – ${to ?? (lang === "ur" ? "اب تک" : "now")}`} title={<Say words={role} lang={lang} />} at={at} now={!to} />
            ))}
          </ul>
        </section>
        <div className="flex flex-col gap-8">
          <section {...layer("Education", "stack")}>
            <h2 className={SMALL}>
              <Say words={SAYS.education} lang={lang} />
            </h2>
            <ul className="mt-4 ml-1.5">
              {LEARNED.map(({ from, to, what, at }) => (
                <Entry key={from} years={`${from} – ${to}`} title={<Say words={what} lang={lang} />} at={at} />
              ))}
            </ul>
          </section>
          <section {...layer("Certificates", "stack")}>
            <h2 className={SMALL}>
              <Say words={SAYS.certificates} lang={lang} />
            </h2>
            <ul className="mt-3 space-y-2.5">
              {CERTIFICATES.map(({ title, org, year }) => (
                <li key={title} {...layer(org, "text")} className="text-[14px] leading-snug">
                  <span className="font-medium">{title}</span>
                  <span className="block text-[13px] text-(--mute)">
                    {org} · {year}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <div className="flex flex-col gap-8">
          {latest && (
            <section {...layer("Final year project", "stack")}>
              <h2 className={SMALL}>
                <Say words={SAYS.latest} lang={lang} />
              </h2>
              <button {...layer(latest.name, "instance")} type="button" onClick={() => onOpen(at)} className="mt-4 block w-full rounded-xl border border-(--line) p-2 text-left transition-colors hover:bg-(--soft)">
                <span style={{ backgroundColor: latest.paper }} className="relative block aspect-[16/10] overflow-hidden rounded-lg">
                  <Cover shown={latest} sizes="(min-width: 1024px) 240px, 90vw" />
                </span>
                <span className="block px-1.5 pt-3 pb-1.5">
                  <span className="block text-[16px] font-semibold">{latest.name}</span>
                  <span className="block text-[13px] text-(--mute)">
                    <Say words={latest.kind} lang={lang} /> · {latest.year}
                  </span>
                  <span className="mt-1.5 inline-block text-[13px] font-medium underline underline-offset-3">
                    <Say words={SAYS.open} lang={lang} />
                  </span>
                </span>
              </button>
              <a href="#projects" className="mt-3 inline-flex min-h-8 items-center text-[14px] font-semibold hover:underline">
                <Say words={SAYS.all} lang={lang} />
              </a>
            </section>
          )}
          <section {...layer("Tools", "stack")}>
            <h2 className={SMALL}>
              <Say words={SAYS.tools} lang={lang} />
            </h2>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {TOOLS.map((tool) => (
                <li key={tool} className="rounded-md bg-(--soft) px-2.5 py-1 text-[14px] font-medium">
                  {tool}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
      {/* On the canvas these are comments. */}
      <section className="mt-10 lg:hidden">
        <h2 className={SMALL}>
          <Say words={SAYS.reviews} lang={lang} />
        </h2>
        <ul className="mt-4 space-y-6">
          {[...TEAM_QUOTES, ...CLIENT_QUOTES].map(({ words, by, role, source }) => (
            <li key={by}>
              <blockquote className="text-[16px] leading-relaxed">“{words}”</blockquote>
              <p className="mt-2 text-[14px] text-(--mute)">
                <span className="font-medium text-(--ink)">{by}</span> · {role} · {source}
              </p>
            </li>
          ))}
        </ul>
      </section>
      <Footer />
    </>
  )
}

/** Leftovers around the pages: tries, parts and older work, as in any real file. */
export function Scraps({ page, photos }: { page: string; photos: GalleryPhoto[] }) {
  const art = (start: string, name: string, place: React.CSSProperties, width: number) => {
    const photo = photos.find(({ id }) => id.startsWith(start))
    return (
      photo && (
        <div key={start} {...layer(name, "image")} style={{ ...place, width }} className="absolute border-[7px] border-white bg-white shadow-[0_10px_28px_-12px_rgb(0_0_0/0.4)]">
          <Image src={largeSrc(photo.id)} alt="" width={photo.width} height={photo.height} sizes={`${width}px`} draggable={false} className="block h-auto w-full" />
        </div>
      )
    )
  }
  const face = (look: string) => (
    <div className={`relative overflow-hidden bg-[#dfe6ff] ${look}`}>
      <Image src="/images/sameer-portrait.png" alt="" fill sizes="120px" className="origin-[50%_8%] scale-[1.35] object-cover object-top" />
    </div>
  )
  const name = "text-[13px] text-(--mute)"
  return (
    <div aria-hidden="true" className="hidden lg:block">
      {page === "home" && (
        <>
          <div {...layer("Frame 12", "frame")} style={{ left: -430, top: 30 }} className="absolute">
            <p className={name}>Frame 12</p>
            <div className="mt-2 flex items-end gap-3">
              {face("size-12 rounded-full")}
              {face("size-18 rounded-full")}
              {face("size-18 rounded-lg")}
            </div>
          </div>
          <div {...layer("Title tries", "text")} style={{ left: -470, top: 210 }} className="absolute w-80 text-[32px] leading-tight whitespace-nowrap">
            <p className={name}>Title</p>
            <p className="font-serif text-(--mute) line-through">I’m Sameer Ahmed</p>
            <p className="font-mono text-[27px] text-(--mute) line-through">I’m Sameer Ahmed</p>
            <p className="font-semibold tracking-[-0.03em]">I’m Sameer Ahmed</p>
          </div>
          {art("1894f5fb", "Tower Market", { left: -330, top: 420, rotate: "-4deg" }, 230)}
          <div {...layer("Type", "text")} style={{ left: -120, top: 830 }} className="absolute">
            <p className={name}>Inter</p>
            <p className="text-[130px] leading-none font-semibold tracking-[-0.05em]">Aa</p>
          </div>
          <div {...layer("Button", "component")} style={{ left: 1170, top: 330 }} className="absolute flex flex-col items-start gap-2 text-[14px] font-semibold whitespace-nowrap">
            <p className="text-[13px] font-normal text-(--component)">Button</p>
            <span className="rounded-lg bg-(--ink) px-4 py-2.5 text-(--frame)">See my work</span>
            <span className="rounded-lg bg-[#0038ff] px-4 py-2.5 text-white">See my work</span>
            <span className="rounded-lg border border-(--mute) px-4 py-2.5">See my work</span>
            <span className="rounded-lg bg-(--soft) px-4 py-2.5 text-(--mute)">See my work</span>
          </div>
          <div {...layer("Colours", "frame")} style={{ left: 1370, top: 350 }} className="absolute">
            <p className={name}>Colours</p>
            <div className="mt-2 flex gap-2">
              {["#0038ff", "#fbc926", "#e8442e", "#1b1b1f", "#f2f2f2"].map((color) => (
                <span key={color} style={{ backgroundColor: color }} className="size-8 rounded-full border border-black/10" />
              ))}
            </div>
          </div>
          <div {...layer("To do", "text")} style={{ left: 1180, top: 30, rotate: "3deg" }} className="absolute w-56 bg-[#ffe97a] p-5 text-[15px] leading-relaxed text-[#3b3410] shadow-[0_10px_24px_-14px_rgb(0_0_0/0.5)]">
            <p className="line-through">new photo</p>
            <p className="line-through">fix the headline</p>
            <p>less text, more work</p>
            <p>check it on a phone. again.</p>
          </div>
          {art("18b0af49", "Self portrait", { left: 1190, top: 620, rotate: "4deg" }, 220)}
          {art("8d647572", "Laptop, chai, charpai", { left: 620, top: 870, rotate: "-2deg" }, 210)}
        </>
      )}
      {page === "projects" && (
        <>
          {art("e22693c7", "Tree of hearts", { left: -290, top: 60, rotate: "-5deg" }, 200)}
          {art("64dcf1c1", "Queen’s Gambit", { left: -270, top: 430, rotate: "4deg" }, 180)}
          {art("4d8284ec", "Farm eggs", { left: 1160, top: 40, rotate: "4deg" }, 210)}
          <div {...layer("Description", "text")} style={{ left: 1170, top: 330 }} className="absolute w-64 text-[15px] leading-relaxed">
            <p className={name}>Description</p>
            <p className="mt-1 font-semibold">Only screens on this page.</p>
            <p className="text-(--mute)">Logos, posters and print are in the graphic portfolio.</p>
          </div>
          {art("d7e16b83", "Singer at dusk", { left: 1180, top: 500, rotate: "-3deg" }, 200)}
        </>
      )}
      {page === "about" && (
        <>
          {art("b25e1b7b", "Sufi queen", { left: -330, top: 80, rotate: "-4deg" }, 250)}
          <div {...layer("Frame 40", "frame")} style={{ left: -310, top: 400 }} className="absolute">
            <p className={name}>Round or square?</p>
            <div className="mt-2 flex gap-3">
              {face("size-22 rounded-full")}
              {face("size-22 rounded-lg")}
            </div>
          </div>
          {art("e58a06d7", "App icon", { left: 1170, top: 60, rotate: "5deg" }, 180)}
          {art("c94ae3e4", "Sindh, folded", { left: 1160, top: 380, rotate: "-3deg" }, 290)}
        </>
      )}
    </div>
  )
}
