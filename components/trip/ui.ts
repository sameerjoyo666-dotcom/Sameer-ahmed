export const cn = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(" ")

export const FLOAT = "shadow-[0_8px_20px_-8px_rgb(50_10_80/0.6)]"
export const BUTTON = `pointer-events-auto min-h-11 rounded-full px-4 text-[14px] md:px-5 font-bold whitespace-nowrap transition-[background-color,scale] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-95 ${FLOAT}`
export const YELLOW = "bg-[#fbc926] text-[#111216] hover:bg-[#ffd94f] focus-visible:outline-white"
export const WHITE = "bg-white text-[#111216] hover:bg-[#f3ecff] focus-visible:outline-white"
/** A button inside something white. */
export const SOFT = "rounded-full transition-[background-color,scale] duration-150 hover:bg-black/[0.07] active:scale-95 focus-visible:outline-2 focus-visible:outline-[#0038FF]"
