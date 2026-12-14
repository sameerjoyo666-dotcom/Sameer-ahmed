/** The same facts as the homepage, for the road trip. */

export const CAPABILITIES = [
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

export const EXPERIENCE = [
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

export const SERVICES = [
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

export const CERTIFICATES = [
  { year: "2024", title: "Foundations of User Experience (UX) Design", org: "Google" },
  { year: "2023", title: "Aesthetics of Editing", org: "ITeachStuff" },
  { year: "2021", title: "Specialization in Graphics Designing", org: "CalArts" },
  { year: "2021", title: "Flutter Application Development", org: "NAVTECH · MIT" },
  { year: "2020", title: "Graphics Designer Training", org: "DigiSkills" },
]

export const DETAILED_PORTFOLIO =
  "https://www.figma.com/design/DOm60Q1yfPUDrlbDcDEImH/Sameer-s-Portfolio?node-id=2003-2&t=VwNOA8jnj0I83uFM-1"

export const LINKEDIN = "https://www.linkedin.com/in/sameer-ahmed-nasrullah-49226a211"

export interface Quote {
  words: string
  by: string
  role: string
  source: string
  href?: string
}

/** Reviews on Upwork, word for word. Where Upwork cut them short, they end in dots. */
export const CLIENT_QUOTES: Quote[] = [
  {
    words: "Sameer really helped me set a vision for what the app should look like from colors and logos to images, fonts, and more. The wireframes he created were very helpful…",
    by: "Maaz Fitter, FitterTech",
    role: "Habit tracking app, 2025",
    source: "Upwork",
  },
  {
    words: "Sameer was AMAZING, he is really great with illustrator graphic designs, we was able to fix our logo, convert it to vector, build branding guidelines, and more. I totally recommend…",
    by: "Reema Al-Kuwari, adeer",
    role: "ERP platform, 2023 – 2024",
    source: "Upwork",
  },
  {
    words: "Sameer did an excellent job! He understood my requirements perfectly, did the work quickly, and the work was high quality. Great job!",
    by: "Jeremy H",
    role: "Infographic and pitch deck, 2021",
    source: "Upwork",
  },
]

/** From people he worked with, word for word. */
export const TEAM_QUOTES: Quote[] = [
  {
    words:
      "Sameer is a hardworking and creative individual who consistently goes above and beyond in every project he takes on. During my time as his Marketing Manager, I found him to be professional, respectful, and collaborative. He worked well with his colleagues and demonstrated a strong commitment to delivering quality work. I would gladly recommend Sameer to any organization looking for a dedicated and creative team member.",
    by: "Babar Ahmed",
    role: "My former Marketing Manager",
    source: "LinkedIn",
    href: `${LINKEDIN}/details/recommendations/`,
  },
]

/** The licences of these models ask for the maker's name and a link. */
export const MODEL_CREDITS: { title: string; by: string; id: string; licence?: string }[] = [
  { title: "Cafe House", by: "reightar", id: "cff33d40499f4445a9c55f3a381b2263" },
  { title: "Ancient Egyptian Scroll Maker", by: "MaaikeWaegebaert", id: "6253367f23bf42c689ba614a1d6a835a" },
  { title: "Egyptian stone mason's shop", by: "Gert Braeckman", id: "b709a8ae769345888211c1eeabe7b804" },
  { title: "Japanese Tea Shop", by: "libblekibble", id: "b7c5d071f3dc46b596aef6914c86bbfe" },
  { title: "Japanese Bakery shop", by: "xiverra", id: "87cb93f1b80c481d8f36c1c611a11488" },
  { title: "Stylized Coffee Shop", by: "ottobite", id: "1c2b111f6ac4462190f11d42629a5930" },
  { title: "Stylized Grass", by: "PolyOne Studio", id: "94d59aa1c7414a4c9fa2ea1646ab1758" },
  { title: "Investigation Board", by: "Mkky", id: "04eca574acd34c68b0aa6db00e77583e" },
  { title: "Old Computers", by: "Rafael Rodrigues", id: "7bb6e720499a467b8e0427451d180063" },
  { title: "Antique wooden desk with props", by: "shuvalov.di", id: "001ff3e097074f968f966e032c96da2b", licence: "CC BY-SA 4.0" },
  { title: "Free Ocean wave animation", by: "the9thearl", id: "83d3a7d7fe5a4aaa8cc48ef5b242c9a8", licence: "Sketchfab Standard" },
  { title: "Cartoonic Pirates Ship", by: "leadertenebris", id: "e5cc1735326a4e519d3bd5b19d198d20", licence: "Sketchfab Standard" },
  { title: "Sea Fish", by: "MaxLeburo", id: "5d654c67e47f403b88cf246d099dcc29", licence: "Sketchfab Standard" },
  { title: "Kitbash Pack, Village on Stilts", by: "TetraCG", id: "59a9564187284e8380dde09be60e68a4", licence: "Sketchfab Standard" },
  { title: "Indian Village Kirana Shop", by: "nayan pachori", id: "8c08c79a36674f83b6f4f63e82c1cc3e", licence: "Sketchfab Standard" },
  { title: "Kiosk wooden", by: "randombug", id: "3465745738994ede8460ad6c59adb044", licence: "Sketchfab Standard" },
  { title: "Russian shoe repair shop", by: "Erfin", id: "a60e52bd903843a49e9364ce43be8e2a", licence: "Sketchfab Standard" },
  { title: "Eco house, 3 Simple props", by: "noackvivi", id: "97f7cff4079e4e2aafb00d96e344b294", licence: "Sketchfab Standard" },
  { title: "Stylized Townhouse with Shopfront", by: "3D Next Level Gen", id: "89a72cb95b83431282afefa04d41eecb", licence: "Sketchfab Standard" },
  { title: "Facade of a residential building", by: "archiwum_xyz", id: "258da4d032404268ba6beeedacab267f", licence: "Sketchfab Standard" },
  { title: "Gedong Lebah", by: "thlightoon", id: "ef7772ad2aaa4de8860ade16c1f1e4be", licence: "Sketchfab Standard" },
  { title: "Stylized Sakura tree", by: "Khal-lion", id: "2c1b3fadea2d447a9d77ad9fbc91f8a0", licence: "Sketchfab Standard" },
  { title: "Tree Elm", by: "High Quality Work", id: "6282055c4c0b42feafd3b5ab4cd919e4", licence: "Sketchfab Standard" },
  { title: "Joshua Trees", by: "evolveduk", id: "22192813de6447848532f110d22d3ec3", licence: "Sketchfab Standard" },
  { title: "Tree root 01", by: "archiwum_xyz", id: "1046e95ee3444127aadcac13e34948e7", licence: "Sketchfab Standard" },
  { title: "Dirty Dustbin", by: "Allay Design", id: "91051986dfc4413d95a3226af1bae40f", licence: "Sketchfab Standard" },
  { title: "western barrel", by: "Avery Robin", id: "8076bdbc10c34b40a36288d7a2a7bfea", licence: "Sketchfab Standard" },
  { title: "Reality Scan Wooden Drum", by: "Amanda", id: "a481e85ad942401690ceeae87985ffc3", licence: "Sketchfab Standard" },
  { title: "Fence Post", by: "velezdaniela", id: "baa079547f4d4312b2b67b33ae4e5897", licence: "Sketchfab Standard" },
  { title: "Fence Post (gate)", by: "velezdaniela", id: "f16d6335f4054d82aa37345ee21239f7", licence: "Sketchfab Standard" },
  { title: "Road Sign", by: "Sainz317", id: "7df70cd5c51d417f89787bebb9387ff7", licence: "Sketchfab Standard" },
  { title: "damaged road scan", by: "JabRomich", id: "bd97a76c0fed444a82a7c571302c60f0", licence: "Sketchfab Standard" },
  { title: "Stop Sign", by: "bottomfrog", id: "086de3f333de459ba23754b8751e3956", licence: "Sketchfab Standard" },
  { title: "PSX style concrete barriers", by: "valse kamerplant", id: "2bf0913fdbf24805ba7a8f54ff5244b9", licence: "Sketchfab Standard" },
  { title: "[FREE] traffic barrier barrel", by: "LaSamFish", id: "0e40ea8b59ac44a0ba51732ad462cec8", licence: "Sketchfab Standard" },
  { title: "Wooden Cart 01", by: "Nichgon", id: "07a97f4ecf994f579ac4ec70d74c561c", licence: "Sketchfab Standard" },
  { title: "Wooden Cart Game Ready Asset", by: "4M CgiWorks", id: "36e56cc408b04aea89d131ccc73e3a47", licence: "Sketchfab Standard" },
  { title: "City Props Collection volume 1", by: "TampaJoey", id: "32b8b82bb1e9489c993799c91967a916", licence: "Sketchfab Standard" },
  { title: "Coffee food cart", by: "assetfactory", id: "3aaa668d22eb4014b1321dc23b96975b", licence: "Sketchfab Standard" },
  { title: "Hot dog food cart", by: "assetfactory", id: "130a13819ef34dd1bbe919dd5f4e937c", licence: "Sketchfab Standard" },
  { title: "metal cow sculpture scan", by: "JabRomich", id: "cb15ed027ac647d6be4155d5ccb85492", licence: "Sketchfab Standard" },
  { title: "little cartoon dog", by: "nadiro", id: "e0c1413956dc40769ba3bf96dc476bc3", licence: "Sketchfab Standard" },
  { title: "rubbish scan", by: "JabRomich", id: "b769b83af4a44c20a186646ada4702c3", licence: "Sketchfab Standard" },
  { title: "Skybox Skydays 3", by: "JABAMI Production", id: "ec111b6006a14bfb91dee33a4646e80b", licence: "Sketchfab Standard" },
  { title: "Anime Skybox 4 Night", by: "JABAMI Production", id: "eab352438328441bbced8525b77cff30", licence: "Sketchfab Standard" },
  { title: "Realistic Road", by: "skullgamer9456", id: "1f9ade1df2d24755b66a57bb8472a25b", licence: "Sketchfab Standard" },
  { title: "Japanese house", by: "tgtom", id: "b2c03fef95c144c9b565088165e6cfa3", licence: "Sketchfab Standard" },
  { title: "Chicken", by: "Rigardas.Kusleika", id: "454d2b298a2f4fff855ad625ff1721d7", licence: "Sketchfab Standard" },
  { title: "Bicolor Cat", by: "kenchoo", id: "e623a618ca344a8393d7ba4d63ec23cf" },
  { title: "Eurasian Robin", by: "Nestaeric", id: "1fe1c2ba2c854eaca7703cce3c296b57" },
  { title: "Green Parakeet", by: "MooreLab", id: "2731b65fc99541a181fe09d9c278c3eb" },
  { title: "Honey Bee", by: "Tony's Classics", id: "aaf957992c1142bb8e3ad52c457ab014" },
  { title: "Horse Rigged", by: "abhayexe", id: "bc64f4ff7966474ca9bacd42fa73a754" },
  { title: "The White sheep 3d Model", by: "iRahulRajput", id: "18882a0b90254c089560a3cf15ac13c3" },
  { title: "Full Gameready City Buildings IV", by: "abhayexe", id: "31c1ede1fcbd49c7af85825905446ec5", licence: "Sketchfab Standard" },
  { title: "Medieval Props Minipack 1", by: "Typetree Studio", id: "d75bcabb07784e0b97bbcaba53a60727", licence: "Sketchfab Standard" },
  { title: "Low poly camping tent 3", by: "assetfactory", id: "4f814fe5b4424303994d05f1997f674e", licence: "Sketchfab Standard" },
  { title: "Amusement park game attractions pack", by: "assetfactory", id: "1fc28a3b9b674450b8dc9bc9c34217f2", licence: "Sketchfab Standard" },
  { title: "Bus Stop Shelters & Sign Pack", by: "Jotrain Models", id: "4467b8aadc43425eb876379a1976535a", licence: "Sketchfab Standard" },
  { title: "Damaged Corrugated Sheets Pack", by: "Luka Feric", id: "05f5e371f6f8473b9ccf0f690cb17d46", licence: "Sketchfab Standard" },
  { title: "Low poly city hall", by: "assetfactory", id: "5c6c88581f01488fba19f40e97f37575", licence: "Sketchfab Standard" },
  { title: "Low poly Market Stall 1", by: "assetfactory", id: "8993a3ecf3d54e608eaa61b233893584", licence: "Sketchfab Standard" },
  { title: "Low poly medieval houses pack", by: "assetfactory", id: "440f780e414b4a2abd535b5c55838223", licence: "Sketchfab Standard" },
  { title: "Low poly medieval house 2", by: "assetfactory", id: "f75ea8891a414b0f843f8db3a74edc45", licence: "Sketchfab Standard" },
  { title: "Low Poly Mushroom Pack", by: "EarlyMorrow3D", id: "d9a02f54d9854c4bbf95986c189e23c2", licence: "Sketchfab Standard" },
  { title: "Low poly winter medieval waterholes pack", by: "assetfactory", id: "a3d49eb3f15040a2812fda33bb04f99e", licence: "Sketchfab Standard" },
  { title: "Shipwreck turned into hideout", by: "Conrad Justin", id: "7a04de41ba9544d08364997ecd74b217", licence: "Sketchfab Standard" },
  { title: "Stylized Nature Pack Vol-1", by: "POLYSCAN", id: "6821f46a1d9446c4a37439333101f77b", licence: "Sketchfab Standard" },
  { title: "Stylized Tropical Pack", by: "evolveduk", id: "27c1fe68c5fb4272a47eaa8972684a64", licence: "Sketchfab Standard" },
  { title: "Wall signs pack", by: "Pasha", id: "eb7b81b545614feaaa8d74217c1b8e97", licence: "Sketchfab Standard" },
  { title: "Dusty Kick Wild West Saloon", by: "Jungle Jim", id: "f38383b0a9d24da6a7caf8a4d9ebc407" },
  { title: "Mudbrick House (Arabian)", by: "IdkCallMeJunia", id: "f90bf4a8c481438f934dc3d95b3071aa" },
  { title: "Stone Mill", by: "denj666", id: "c7fe5b907f284e39a40a852dcc6e47ef" },
  { title: "Jack election billboard", by: "RAJ PLAYS", id: "16369ed9dba24347ace1f93fb160de39" },
  { title: "Free Stylized Streetlights, Lampost Set", by: "polarisdiamantis", id: "8c820a80db804626bb4a74afb808c15a", licence: "Sketchfab Standard" },
]
