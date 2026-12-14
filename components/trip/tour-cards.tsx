import { CAPABILITIES, CERTIFICATES, CLIENT_QUOTES, EXPERIENCE, LINKEDIN, MODEL_CREDITS, SERVICES, TEAM_QUOTES, type Quote } from "@/components/trip/content"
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

function Quotes({ items }: { items: Quote[] }) {
  return (
    <ul className="space-y-6 pb-2">
      {items.map(({ words, by, role, source, href }) => (
        <li key={by}>
          <figure>
            <figcaption className="text-[14.5px]">
              <span className="block font-semibold text-[#111216]">{by}</span>
              {role}
              {href && (
                <>
                  ,{" "}
                  <a href={href} target="_blank" rel="noreferrer" className="underline underline-offset-4">
                    on {source}
                  </a>
                </>
              )}
            </figcaption>
            <blockquote className="mt-1.5 text-[16px] leading-relaxed text-[#111216]">“{words}”</blockquote>
          </figure>
        </li>
      ))}
    </ul>
  )
}

const some = <T,>(list: T[], ...picks: number[]) => picks.map((i) => list[i])

export const WORK: TourCard[] = [
  { title: "Silk Crafts SaaS platform", note: "2023 – 2024", body: "More than 200 screens for web, iOS and Android, with a clearer onboarding." },
  { title: "Chalo mobile app and website", note: "2025 – 2026", body: "More than 60 app screens, tested with users. Also the website, splash animations, billboards and paid Meta ads." },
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

export const JOBS: TourCard[] = [
  ...EXPERIENCE.map((item) => ({ title: item.role, note: `${item.company}, ${item.period.replace("PRESENT", "Present")}`, body: item.detail })),
  {
    title: "Studies and certificates",
    body: <Points items={[{ title: "Communication Design", desc: "University of Sindh, 2022 – 2025" }, ...CERTIFICATES.map((item) => ({ title: item.title, desc: `${item.org}, ${item.year}` }))]} />,
  },
]

export const BRANDS: TourCard[] = [
  {
    title: "Three US brands",
    note: "Event print, social campaigns, outbound marketing and website UX audits.",
    body: <p className="text-[18px] font-semibold text-[#111216]">Backtech, Prepaid Recon and The Paleta Bar in Houston</p>,
  },
  {
    title: "Apps and platforms",
    body: (
      <Points
        items={[
          { title: "Chalo", desc: "Mobile app, website and billboards." },
          { title: "Silk Crafts", desc: "A SaaS platform on web, iOS and Android." },
        ]}
      />
    ),
  },
  { title: "Logos, identities and packaging", body: <p className="text-[18px] font-semibold text-[#111216]">Great View, Purelane, MedPlus and My Gulf</p> },
]

const offer = (...picks: number[]) => (
  <ul>
    {some(SERVICES, ...picks).map((item) => (
      <li key={item.num}>
        <a href={`mailto:${EMAIL}?subject=${encodeURIComponent(`Project Inquiry: ${item.title}`)}`} className="group block py-2 leading-snug focus-visible:outline-2 focus-visible:outline-[#0038FF]">
          <span className="font-semibold text-[#111216] underline decoration-black/25 underline-offset-4 group-hover:text-[#0038FF]">{item.title}</span>
          <span className="block text-[14.5px]">{item.desc}</span>
        </a>
      </li>
    ))}
  </ul>
)

export const OFFERS: TourCard[] = [
  { title: "Brand and packaging", note: "Press any of these to email me about it.", body: offer(0, 1, 3, 8) },
  { title: "Campaigns and print", body: offer(2, 5, 6, 7) },
  { title: "Screens and motion", note: "If what you need isn't here, ask anyway.", body: offer(4, 10, 11, 9) },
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
  { title: "What clients say", note: "5 out of 5 stars on Upwork, from all three.", body: <Quotes items={CLIENT_QUOTES} /> },
  { title: "What my manager said", body: <Quotes items={TEAM_QUOTES} /> },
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
