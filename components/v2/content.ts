import { DETAILED_PORTFOLIO } from "@/components/trip/content"

/** Everything version 2 says. The facts come from the CV; the pictures are the ones in /admin, named by the start of their id. */

export type Lang = "en" | "ur"
export type Words = Record<Lang, string>
export type PageId = "home" | "projects" | "about"

export const EMAIL = "sameerahmednasrullah@gmail.com"
export const WHATSAPP = "https://wa.me/923480349491"
export const CV = "/Sameer-Ahmed-CV.pdf"

export const GRAPHIC_PORTFOLIO = DETAILED_PORTFOLIO
/** Put the link of the UI/UX portfolio here. Until then it leads to the projects in the file. */
export const UIUX_PORTFOLIO = "#projects"

export const PAGES: { id: PageId; name: string; word: Words }[] = [
  { id: "home", name: "Home", word: { en: "Home", ur: "ہوم" } },
  { id: "projects", name: "Projects", word: { en: "Projects", ur: "کام" } },
  { id: "about", name: "About", word: { en: "About", ur: "تعارف" } },
]

export const NAMES = ["Sameer", "Sam", "Joyo"]

export const CLAIMS: Words[] = [
  { en: "From a business card to a whole app.", ur: "بزنس کارڈ سے لے کر پوری ایپ تک۔" },
  { en: "Good ideas deserve good files.", ur: "اچھے خیال کو اچھا ڈیزائن چاہیے۔" },
  { en: "Print taught me to check twice.", ur: "پرنٹ نے مجھے دو بار دیکھنا سکھایا۔" },
  { en: "Brand first. Then the buttons.", ur: "پہلے برانڈ، پھر بٹن۔" },
]

export const SAYS = {
  hey: { en: "Hey, I’m", ur: "السلام علیکم، میں ہوں" },
  currently: { en: "Currently at", ur: "آج کل" },
  bio: {
    en: "I’m a UI/UX and brand designer based in Karachi. Since 2019 I’ve designed SaaS platforms, mobile apps, NGO campaigns and work for US brands.",
    ur: "میں کراچی میں یو آئی، یو ایکس اور برانڈ ڈیزائنر ہوں۔ 2019 سے سافٹ ویئر، موبائل ایپس، این جی او مہمات اور امریکی برانڈز کے لیے ڈیزائن کر رہا ہوں۔",
  },
  how: {
    en: "I pair design craft with AI tools to ship faster, from the first screen to print-ready files.",
    ur: "میں ڈیزائن کے ہنر کے ساتھ اے آئی ٹولز استعمال کرتا ہوں تاکہ کام جلد مکمل ہو، پہلی اسکرین سے لے کر پرنٹ کی فائل تک۔",
  },
  work: { en: "Stuff I’ve made", ur: "میرا کام" },
  me: { en: "A bit about me", ur: "میرے بارے میں" },
  graphic: { en: "Graphic portfolio", ur: "گرافک پورٹ فولیو" },
  uiux: { en: "UI/UX portfolio", ur: "یو آئی، یو ایکس پورٹ فولیو" },
  visit: { en: "View project", ur: "پروجیکٹ دیکھیں" },
  projects: { en: "Projects", ur: "کام" },
  mind: { en: "Got something in mind?", ur: "کوئی خیال ہے؟" },
  hi: { en: "Say hi", ur: "بات کریں" },
  about: { en: "About", ur: "تعارف" },
  touch: { en: "Get in touch", ur: "رابطہ" },
  cv: { en: "Download CV", ur: "سی وی" },
  experience: { en: "Experience", ur: "تجربہ" },
  education: { en: "Education", ur: "تعلیم" },
  certificates: { en: "Certificates", ur: "اسناد" },
  tools: { en: "Tools", ur: "ٹولز" },
  latest: { en: "Final year project", ur: "فائنل ایئر پروجیکٹ" },
  open: { en: "Open preview", ur: "دیکھیں" },
  all: { en: "See all projects", ur: "سارا کام دیکھیں" },
  reviews: { en: "Reviews", ur: "آراء" },
  now: { en: "now", ur: "اب تک" },
  next: { en: "Next project", ur: "اگلا کام" },
} satisfies Record<string, Words>

export interface Project {
  id: string
  name: string
  kind: Words
  year?: string
  about: Words
  facts: [string, string][]
  /** The first one is the cover. */
  photos: string[]
  /** Pictures only version 2 shows, after the ones from the gallery. They sit in public/gallery too. */
  screens?: { id: string; width: number; height: number }[]
  /** Where the whole project can be seen. */
  link?: string
  /** Behind the pictures. */
  paper: string
}

/** Only UI/UX work; the graphic work has a portfolio of its own. */
export const PROJECTS: Project[] = [
  {
    id: "chalo",
    name: "Chalo App",
    kind: { en: "Mobile app", ur: "موبائل ایپ" },
    year: "2025 – 2026",
    about: {
      en: "One app for getting around Sindh: rickshaws, vans, e-bikes and seats between cities. I designed it from the login screen to the final product and made its splash animations.",
      ur: "سندھ میں سفر کے لیے ایک ہی ایپ: رکشہ، وین، ای بائیک اور شہروں کے درمیان سیٹیں۔ لاگ اِن اسکرین سے مکمل پروڈکٹ تک میں نے ڈیزائن کی، اور اس کی اینیمیشن بھی بنائی۔",
    },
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
    kind: { en: "Tablet, mobile and web app", ur: "ٹیبلٹ، موبائل اور ویب ایپ" },
    about: {
      en: "One system for running a warehouse: sales orders, picking, packing, shipping and stock. I designed the UI and UX of all three versions, for tablet, phone and web.",
      ur: "گودام چلانے کا ایک مکمل نظام: سیلز آرڈر، سامان نکالنا، پیکنگ، شپنگ اور اسٹاک۔ ٹیبلٹ، موبائل اور ویب، تینوں کا یو آئی اور یو ایکس میں نے ڈیزائن کیا۔",
    },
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
    id: "portfolio-game",
    name: "Portfolio game",
    kind: { en: "3D website", ur: "تھری ڈی ویب سائٹ" },
    year: "2026",
    about: {
      en: "My portfolio as a small 3D world. You drive a rickshaw along the road, and every building you stop at opens a part of my work. You can change the weather, turn on the radio and honk.",
      ur: "میرا پورٹ فولیو ایک چھوٹی سی تھری ڈی دنیا کی شکل میں۔ آپ سڑک پر رکشہ چلاتے ہیں، اور ہر عمارت پر رکنے سے میرے کام کا ایک حصہ کھلتا ہے۔ موسم بدلتے ہیں، ریڈیو بھی ہے اور ہارن بھی۔",
    },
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
    kind: { en: "Mobile app", ur: "موبائل ایپ" },
    about: {
      en: "A phone app for salespeople who sell fabric. They look up customers, check what is in stock and what it costs, and write a quote or an order while they are still with the customer.",
      ur: "کپڑا بیچنے والے سیلز کے لوگوں کے لیے موبائل ایپ۔ گاہک ڈھونڈیں، اسٹاک اور قیمت دیکھیں، اور گاہک کے سامنے ہی کوٹیشن یا آرڈر بنا لیں۔",
    },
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
    kind: { en: "Mobile app", ur: "موبائل ایپ" },
    about: {
      en: "A camera app for photographing fabric samples. It scans the label to name the photo, keeps the same fabric lit from nine sides in one folder, and lets you correct light and colour before saving.",
      ur: "کپڑوں کے نمونوں کی تصویریں لینے والی کیمرا ایپ۔ لیبل اسکین کر کے تصویر کا نام خود لکھتی ہے، ایک ہی کپڑا نو طرف کی روشنی میں ایک فولڈر میں رکھتی ہے، اور محفوظ کرنے سے پہلے روشنی اور رنگ ٹھیک کرنے دیتی ہے۔",
    },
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
    kind: { en: "Website", ur: "ویب سائٹ" },
    year: "2022",
    about: {
      en: "A car marketplace that works the other way round. Buyers post the exact car they want and their budget, and sellers come to them. I designed the home page, the about page and the listing page.",
      ur: "گاڑیوں کی ایک مارکیٹ جو الٹی چلتی ہے۔ خریدار اپنی پسند کی گاڑی اور بجٹ لکھتا ہے، اور بیچنے والے خود اس تک آتے ہیں۔ ہوم، تعارف اور لسٹنگ کے صفحے میں نے ڈیزائن کیے۔",
    },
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
    kind: { en: "Game design and UI", ur: "ٹو ڈی گیم" },
    year: "2025",
    about: {
      en: "A 2D adventure game set along the Indus civilisation, built in Unity. I designed everything in it: characters, architecture, props, game UI, scenes and mechanics, from concept to a playable release.",
      ur: "وادیٔ سندھ کی تہذیب پر ایک ٹو ڈی ایڈونچر گیم، یونٹی میں بنی ہوئی۔ کردار، عمارتیں، چیزیں، گیم کی اسکرینیں، مناظر اور کھیل کے اصول سب میں نے ڈیزائن کیے۔",
    },
    facts: [["Role", "Game design, art and UI"], ["Tools", "Unity"], ["School", "University of Sindh"]],
    photos: ["8894116c", "00103235", "8a6189f5", "e58a06d7"],
    paper: "#f3eee5",
  },
  {
    id: "chalo-website",
    name: "Chalo website",
    kind: { en: "Website", ur: "ویب سائٹ" },
    year: "2025 – 2026",
    about: {
      en: "The website for the Chalo app. It explains how the rides work, who drives and what it costs, and sends people to the app. I designed it and built it with AI coding tools.",
      ur: "چلو ایپ کی ویب سائٹ۔ سفر کیسے ہوتا ہے، گاڑی کون چلاتا ہے اور خرچ کتنا ہے، سب بتاتی ہے اور لوگوں کو ایپ تک لاتی ہے۔ ڈیزائن میں نے کیا اور اے آئی کوڈنگ ٹولز سے بنائی۔",
    },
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

export const WORKED: { from: string; to?: string; role: Words; at: string }[] = [
  { from: "2026", role: { en: "Graphic Designer & Video Editor", ur: "گرافک ڈیزائنر اور ویڈیو ایڈیٹر" }, at: "Backtech · Onsite" },
  { from: "2025", to: "2026", role: { en: "Social Media Manager & UI/UX Designer", ur: "سوشل میڈیا مینیجر اور یو آئی ڈیزائنر" }, at: "Chalo Technologies Pvt. · Onsite" },
  { from: "2023", to: "2024", role: { en: "UI/UX Product Designer", ur: "یو آئی، یو ایکس پروڈکٹ ڈیزائنر" }, at: "Silk Crafts Inc · Remote" },
  { from: "2022", to: "2023", role: { en: "Senior Graphic Designer", ur: "سینئر گرافک ڈیزائنر" }, at: "DES Pakistan (NGO) · Onsite" },
  { from: "2020", to: "2021", role: { en: "Print Designer", ur: "پرنٹ ڈیزائنر" }, at: "My Gulf Printing · Freelance" },
  { from: "2019", to: "2020", role: { en: "Junior Graphics Designer", ur: "جونیئر گرافک ڈیزائنر" }, at: "Indus Advertising Agency · Remote" },
]

export const LEARNED: { from: string; to: string; what: Words; at: string }[] = [
  { from: "2022", to: "2025", what: { en: "Communication Design", ur: "کمیونیکیشن ڈیزائن" }, at: "University of Sindh · Jamshoro" },
  { from: "2019", to: "2021", what: { en: "Intermediate", ur: "انٹرمیڈیٹ" }, at: "Govt. Boys Higher Secondary School · Sann" },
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
  { page: "home", x: 408, y: 104, job: "Client", asks: "Can we make the photo bigger?", answer: "We can. We won’t." },
  { page: "projects", x: 505, y: 158, job: "Hamad, QA", asks: "Did anyone test this on a small phone?", answer: "Twice." },
  { page: "about", x: 396, y: 172, job: "Dev", asks: "Six jobs. Which one was the hardest?", answer: "The next one." },
]
