import { DETAILED_PORTFOLIO } from "@/components/trip/content"

/** Everything version 2 says. The facts come from the CV; the pictures are the ones in /admin, named by the start of their id. */

export type PageId = "home" | "projects" | "about"

export const EMAIL = "sameerahmednasrullah@gmail.com"
export const WHATSAPP = "https://wa.me/923480349491"
export const CV = "/Sameer-Ahmed-CV.pdf"

export const GRAPHIC_PORTFOLIO = DETAILED_PORTFOLIO
/** Put the link of the UI/UX portfolio here. Until then it leads to the projects in the file. */
export const UIUX_PORTFOLIO = "#projects"

export const PAGES: { id: PageId; name: string }[] = [
  { id: "home", name: "Home" },
  { id: "projects", name: "Projects" },
  { id: "about", name: "About" },
]

export const NAMES = ["Sameer", "Sam", "Joyo"]

export const CLAIMS: string[] = [
  "From a business card to a whole app.",
  "Good ideas deserve good files.",
  "Print taught me to check twice.",
  "Brand first. Then the buttons.",
]

export const SAYS = {
  hey: "Hey, I’m",
  currently: "Currently at",
  bio: "I’m a UI/UX and brand designer based in Karachi. Since 2019 I’ve designed SaaS platforms, mobile apps, NGO campaigns and work for US brands.",
  how: "I pair design craft with AI tools to ship faster, from the first screen to print-ready files.",
  work: "Stuff I’ve made",
  me: "A bit about me",
  graphic: "Graphic portfolio",
  uiux: "UI/UX portfolio",
  visit: "View project",
  projects: "Projects",
  mind: "Got something in mind?",
  hi: "Say hi",
  about: "About",
  touch: "Get in touch",
  cv: "Download CV",
  experience: "Experience",
  education: "Education",
  certificates: "Certificates",
  tools: "Tools",
  latest: "Final year project",
  open: "Open preview",
  all: "See all projects",
  reviews: "Reviews",
  now: "now",
  next: "Next project",
  request: "Request access",
  private: "Shown on request",
  privateWhy: "Ask, and I’ll send you the file.",
}

/** A ready email asking for a locked project. */
export const requestHref = (name: string) =>
  `mailto:${EMAIL}?subject=${encodeURIComponent(`Access to the ${name} project`)}&body=${encodeURIComponent(`Hi Sameer,\n\nI’d like to see the ${name} project in your portfolio.\n\n`)}`

export interface Project {
  id: string
  name: string
  kind: string
  year?: string
  about: string
  facts: [string, string][]
  /** The first one is the cover. */
  photos: string[]
  /** Pictures only version 2 shows, after the ones from the gallery. They sit in public/gallery too. */
  screens?: { id: string; width: number; height: number }[]
  /** Where the whole project can be seen. */
  link?: string
  /** Behind the pictures. */
  paper: string
  /** Shown blurred, with a Request access button in place of the link. Its pictures are already blurred copies. */
  locked?: boolean
}

/** Only UI/UX work; the graphic work has a portfolio of its own. */
export const PROJECTS: Project[] = [
  {
    id: "chalo",
    name: "Chalo App",
    kind: "Mobile app",
    year: "2025 – 2026",
    about: "One app for getting around Sindh: rickshaws, vans, e-bikes and seats between cities. I designed it from the login screen to the final product and made its splash animations.",
    facts: [["Role", "UI/UX design, animation"], ["Client", "Chalo Technologies Pvt."]],
    photos: [],
    screens: [
      { id: "chalo-cover", width: 2000, height: 1000 },
      { id: "chalo-app-1", width: 1364, height: 926 },
      { id: "chalo-app-2", width: 1364, height: 926 },
    ],
    link: "https://www.figma.com/design/wvDOHHpTXLZIPcSMW7SP47/Chalo-App?node-id=0-1",
    paper: "#eceae7",
  },
  {
    id: "bc-logistics",
    name: "BC Logistics App",
    kind: "Tablet, mobile and web app",
    about: "One system for running a warehouse: sales orders, picking, packing, shipping and stock. I designed the UI and UX of all three versions, for tablet, phone and web.",
    facts: [["Role", "UI/UX design"], ["Made for", "Tablet, mobile, web"], ["Screens", "400+"], ["Tools", "Figma"]],
    photos: [],
    screens: [
      { id: "bc-logistics-cover", width: 2000, height: 1000 },
      { id: "bc-logistics-web", width: 1166, height: 655 },
      { id: "bc-logistics-mobile", width: 770, height: 640 },
    ],
    link: "https://www.figma.com/design/uIVCfHVa0I4AeVwj72KI8l/BC-Logistic?node-id=0-1",
    paper: "#d5e4e5",
  },
  {
    id: "mobile-app",
    name: "Mobile App",
    kind: "iOS and Android",
    year: "2026",
    about:
      "An app for people who run mobile phone stores. They see sales by store and by employee, find payments the carrier still owes them, follow the team feed and chat, and raise a ticket when something goes wrong.",
    facts: [["Role", "UI/UX design"], ["Made for", "iOS, Android"], ["Tools", "Figma"]],
    photos: [],
    // Blurred copies of mobile-app-cover and mobile-app-screens. The Figma file is sent on request:
    // https://www.figma.com/design/cjbQrSQVL16tgPgtoGvjDh/Mobile-App?node-id=4414-6121
    screens: [
      { id: "mobile-app-cover-locked", width: 2000, height: 1000 },
      { id: "mobile-app-screens-locked", width: 1106, height: 750 },
    ],
    paper: "#dfe3f5",
    locked: true,
  },
  {
    id: "portfolio-game",
    name: "Portfolio game",
    kind: "3D website",
    year: "2026",
    about: "My portfolio as a small 3D world. You drive a rickshaw along the road, and every building you stop at opens a part of my work. You can change the weather, turn on the radio and honk.",
    facts: [["Role", "Design and build"], ["Tools", "Three.js, Next.js, Claude"]],
    photos: [],
    screens: [
      { id: "game-cover", width: 2000, height: 1000 },
      { id: "game-2", width: 1770, height: 1030 },
      { id: "game-3", width: 1770, height: 1030 },
    ],
    link: "/v1",
    paper: "#e9e4dc",
  },
  {
    id: "sales-person",
    name: "Sales Person App",
    kind: "Mobile app",
    about: "A phone app for salespeople who sell fabric. They look up customers, check what is in stock and what it costs, and write a quote or an order while they are still with the customer.",
    facts: [["Role", "UI/UX design"], ["Made for", "Mobile"], ["Tools", "Figma"]],
    photos: [],
    screens: [
      { id: "sales-person-cover", width: 2000, height: 1000 },
      { id: "sales-person-app", width: 1206, height: 825 },
    ],
    link: "https://www.figma.com/design/fU7Qb01n8XJCODdRgpU4mm/Sales-Person-App?node-id=0-1",
    paper: "#d9e6f0",
  },
  {
    id: "lightbox",
    name: "Lightbox",
    kind: "Mobile app",
    about: "A camera app for photographing fabric samples. It scans the label to name the photo, keeps the same fabric lit from nine sides in one folder, and lets you correct light and colour before saving.",
    facts: [["Role", "UI/UX design"], ["Made for", "Android, iOS"], ["Tools", "Figma"]],
    photos: [],
    screens: [
      { id: "lightbox-cover", width: 2000, height: 1000 },
      { id: "lightbox-app", width: 1218, height: 831 },
    ],
    link: "https://www.figma.com/design/GELffyI4FXlR76e4HgNDjh/Lighbox-App",
    paper: "#dde2e8",
  },
  {
    id: "autogenie",
    name: "AutoGenie",
    kind: "Website",
    year: "2022",
    about: "A car marketplace that works the other way round. Buyers post the exact car they want and their budget, and sellers come to them. I designed the home page, the about page and the listing page.",
    facts: [["Role", "UI/UX design"], ["Pages", "Home, About, Listing"], ["Tools", "Figma"]],
    photos: [],
    screens: [
      { id: "autogenie-cover", width: 2000, height: 1000 },
      { id: "autogenie-pages", width: 1552, height: 852 },
    ],
    link: "https://www.figma.com/design/HgtI3Ii9JoFjCTG8k2uWW6/AutoGenie?node-id=0-1",
    paper: "#e6ddcd",
  },
  {
    id: "adventure-of-indus",
    name: "Adventure of Indus",
    kind: "Game design and UI",
    year: "2025",
    about: "A 2D adventure game set along the Indus civilisation, built in Unity. I designed everything in it: characters, architecture, props, game UI, scenes and mechanics, from concept to a playable release.",
    facts: [["Role", "Game design, art and UI"], ["Tools", "Unity"], ["School", "University of Sindh"]],
    photos: ["8894116c", "00103235", "8a6189f5", "e58a06d7"],
    paper: "#f3eee5",
  },
  {
    id: "chalo-website",
    name: "Chalo website",
    kind: "Website",
    year: "2025 – 2026",
    about: "The website for the Chalo app. It explains how the rides work, who drives and what it costs, and sends people to the app. I designed it and built it with AI coding tools.",
    facts: [["Role", "Web design and build"], ["Client", "Chalo Technologies Pvt."]],
    photos: [],
    screens: [
      { id: "chalo-web-cover", width: 2000, height: 1000 },
      { id: "chalo-web-2", width: 1770, height: 1030 },
      { id: "chalo-web-3", width: 1770, height: 1030 },
    ],
    link: "https://chalo-blue.vercel.app",
    paper: "#f4e7d9",
  },
]

export const WORKED: { from: string; to?: string; role: string; at: string }[] = [
  { from: "2026", role: "Graphic Designer & Video Editor", at: "Backtech · Onsite" },
  { from: "2025", to: "2026", role: "Social Media Manager & UI/UX Designer", at: "Chalo Technologies Pvt. · Onsite" },
  { from: "2023", to: "2024", role: "UI/UX Product Designer", at: "Silk Crafts Inc · Remote" },
  { from: "2022", to: "2023", role: "Senior Graphic Designer", at: "DES Pakistan (NGO) · Onsite" },
  { from: "2020", to: "2021", role: "Print Designer", at: "My Gulf Printing · Freelance" },
  { from: "2019", to: "2020", role: "Junior Graphics Designer", at: "Indus Advertising Agency · Remote" },
]

export const LEARNED: { from: string; to: string; what: string; at: string }[] = [
  { from: "2022", to: "2025", what: "Communication Design", at: "University of Sindh · Jamshoro" },
  { from: "2019", to: "2021", what: "Intermediate", at: "Govt. Boys Higher Secondary School · Sann" },
]

export const TOOLS = ["Figma", "Photoshop", "Illustrator", "Adobe XD", "After Effects", "Canva", "Unity", "Claude", "ChatGPT"]

/** The team in the file is a joke: mostly jobs, not names. */
export const TEAM: { job: string; color: string; says: string[] }[] = [
  { job: "Client", color: "#e8442e", says: ["Can it pop a bit more?", "Love it. One tiny change.", "Is this the final final?"] },
  { job: "Dev", color: "#0d99ff", says: ["Is that 16 or 17px?", "It works on my machine.", "Where are the empty states?"] },
  { job: "Hamad, QA", color: "#14a35a", says: ["Found one more bug.", "Did you try it on a phone?", "I clicked it twice. It broke."] },
  { job: "Lead", color: "#8b3dff", says: ["Ship it.", "Nice spacing.", "Chai first?"] },
]

/** Joke threads in the file. Real reviews are in trip/content.ts and keep their source. */
export const THREADS: { page: PageId; x: number; y: number; job: string; asks: string; answer: string }[] = [
  { page: "home", x: 470, y: 104, job: "Client", asks: "Can we make the photo bigger?", answer: "We can. We won’t." },
  { page: "projects", x: 505, y: 158, job: "Hamad, QA", asks: "Did anyone test this on a small phone?", answer: "Twice." },
  { page: "about", x: 396, y: 172, job: "Dev", asks: "Six jobs. Which one was the hardest?", answer: "The next one." },
]
