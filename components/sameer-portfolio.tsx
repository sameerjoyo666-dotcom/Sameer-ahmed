"use client"

import * as React from "react"
import { MacTopDock } from "@/components/mac-dock"
import { EmojiHeadline } from "@/components/emoji-headline"
import { CodeCta } from "@/components/code-cta"
import { EdgeGlow } from "@/components/edge-glow"
import { ContactLine } from "@/components/contact-line"
import { WorkBio } from "@/components/work-bio"
import { PhotoGlobe } from "@/components/photo-globe"
import { SheepMap } from "@/components/sheep-map"
import type { GalleryPhoto } from "@/lib/gallery-types"
import { SpiderThief } from "@/components/spider-thief"
import { SameerHangingCard } from "@/components/sameer-hanging-card"
import { GlobeIcon } from "@/components/icons/globe-icon"
import { FileTextIcon } from "@/components/icons/file-text-icon"

const WORKS = [
  { title: "Silk Crafts SaaS platform", client: "Silk Crafts Inc · Remote", period: "2023 – 2024" },
  { title: "Chalo mobile app and website", client: "Chalo Technologies Pvt.", period: "2025 – 2026" },
  { title: "Campaigns for US brands", client: "Backtech · The Paleta Bar · Prepaid Recon", period: "2026 – Present" },
  { title: "Adventure of Indus, a 2D Unity game", client: "Final-year project · University of Sindh", period: "2025" },
  { title: "Logos, visual identities and packaging", client: "Great View LLC · Purelane · MedPlus · My Gulf", period: "2020 – 2024" },
  { title: "NGO campaigns and agency print", client: "DES Pakistan · Indus Advertising", period: "2019 – 2023" },
]

const CAPABILITIES = [
  { num: "01", title: "Brand identity", desc: "Great View, Purelane, MedPlus and My Gulf." },
  { num: "02", title: "Logo design", desc: "Wordmarks and symbols that still read at small sizes." },
  { num: "03", title: "Packaging", desc: "Labels and pack structure for retail." },
  { num: "04", title: "Social media", desc: "Campaign posts, paid Meta ads and content calendars." },
  { num: "05", title: "Website and product UI", desc: "200+ screens for Silk Crafts, 60+ for the Chalo app." },
  { num: "06", title: "Print", desc: "Menus, brochures, event material and vinyl, ready for press." },
  { num: "07", title: "Motion graphics", desc: "Splash animations in Lottie/JSON, and video editing." },
  { num: "08", title: "Character design", desc: "Original characters and illustrations." },
  { num: "09", title: "Storyboarding", desc: "Launch reels, ads and interactive flows." },
  { num: "10", title: "Game art and UI", desc: "2D environments, props and HUDs in Unity." },
  { num: "11", title: "AI coding tools", desc: "I used them to build the Chalo website." },
]

const EXPERIENCE = [
  {
    period: "2026 – PRESENT",
    role: "Graphic Designer & Video Editor",
    company: "Backtech · Onsite (USA Brands)",
    detail:
      "I design for three US brands: Prepaid Recon, The Paleta Bar in Houston, and Backtech itself. The work is event print, social campaigns, outbound marketing and website UX audits.",
  },
  {
    period: "2025 – 2026",
    role: "Social Media Manager & UI/UX Designer",
    company: "Chalo Technologies Pvt. · Onsite",
    detail:
      "I designed the Chalo mobile app from scratch, more than 60 screens, and tested it with users. I also made its splash animations, built the website with AI coding tools, and ran the billboards and paid Meta ads.",
  },
  {
    period: "2023 – 2024",
    role: "UI/UX Product Designer",
    company: "Silk Crafts Inc · Remote",
    detail:
      "I designed more than 200 screens for a SaaS platform on web, iOS and Android, and made its onboarding clearer. The apps follow Material Design and Apple's guidelines.",
  },
  {
    period: "2022 – 2023",
    role: "Senior Graphic Designer",
    company: "DES Pakistan (NGO) · Onsite",
    detail:
      "I made the graphics for more than five national campaign events: logos, badges, shirts, letterheads and everything digital.",
  },
  {
    period: "2020 – 2021",
    role: "Print Designer",
    company: "My Gulf Printing · Freelance",
    detail:
      "I designed logos, brand guidelines, menus, brochures and social posts for more than ten clients.",
  },
  {
    period: "2019 – 2020",
    role: "Junior Graphics Designer",
    company: "Indus Advertising Agency · Remote",
    detail:
      "I made menus, business cards and promotional print, usually on short agency deadlines.",
  },
]

const SERVICES = [
  { num: "01", title: "Brand identity", desc: "A logo, colours, type and the guidelines to use them." },
  { num: "02", title: "Logo design", desc: "A wordmark, a symbol, or both." },
  { num: "03", title: "Social media design", desc: "Campaign posts and Meta ad sets." },
  { num: "04", title: "Packaging design", desc: "Labels and packs for shop shelves." },
  { num: "05", title: "Website and app UI", desc: "Responsive screens, tested with users." },
  { num: "06", title: "Print design", desc: "Event material, billboards and vinyl wraps, ready for press." },
  { num: "07", title: "Pitch decks", desc: "Slides that explain your idea in order, one point at a time." },
  { num: "08", title: "Company profiles", desc: "A document that says who you are and what you do." },
  { num: "09", title: "Creative direction", desc: "One look for the whole campaign, from concept to launch." },
  { num: "10", title: "Illustration", desc: "Editorial art and characters." },
  { num: "11", title: "Motion", desc: "Splash screens, small interface animations and video edits." },
  { num: "12", title: "Prototypes", desc: "Working prototypes, built with AI coding tools." },
]

const CERTIFICATES = [
  { year: "2024", title: "Foundations of User Experience (UX) Design", org: "Google" },
  { year: "2023", title: "Aesthetics of Editing", org: "ITeachStuff" },
  { year: "2021", title: "Specialization in Graphics Designing", org: "CalArts" },
  { year: "2021", title: "Flutter Application Development", org: "NAVTECH · MIT" },
  { year: "2020", title: "Graphics Designer Training", org: "DigiSkills" },
]

const HEADLINE = ["Hello! I'm", "Sameer Ahmed."]

/** Where the hero button goes. */
const DETAILED_PORTFOLIO =
  "https://www.figma.com/design/DOm60Q1yfPUDrlbDcDEImH/Sameer-s-Portfolio?node-id=0-1&t=FbVVg8LZ4UlA7agW-1"

export function SameerPortfolio({ photos }: { photos: GalleryPhoto[] }) {
  const [activeNav, setActiveNav] = React.useState("about")

  return (
    <div className="relative min-h-screen bg-[#F5F6FA] text-[#111216] selection:bg-[#0038FF] selection:text-white">
      {/* macOS-style top floating magnification dock */}
      <MacTopDock activeSection={activeNav} onNavigate={setActiveNav} />

      {/* Rest on any small piece for 1.5s and the spider takes it (rules in spider-pieces.ts) */}
      <SpiderThief />

      {/* Neon outline round the window */}
      <EdgeGlow />

      {/* HERO — hover the headline to turn letters into emoji; profile card on the right */}
      <section
        id="top"
        className="flex items-center overflow-hidden bg-white pt-28 pb-14 sm:pt-32 sm:pb-20 lg:min-h-svh lg:pt-24 lg:pb-12"
      >
        <div className="mx-auto flex w-full max-w-[1220px] flex-col gap-12 px-5 sm:px-10 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <div className="lg:min-w-0 lg:flex-1">
            <EmojiHeadline
              lines={HEADLINE}
              data-spider="letters"
              className="headline-serif text-[12vw] text-[#111216] sm:text-[11vw] lg:text-[min(7.2vw,100px)]"
            />
            <div className="mt-7 sm:mt-9">
              <CodeCta href={DETAILED_PORTFOLIO} label="Visit detailed portfolio" />
            </div>
          </div>
          <div data-spider className="flex shrink-0 justify-center">
            <SameerHangingCard cordLength={52} />
          </div>
        </div>
      </section>

      {/* FIGMA SIGNATURE PORTFOLIO BANNER */}
      <div className="relative overflow-hidden border-y border-black/[0.06] bg-white py-10 sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-[8%] h-72 w-72 -translate-y-1/2 rounded-full bg-[#0038FF]/[0.10] blur-[95px]"
        />
        <div className="relative mx-auto flex max-w-[1220px] flex-col items-center justify-center px-6 text-center select-none">
          <span className="font-serif text-[20px] italic tracking-wide text-[#111216]/80 sm:text-[24px]">
            Client work
          </span>
          <div data-spider className="relative mt-1 leading-[0.88] font-black tracking-[-0.04em] uppercase">
            <span
              aria-hidden="true"
              className="block text-[44px] text-transparent sm:text-[78px] lg:text-[98px]"
              style={{ WebkitTextStroke: "1px rgba(17,18,22,0.18)" }}
            >
              PORTFOLIO
            </span>
            <span className="relative -mt-3 block text-[46px] text-[#0038FF] sm:-mt-5 sm:text-[82px] lg:-mt-7 lg:text-[104px]">
              PORTFOLIO
            </span>
          </div>
        </div>
      </div>

      {/* SECTION 1: WORK — a bio that rewrites itself on the left, projects on the right */}
      <section
        id="works"
        aria-label="Selected work"
        className="bg-[#F5F6FA] scroll-mt-6 py-14 sm:scroll-mt-0 sm:py-24"
      >
        <div className="mx-auto grid max-w-[1220px] grid-cols-1 gap-6 px-3 sm:px-10 lg:grid-cols-2 lg:gap-10">
          <WorkBio />
          <ul className="flex flex-col justify-between divide-y divide-black/[0.08] px-2 sm:px-0">
            {WORKS.map((work) => (
              <li
                key={work.title}
                data-spider="group"
                className="flex flex-1 items-center justify-between gap-4 py-3.5"
              >
                <div>
                  <h3 className="text-[16px] leading-snug font-semibold tracking-[-0.01em] text-[#111216]">
                    {work.title}
                  </h3>
                  <p className="mt-0.5 text-[13px] text-[#475569]">{work.client}</p>
                </div>
                <span className="shrink-0 text-[12px] font-medium text-[#566377]">{work.period}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* PHOTO GLOBE: images are managed at /admin; hidden on the live site until there are some */}
      {(photos.length > 0 || process.env.NODE_ENV === "development") && (
        <PhotoGlobe photos={photos} />
      )}

      {/* SECTION 2: CAPABILITIES & CERTIFICATIONS */}
      <section
        id="capabilities"
        className="border-t border-black/[0.06] bg-white scroll-mt-6 py-14 sm:scroll-mt-0 sm:py-24"
      >
        <div className="mx-auto max-w-[1220px] px-5 sm:px-10">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <h2 className="text-[clamp(28px,8.4vw,32px)] font-bold tracking-[-0.03em] leading-[1.15] text-[#111216] sm:text-[42px]">
                What I can do
              </h2>
            </div>
            <p className="max-w-[360px] text-[13.5px] leading-relaxed text-[#475569]">
              Mostly brand, print and product UI. Also motion, characters and one 2D
              game.
            </p>
          </div>

          {/* 11 numbered rows from Figma */}
          <div className="mt-7 divide-y sm:mt-10 divide-black/[0.07] border-y border-black/[0.07]">
            {CAPABILITIES.map((cap) => (
              <div
                key={cap.num}
                data-spider="group"
                className="group grid grid-cols-[2rem_1fr] items-baseline gap-x-2 gap-y-1 py-3.5 sm:gap-2 sm:py-4 transition-colors hover:bg-black/[0.02] sm:grid-cols-12 sm:items-center sm:px-3"
              >
                <span className="text-[11px] font-semibold tracking-[0.14em] text-[#0038FF] sm:col-span-2">
                  {cap.num}
                </span>
                <span className="text-[16px] font-semibold text-[#111216] transition-transform duration-200 group-hover:translate-x-1 sm:col-span-4">
                  {cap.title}
                </span>
                <span className="col-start-2 text-[13.5px] text-[#475569] sm:col-span-6 sm:col-start-auto">
                  {cap.desc}
                </span>
              </div>
            ))}
          </div>

          {/* Education & Certificates row from CV */}
          <div className="mt-10 grid grid-cols-1 gap-4 sm:mt-14 sm:gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-black/[0.08] bg-white shadow-[0_10px_30px_-18px_rgba(15,23,42,0.25)] p-5 sm:p-6 lg:col-span-5" data-spider="group">
              <div className="flex items-center gap-2 text-[10.5px] font-semibold tracking-[0.16em] text-[#0038FF] uppercase">
                <GlobeIcon size={15} color="#0038FF" trigger="hover" />
                <span>Education and languages</span>
              </div>
              <div className="mt-4 space-y-4">
                <div>
                  <div className="text-[11px] font-semibold text-[#566377]">
                    2022 – 2025
                  </div>
                  <div className="mt-0.5 text-[16px] font-semibold text-[#111216]">
                    Communication Design
                  </div>
                  <div className="text-[13px] text-[#475569]">
                    University of Sindh, Jamshoro
                  </div>
                </div>
                <div className="border-t border-black/[0.07] pt-3">
                  <div className="text-[11px] font-semibold text-[#566377]">
                    2019 – 2021
                  </div>
                  <div className="mt-0.5 text-[15px] font-medium text-[#111216]">
                    Intermediate
                  </div>
                  <div className="text-[13px] text-[#475569]">
                    Govt. Boys Higher Secondary School, Sann
                  </div>
                </div>
                <div className="border-t border-black/[0.07] pt-3 text-[12.5px] text-[#334155]">
                  Languages:{" "}
                  <span className="font-semibold text-[#111216]">English · Urdu</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-black/[0.08] bg-white shadow-[0_10px_30px_-18px_rgba(15,23,42,0.25)] p-5 sm:p-6 lg:col-span-7">
              <div className="flex items-center gap-2 text-[10.5px] font-semibold tracking-[0.16em] text-[#047857] uppercase">
                <FileTextIcon size={15} color="#047857" trigger="hover" />
                <span>Certificates</span>
              </div>
              <div className="mt-4 divide-y divide-black/[0.06]">
                {CERTIFICATES.map((cert) => (
                  <div
                    key={cert.title}
                    data-spider="group"
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <div>
                      <div className="text-[13.5px] font-medium text-[#111216]">
                        {cert.title}
                      </div>
                      <div className="text-[12px] text-[#566377]">{cert.org}</div>
                    </div>
                    <span className="shrink-0 rounded-full border border-black/10 bg-black/[0.04] px-2.5 py-0.5 text-[11px] font-semibold text-[#334155]">
                      {cert.year}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: CAREER TIMELINE */}
      <section
        id="experience"
        className="border-t border-black/[0.06] bg-[#F5F6FA] scroll-mt-6 py-14 sm:scroll-mt-0 sm:py-24"
      >
        <div className="mx-auto grid max-w-[1220px] grid-cols-1 gap-8 px-5 sm:gap-10 sm:px-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <h2 className="text-[clamp(28px,8.4vw,32px)] font-bold tracking-[-0.03em] leading-[1.15] text-[#111216] sm:text-[40px]">
                Where I&apos;ve worked
              </h2>
              <p className="mt-3 text-[13.5px] leading-relaxed text-[#475569]">
                I started in agency print in 2019. Since then I&apos;ve moved into SaaS
                products, mobile apps and work for US brands.
              </p>
            </div>
          </div>

          <div className="relative space-y-8 border-l border-black/[0.1] pl-7 lg:col-span-8">
            {EXPERIENCE.map((item) => (
              <div key={item.period + item.role} data-spider="group" className="relative">
                <span
                  data-spider
                  aria-hidden="true"
                  className="absolute -left-[33px] top-1.5 flex h-3 w-3 items-center justify-center rounded-full border border-[#0038FF] bg-[#F5F6FA]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#0038FF]" />
                </span>
                <div className="text-[10.5px] font-semibold tracking-[0.15em] text-[#0038FF] uppercase">
                  {item.period}
                </div>
                <h3 className="mt-1 text-[19px] font-semibold text-[#111216]">
                  {item.role}
                </h3>
                <div className="text-[12.5px] font-medium text-[#475569]">
                  {item.company}
                </div>
                <p className="mt-2.5 text-[13.5px] leading-[1.6] text-[#475569]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BRANDS: each sheep is a client; draw a loop on the grass to add one */}
      <section
        id="brands"
        aria-labelledby="brands-title"
        className="border-t border-black/[0.06] bg-[#F0EAE0] scroll-mt-6 py-14 sm:scroll-mt-0 sm:py-24"
      >
        <div className="mx-auto max-w-[1220px] sm:px-10">
          <div className="flex flex-col justify-between gap-4 px-5 sm:px-0 md:flex-row md:items-end">
            <h2
              id="brands-title"
              className="max-w-[560px] text-[clamp(28px,8.4vw,32px)] font-bold tracking-[-0.03em] leading-[1.12] text-[#111216] sm:text-[42px]"
            >
              Brands I&apos;ve looked after.
            </h2>
            <p className="max-w-[360px] text-[13.5px] leading-relaxed text-[#475569]">
              Every sheep is a brand I&apos;ve worked on. Pick one to meet it.
              <span className="hidden pointer-fine:inline"> Draw a loop on the grass to add yours.</span>
            </p>
          </div>
          <div className="mt-4 sm:mt-2">
            <SheepMap />
          </div>
        </div>
      </section>

      {/* SECTION 4: SERVICES GRID */}
      <section
        id="services"
        className="border-t border-black/[0.06] bg-white scroll-mt-6 py-14 sm:scroll-mt-0 sm:py-24"
      >
        <div className="mx-auto max-w-[1220px] px-5 sm:px-10">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <h2 className="max-w-[540px] text-[clamp(28px,8.4vw,32px)] font-bold tracking-[-0.03em] leading-[1.12] text-[#111216] sm:text-[42px]">
                What you can hire me for
              </h2>
            </div>
            <p className="max-w-[340px] text-[13.5px] leading-relaxed text-[#475569]">
              Press any of these to email me about it. If your project isn&apos;t on the
              list, ask anyway.
            </p>
          </div>

          <div className="mt-7 grid grid-cols-1 border-t border-l sm:mt-10 border-black/[0.08] sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((svc) => (
              <div
                key={svc.num}
                data-spider="group"
                className="group grid grid-cols-[1fr_auto] items-center gap-x-3 border-r border-b border-black/[0.08] bg-white px-4 pt-2 pb-4 sm:flex sm:flex-col sm:items-stretch sm:p-6 transition-colors hover:bg-[#F3F6FF]"
              >
                <span className="hidden text-[10.5px] font-semibold tracking-[0.14em] text-[#566377] sm:block">
                  {svc.num}
                </span>
                <h3 className="text-[16px] font-semibold sm:mt-3 sm:text-[17px] text-[#111216]">
                  {svc.title}
                </h3>
                <p className="order-last col-span-2 text-[13.5px] leading-relaxed sm:order-none sm:mt-2 sm:text-[13px] text-[#475569]">
                  {svc.desc}
                </p>
                <a
                  href={`mailto:sameerahmednasrullah@gmail.com?subject=${encodeURIComponent(
                    `Project Inquiry: ${svc.title}`
                  )}`}
                  className="inline-flex min-h-11 items-center gap-1.5 text-[10.5px] sm:mt-6 sm:min-h-0 font-semibold tracking-[0.14em] text-[#0038FF] uppercase transition-colors group-hover:text-[#111216]"
                >
                  <span>Email me</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5: CONTACT LINE — hover an icon to highlight its part of the address */}
      <section
        id="contact"
        aria-label="Contact"
        className="border-t border-black/[0.06] bg-white"
      >
        <ContactLine />
      </section>

      {/* ELECTRIC BLUE THANK YOU FOOTER */}
      <footer
        className="relative overflow-hidden bg-[#0038FF] px-5 pt-14 pb-10 sm:pb-12 text-white sm:px-10 sm:pt-14"
      >
        <div className="mx-auto max-w-[1220px]">
          <div className="flex flex-col justify-between gap-5 border-b border-white/20 pb-8 sm:gap-8 sm:pb-12 md:flex-row md:items-end">
            <div>
              <a
                href="mailto:sameerahmednasrullah@gmail.com"
                className="inline-flex min-h-11 items-center text-[14px] font-medium text-white/90 hover:text-white hover:underline sm:min-h-0 sm:text-[13px]"
              >
                Email me about your project
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-[14px] sm:text-[13px] font-medium text-white/90">
              <a
                href="tel:+923480349491"
                className="inline-flex min-h-11 items-center hover:text-white hover:underline sm:min-h-0"
              >
                +92 3480349491
              </a>
              <a
                href="https://www.linkedin.com/in/sameerahmednasurllah"
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center hover:text-white hover:underline sm:min-h-0"
              >
                LinkedIn ↗
              </a>
              <span className="text-white/85">Karachi, Sindh</span>
            </div>
          </div>

          <div className="pt-10 text-center">
            <div className="text-[12.8vw] font-black tracking-[0.04em] leading-none whitespace-nowrap text-white uppercase lg:text-[138px]">
              THANK YOU
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
