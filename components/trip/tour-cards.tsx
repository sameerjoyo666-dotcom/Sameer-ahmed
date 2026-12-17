import { CAPABILITIES, CERTIFICATES, CLIENT_QUOTES, EXPERIENCE, LINKEDIN, MODEL_CREDITS, TEAM_QUOTES, type Quote } from "@/components/trip/content"
import type { TourCard } from "@/components/trip/shop-tour"

const EMAIL = "sameerahmednasrullah@gmail.com"

const LINK = "inline-flex min-h-11 items-center font-medium text-[#111216] hover:underline focus-visible:outline-2 focus-visible:outline-[#0038FF]"
const ACTION =
  "inline-flex min-h-12 items-center rounded-full px-6 text-[16px] font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0038FF]"

/** A short list, with a line of text under each name. */
function Points({ items }: { items: { title: string; desc: string }[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item.title}>
          <p className="leading-snug font-semibold text-[#111216]">{item.title}</p>
          <p className="text-[14.5px] leading-snug">{item.desc}</p>
        </li>
      ))}
    </ul>
  )
}

function Review({ quote: { words, source, href }, stars }: { quote: Quote; stars?: boolean }) {
  return (
    <figure>
      {stars && (
        <p role="img" aria-label="5 out of 5 stars" className="mb-2 flex gap-0.5 text-[#b87503]">
          {Array.from({ length: 5 }, (_, i) => (
            <svg key={i} aria-hidden="true" viewBox="0 0 20 20" className="size-5" fill="currentColor">
              <path d="m10 1.800 2.500 5.200 5.700.8-4.100 4 1 5.700-5.100-2.700-5.100 2.700 1-5.700-4.100-4 5.700-.8Z" />
            </svg>
          ))}
        </p>
      )}
      <blockquote className="text-[16.5px] leading-relaxed text-[#111216]">“{words}”</blockquote>
      <figcaption className="mt-3 pb-1 text-[14px]">
        {href ? (
          <a href={href} target="_blank" rel="noreferrer" className="underline underline-offset-4">
            Recommendation on {source}
          </a>
        ) : (
          `Review on ${source}`
        )}
      </figcaption>
    </figure>
  )
}

const some = <T,>(list: T[], ...picks: number[]) => picks.map((i) => list[i])

export const WORK: TourCard[] = [
  { title: "Silk Crafts SaaS platform", note: "2023 – 2024", body: "I designed this SaaS platform for web, iOS and Android, and made its onboarding clearer." },
  { title: "Chalo carpool app and website", note: "2025 – 2026", body: "I designed this carpool app from scratch and tested it with users. I also made the website, splash animations, billboards and paid Meta ads." },
  { title: "Campaigns for US brands", note: "2026 – Present", body: "Event print, social campaigns and website UX audits for Backtech, The Paleta Bar and Prepaid Recon." },
  { title: "Adventure of Indus, a 2D Unity game", note: "2025", body: "My final-year project at the University of Sindh: 2D environments, props and game screens." },
  { title: "Logos, identities and packaging", note: "2020 – 2024", body: "For Great View, Purelane, MedPlus and My Gulf." },
  { title: "NGO campaigns and agency print", note: "2019 – 2023", body: "National campaign events for DES Pakistan, and menus and cards for Indus Advertising." },
]

export const SKILLS: TourCard[] = [
  { title: "Brand and print", body: <Points items={some(CAPABILITIES, 0, 1, 2, 5)} /> },
  { title: "Screens and social media", body: <Points items={some(CAPABILITIES, 4, 3, 10)} /> },
  { title: "Motion, characters and games", body: <Points items={some(CAPABILITIES, 6, 7, 8, 9)} /> },
]

const jobs = (...picks: number[]) => <Points items={some(EXPERIENCE, ...picks).map((item) => ({ title: item.role, desc: `${item.company}, ${item.period.replace("PRESENT", "Present")}` }))} />

/** Three jobs to a card: what, where and when. */
export const JOBS: TourCard[] = [
  { title: "2023 to now", body: jobs(0, 1, 2) },
  { title: "2019 to 2023", body: jobs(3, 4, 5) },
  {
    title: "Studies and certificates",
    body: <Points items={[{ title: "Communication Design", desc: "University of Sindh, 2022 – 2025" }, ...CERTIFICATES.map((item) => ({ title: item.title, desc: `${item.org}, ${item.year}` }))]} />,
  },
]

/** Word for word: one card for each person, the LinkedIn one first. */
export const TESTIMONIALS: TourCard[] = [
  ...TEAM_QUOTES.map((quote) => ({ title: quote.by, note: quote.role, body: <Review quote={quote} /> })),
  ...CLIENT_QUOTES.map((quote) => ({ title: quote.by, note: quote.role, body: <Review quote={quote} stars /> })),
]

export const OFFERS: TourCard[] = [
  {
    title: "I help brands stand out",
    body: (
      <>
        <p className="text-[#111216]">
          I&apos;m a visionary designer who helps brands stand out. I give a brand its logo, identity and creative direction, then carry that look through packaging, print, illustration, pitch decks and company profiles. I manage social media from the first
          content idea to the final post, and I do the work of a brand manager too: planning campaigns, talking to clients, handling vendors and keeping everything on brand. I produce videos and motion graphics from concept to final cut. I also design and
          develop websites, apps and working prototypes, each built on a unique concept, with no AI slop.
        </p>
        <a href={`mailto:${EMAIL}?subject=${encodeURIComponent("Project Inquiry")}`} className={`${LINK} mt-1 underline underline-offset-4`}>
          Email me about your project
        </a>
      </>
    ),
  },
]

export const CHAI: TourCard[] = [
  {
    title: "Let's talk over chai",
    note: "Tell me what you're making and when you need it.",
    body: (
      <div className="flex flex-col items-start">
        <div className="mb-2 flex flex-wrap gap-2">
          <a href={`mailto:${EMAIL}`} className={`${ACTION} bg-[#0038FF] hover:bg-[#002bc4]`}>
            Email me
          </a>
          <a href="https://wa.me/923480349491" target="_blank" rel="noreferrer" className={`${ACTION} bg-[#137a45] hover:bg-[#0f6237]`}>
            WhatsApp
          </a>
        </div>
        <a href={`mailto:${EMAIL}`} className={`${LINK} break-all`}>
          {EMAIL}
        </a>
        <a href="tel:+923480349491" className={LINK}>
          +92 348 0349491
        </a>
        <div className="flex flex-wrap gap-x-6">
          <a href={LINKEDIN} target="_blank" rel="noreferrer" className={LINK}>
            LinkedIn
          </a>
          <a href="/Sameer-Ahmed-CV.pdf" download className={LINK}>
            Download my CV
          </a>
        </div>
      </div>
    ),
  },
  {
    title: "Who made the 3D models",
    body: (
      <div className="text-[14px]">
        <p>
          These artists shared them under{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer" className="underline">
            CC BY 4.0
          </a>
          , unless it says otherwise. I changed them to fit this page.
        </p>
        <ul className="mt-2 space-y-1">
          {MODEL_CREDITS.map(({ title, by, id, licence }) => (
            <li key={id}>
              <a href={`https://sketchfab.com/3d-models/${id}`} target="_blank" rel="noreferrer" className="underline">
                {title}
              </a>{" "}
              by {by}
              {licence && ` (${licence})`}
            </li>
          ))}
        </ul>
      </div>
    ),
  },
]
