/**
 * The macOS "genie" effect, upside down: windows pour into a dock at the top of the page.
 * The window is drawn once to a picture, which is then painted row by row, each row
 * squeezed to the width of a funnel that leads into the dock icon.
 */

const STYLES = [
  "display", "position", "top", "right", "bottom", "left", "width", "height", "min-width", "max-width",
  "margin-top", "margin-right", "margin-bottom", "margin-left",
  "padding-top", "padding-right", "padding-bottom", "padding-left",
  "box-sizing", "flex-direction", "flex-wrap", "flex-grow", "flex-shrink", "flex-basis",
  "align-items", "align-content", "align-self", "justify-content", "column-gap", "row-gap",
  "font-family", "font-size", "font-weight", "font-style", "line-height", "letter-spacing",
  "text-align", "text-transform", "text-decoration-line", "white-space", "color", "opacity",
  "background-color", "background-image", "overflow-x", "overflow-y",
  "border-top-width", "border-right-width", "border-bottom-width", "border-left-width",
  "border-top-style", "border-right-style", "border-bottom-style", "border-left-style",
  "border-top-color", "border-right-color", "border-bottom-color", "border-left-color",
  "border-top-left-radius", "border-top-right-radius", "border-bottom-left-radius", "border-bottom-right-radius",
  "list-style-type", "fill", "stroke", "stroke-width",
]

const asDataUrl = async (url: string) => {
  const blob = await (await fetch(url)).blob()
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

let fontCss: Promise<string> | null = null

/** A picture cannot use the page's fonts, so the one the windows use is carried inside it. */
function embedFont(family: string) {
  fontCss ??= (async () => {
    for (const sheet of Array.from(document.styleSheets)) {
      let rules: CSSRule[] = []
      try {
        rules = Array.from(sheet.cssRules)
      } catch {
        continue
      }
      for (const rule of rules) {
        if (!(rule instanceof CSSFontFaceRule)) continue
        const name = rule.style.getPropertyValue("font-family").replace(/["']/g, "")
        const range = rule.style.getPropertyValue("unicode-range").toLowerCase()
        const url = /url\(["']?([^"')]+)/.exec(rule.style.getPropertyValue("src"))?.[1]
        if (name !== family || !url || (range && !/u\+0+-0*ff/.test(range))) continue
        const data = await asDataUrl(new URL(url, sheet.href ?? location.href).href)
        const weight = rule.style.getPropertyValue("font-weight") || "100 900"
        return `@font-face{font-family:"${family}";font-weight:${weight};src:url(${data})}`
      }
    }
    return ""
  })().catch(() => "")
  return fontCss
}

/** Draws an element to a canvas, exactly as it looks now. */
export async function picture(source: HTMLElement): Promise<HTMLCanvasElement> {
  const width = source.offsetWidth
  const height = source.offsetHeight
  const copy = source.cloneNode(true) as HTMLElement
  const from = [source, ...Array.from(source.querySelectorAll<HTMLElement>("*"))]
  const to = [copy, ...Array.from(copy.querySelectorAll<HTMLElement>("*"))]
  from.forEach((element, i) => {
    const style = getComputedStyle(element)
    to[i].removeAttribute("class")
    to[i].setAttribute("style", STYLES.map((name) => `${name}:${style.getPropertyValue(name)}`).join(";"))
  })
  Object.assign(copy.style, { position: "static", margin: "0" })
  copy.removeAttribute("inert")
  copy.setAttribute("xmlns", "http://www.w3.org/1999/xhtml")

  const family = getComputedStyle(source).fontFamily.split(",")[0].replace(/["']/g, "").trim()
  const font = await embedFont(family)
  const body = new XMLSerializer().serializeToString(copy)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><style>${font}</style><foreignObject width="100%" height="100%">${body}</foreignObject></svg>`
  const image = new Image()
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  await image.decode()

  const scale = Math.min(2, window.devicePixelRatio || 1)
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(width * scale)
  canvas.height = Math.round(height * scale)
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas
}

export interface Pour {
  picture: HTMLCanvasElement
  /** Where the open window sits. */
  home: DOMRect
  icon: Element
  /** 0 is the open window, 1 is gone into the icon. */
  amount: number
}

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (t: number) => t * t * (3 - 2 * t)
const mix = (a: number, b: number, t: number) => a + (b - a) * t

/** Paints every window that is on its way in or out. */
export function paint(canvas: HTMLCanvasElement, pours: Iterable<Pour>) {
  const all = Array.from(pours)
  const g = canvas.getContext("2d")!
  const scale = Math.min(2, window.devicePixelRatio || 1)
  const width = window.innerWidth
  const height = Math.max(0, ...all.map((pour) => pour.home.bottom + 70))
  const [w, h] = [Math.round(width * scale), Math.round(height * scale)]
  if (all.length && (canvas.width !== w || canvas.height < h)) {
    canvas.width = w
    canvas.height = h
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
  }
  g.setTransform(1, 0, 0, 1, 0, 0)
  g.clearRect(0, 0, canvas.width, canvas.height)
  g.setTransform(scale, 0, 0, scale, 0, 0)

  for (const { picture: texture, home, icon, amount } of all) {
    const dock = icon.getBoundingClientRect()
    const mouth = dock.top + dock.height / 2
    // First the near edge narrows and the sides bend, then the whole shape slides in.
    const bend = smooth(clamp(amount / 0.5))
    const slide = clamp((amount - 0.22) / 0.78) ** 1.5
    const shift = slide * (home.bottom - mouth)
    const side = (y: number) => {
      const t = smooth(clamp((y - dock.bottom) / (home.bottom - dock.bottom)))
      return [
        mix(home.left, mix(dock.left + 4, home.left, t), bend),
        mix(home.right, mix(dock.right - 4, home.right, t), bend),
      ]
    }
    const top = Math.max(mouth, home.top - shift)
    const bottom = home.bottom - shift
    if (bottom <= top) continue

    // The shadow follows the bent outline. The outline itself is drawn out of sight.
    g.save()
    g.beginPath()
    for (let y = top; y < bottom; y += 6) g.lineTo(side(y)[0] - 9999, y)
    g.lineTo(side(bottom)[0] - 9999, bottom)
    for (let y = bottom; y > top; y -= 6) g.lineTo(side(y)[1] - 9999, y)
    g.lineTo(side(top)[1] - 9999, top)
    g.closePath()
    g.shadowColor = "rgb(15 23 42 / 0.28)"
    g.shadowBlur = 34 * scale
    g.shadowOffsetX = 9999 * scale
    g.shadowOffsetY = 14 * scale
    g.fill()
    g.restore()

    // One strip per two screen pixels, overlapping slightly so no gaps show.
    const strip = 2 / scale
    const perPixel = texture.height / home.height
    for (let y = top; y < bottom; y += strip) {
      const [left, right] = side(y)
      const from = (y + shift - home.top) * perPixel
      const tall = Math.min((strip + 0.5) * perPixel, texture.height - from)
      if (tall <= 0) break
      g.drawImage(texture, 0, from, texture.width, tall, left, y, right - left, tall / perPixel)
    }
  }
}
