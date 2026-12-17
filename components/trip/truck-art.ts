/**
 * Pakistani truck art, painted by code. Bright colours are for anything that moves or sells;
 * the dull ones are the sun-faded walls and dust behind them.
 */

export const BRIGHT = {
  red: "#d8232f",
  orange: "#f28a1b",
  yellow: "#fbc926",
  green: "#0a8f55",
  teal: "#0fa3a3",
  blue: "#1d48c4",
  pink: "#e0357f",
  white: "#fff8e6",
  ink: "#2a1320",
}

export const DULL = {
  rose: "#c99b86",
  sand: "#d5b98f",
  sage: "#93a68c",
  sea: "#86a5a0",
  ochre: "#c6a055",
  brick: "#a8705a",
  plaster: "#d9cdb8",
  road: "#7b706a",
  dust: "#cdb08a",
}

type G = CanvasRenderingContext2D

export function sheet(width: number, height: number, draw: (g: G, w: number, h: number) => void) {
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(width)
  canvas.height = Math.round(height)
  const g = canvas.getContext("2d")!
  g.lineJoin = g.lineCap = "round"
  draw(g, canvas.width, canvas.height)
  return canvas
}

const dot = (g: G, x: number, y: number, r: number, color: string) => {
  g.fillStyle = color
  g.beginPath()
  g.arc(x, y, r, 0, 7)
  g.fill()
}

/** The layered flower found on every truck. */
export function rosette(g: G, x: number, y: number, r: number, colors = [BRIGHT.red, BRIGHT.yellow, BRIGHT.white]) {
  const rings = [
    { petals: 10, far: 0.66, long: 0.36, wide: 0.23, color: colors[0] },
    { petals: 8, far: 0.4, long: 0.27, wide: 0.17, color: colors[1] },
    { petals: 6, far: 0.2, long: 0.16, wide: 0.1, color: colors[2] },
  ]
  for (const ring of rings) {
    for (let i = 0; i < ring.petals; i += 1) {
      const turn = (i / ring.petals) * Math.PI * 2
      g.save()
      g.translate(x, y)
      g.rotate(turn)
      g.beginPath()
      g.ellipse(r * ring.far, 0, r * ring.long, r * ring.wide, 0, 0, 7)
      g.fillStyle = ring.color
      g.fill()
      g.lineWidth = Math.max(0.6, r * 0.035)
      g.strokeStyle = "rgb(42 19 32 / 0.55)"
      g.stroke()
      g.restore()
    }
  }
  dot(g, x, y, r * 0.13, BRIGHT.ink)
  dot(g, x, y, r * 0.08, colors[1])
}

export function leaf(g: G, x: number, y: number, long: number, turn: number, color = BRIGHT.green) {
  g.save()
  g.translate(x, y)
  g.rotate(turn)
  g.beginPath()
  g.moveTo(0, 0)
  g.quadraticCurveTo(long * 0.5, -long * 0.34, long, 0)
  g.quadraticCurveTo(long * 0.5, long * 0.34, 0, 0)
  g.fillStyle = color
  g.fill()
  g.strokeStyle = "rgb(255 248 230 / 0.75)"
  g.lineWidth = Math.max(0.6, long * 0.05)
  g.beginPath()
  g.moveTo(long * 0.12, 0)
  g.lineTo(long * 0.85, 0)
  g.stroke()
  g.restore()
}

export function bouquet(g: G, x: number, y: number, r: number, colors?: string[]) {
  for (let i = 0; i < 6; i += 1) leaf(g, x, y, r * 1.55, (i / 6) * Math.PI * 2 + 0.5)
  rosette(g, x, y, r, colors)
}

/** Chamak patti: the strip of shiny triangles. */
export function patti(g: G, x: number, y: number, w: number, h: number, colors = [BRIGHT.red, BRIGHT.yellow, BRIGHT.green, BRIGHT.white]) {
  g.save()
  g.beginPath()
  g.rect(x, y, w, h)
  g.clip()
  const n = Math.max(2, Math.round(w / (h * 1.1)))
  const step = w / n
  for (let i = -1; i <= n; i += 1) {
    const left = x + i * step
    g.fillStyle = colors[(i + colors.length) % colors.length]
    g.beginPath()
    g.moveTo(left, y + h)
    g.lineTo(left + step / 2, y)
    g.lineTo(left + step, y + h)
    g.fill()
    g.fillStyle = colors[(i + 2 + colors.length) % colors.length]
    g.beginPath()
    g.moveTo(left + step / 2, y)
    g.lineTo(left + step, y + h)
    g.lineTo(left + step * 1.5, y)
    g.fill()
  }
  g.restore()
  g.strokeStyle = BRIGHT.ink
  g.lineWidth = Math.max(1, h * 0.07)
  g.strokeRect(x, y, w, h)
}

/** A frame of scallops with a dot in each. */
export function scallops(g: G, x: number, y: number, w: number, h: number, r: number, color: string, mark: string) {
  const along = (length: number, place: (d: number) => [number, number]) => {
    const n = Math.max(2, Math.round(length / (r * 2)))
    for (let i = 0; i < n; i += 1) {
      const [px, py] = place(((i + 0.5) / n) * length)
      dot(g, px, py, r, color)
      dot(g, px, py, r * 0.42, mark)
    }
  }
  g.save()
  g.beginPath()
  g.rect(x, y, w, h)
  g.clip()
  along(w, (d) => [x + d, y])
  along(w, (d) => [x + d, y + h])
  along(h, (d) => [x, y + d])
  along(h, (d) => [x + w, y + d])
  g.restore()
}

export function peacock(g: G, x: number, y: number, s: number) {
  for (let ring = 0; ring < 2; ring += 1) {
    for (let i = 0; i < 13; i += 1) {
      const turn = -Math.PI * (0.04 + (i / 12) * 0.92)
      const far = s * (ring ? 0.72 : 1)
      const px = x + Math.cos(turn) * far
      const py = y + Math.sin(turn) * far
      g.strokeStyle = BRIGHT.green
      g.lineWidth = s * 0.05
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(px, py)
      g.stroke()
      dot(g, px, py, s * 0.13, ring ? BRIGHT.teal : BRIGHT.green)
      dot(g, px, py, s * 0.085, BRIGHT.yellow)
      dot(g, px, py, s * 0.05, BRIGHT.blue)
    }
  }
  g.fillStyle = BRIGHT.blue
  g.beginPath()
  g.ellipse(x, y + s * 0.1, s * 0.2, s * 0.32, 0, 0, 7)
  g.fill()
  g.strokeStyle = BRIGHT.blue
  g.lineWidth = s * 0.13
  g.beginPath()
  g.moveTo(x, y - s * 0.05)
  g.quadraticCurveTo(x - s * 0.12, y - s * 0.28, x, y - s * 0.46)
  g.stroke()
  dot(g, x, y - s * 0.48, s * 0.1, BRIGHT.blue)
  dot(g, x + s * 0.03, y - s * 0.5, s * 0.025, BRIGHT.white)
  g.fillStyle = BRIGHT.orange
  g.beginPath()
  g.moveTo(x + s * 0.08, y - s * 0.5)
  g.lineTo(x + s * 0.2, y - s * 0.45)
  g.lineTo(x + s * 0.08, y - s * 0.42)
  g.fill()
}

/** Dust, streaks and flaked paint. */
export function weather(g: G, w: number, h: number, amount: number) {
  for (let i = 0; i < 26 * amount; i += 1) {
    const x = Math.random() * w
    const long = h * (0.15 + Math.random() * 0.5)
    const top = Math.random() * h * 0.4
    const fade = g.createLinearGradient(0, top, 0, top + long)
    fade.addColorStop(0, `rgb(80 52 34 / ${0.12 * amount})`)
    fade.addColorStop(1, "rgb(80 52 34 / 0)")
    g.fillStyle = fade
    g.fillRect(x, top, w * (0.004 + Math.random() * 0.02), long)
  }
  for (let i = 0; i < 420 * amount; i += 1) {
    g.fillStyle = Math.random() > 0.5 ? "rgb(255 240 214 / 0.2)" : "rgb(74 48 32 / 0.14)"
    g.beginPath()
    g.ellipse(Math.random() * w, Math.random() * h, 1 + Math.random() * w * 0.008, 1 + Math.random() * 3, Math.random() * 3, 0, 7)
    g.fill()
  }
  const dust = g.createLinearGradient(0, h * 0.72, 0, h)
  dust.addColorStop(0, "rgb(190 152 108 / 0)")
  dust.addColorStop(1, `rgb(176 136 94 / ${0.55 * amount})`)
  g.fillStyle = dust
  g.fillRect(0, h * 0.72, w, h * 0.28)
}

/** Seamless-looking field of flowers for the letters and drums. */
export function panelArt(base: string, color: string) {
  return sheet(512, 256, (g, w, h) => {
    g.fillStyle = base
    g.fillRect(0, 0, w, h)
    patti(g, 0, 0, w, 26)
    patti(g, 0, h - 26, w, 26)
    scallops(g, 0, 34, w, h - 68, 14, BRIGHT.yellow, base)
    bouquet(g, w / 2, h / 2, 48, [color, BRIGHT.yellow, BRIGHT.white])
    for (const side of [-1, 1]) rosette(g, w / 2 + side * 150, h / 2, 34, [BRIGHT.white, color, BRIGHT.yellow])
  })
}

/** The big painted side of the parked truck. Without an Urdu font it is all in English. */
export function truckSide(urdu: string | null) {
  return sheet(1280, 520, (g, w, h) => {
    g.fillStyle = BRIGHT.red
    g.fillRect(0, 0, w, h)
    patti(g, 0, 0, w, 38)
    patti(g, 0, h - 38, w, 38, [BRIGHT.blue, BRIGHT.yellow, BRIGHT.pink, BRIGHT.white])
    const panels: [number, number, string][] = [
      [18, 290, BRIGHT.teal],
      [326, 628, BRIGHT.yellow],
      [972, 290, BRIGHT.teal],
    ]
    for (const [x, pw, color] of panels) {
      g.fillStyle = color
      g.fillRect(x, 54, pw, h - 108)
      scallops(g, x, 54, pw, h - 108, 18, BRIGHT.white, BRIGHT.red)
      g.strokeStyle = BRIGHT.ink
      g.lineWidth = 4
      g.strokeRect(x, 54, pw, h - 108)
    }
    for (const [x, flip] of [[163, 1], [1117, -1]] as const) {
      g.save()
      g.translate(x, 0)
      g.scale(flip, 1)
      g.fillStyle = BRIGHT.white
      g.fillRect(-112, 84, 224, h - 168)
      peacock(g, 0, 306, 108)
      rosette(g, -74, 388, 27)
      rosette(g, 74, 388, 27)
      rosette(g, 0, 400, 24, [BRIGHT.pink, BRIGHT.white, BRIGHT.yellow])
      g.restore()
    }
    g.fillStyle = BRIGHT.blue
    g.fillRect(362, 90, 556, h - 180)
    for (const x of [402, 878]) for (const y of [132, 388]) rosette(g, x, y, 36)
    g.textAlign = "center"
    g.textBaseline = "middle"
    const [words, y] = urdu ? (["پھر ملیں گے", 214] as const) : (["SEE YOU AGAIN", 234] as const)
    g.direction = urdu ? "rtl" : "ltr"
    g.font = urdu ? `700 92px ${urdu}` : "900 76px system-ui, sans-serif"
    g.lineWidth = 14
    g.strokeStyle = BRIGHT.red
    g.strokeText(words, 640, y, 400)
    g.fillStyle = BRIGHT.yellow
    g.fillText(words, 640, y, 400)
    g.direction = "ltr"
    g.font = "800 44px system-ui, sans-serif"
    g.fillStyle = BRIGHT.white
    g.fillText("KARACHI TO KHUNJERAB", 640, 366, 400)
    weather(g, w, h, 0.35)
  })
}

export interface ShopArt {
  width: number
  height: number
  wall: string
  trim: string
  urdu: string
  english: string
  /** New paint, without the dust. */
  fresh?: boolean
  goods: "tins" | "cloth" | "kites" | "sweets" | "posters" | "pots"
}

export function shopSign(shop: ShopArt, urdu: string | null) {
  const bases = { tins: BRIGHT.red, cloth: BRIGHT.blue, kites: BRIGHT.pink, sweets: BRIGHT.orange, posters: BRIGHT.ink, pots: BRIGHT.green }
  const base = bases[shop.goods]
  return sheet(768, 192, (g, w, h) => {
    g.fillStyle = base
    g.fillRect(0, 0, w, h)
    scallops(g, 0, 0, w, h, 15, BRIGHT.yellow, base)
    rosette(g, 74, h / 2, 46, [BRIGHT.white, BRIGHT.yellow, base])
    rosette(g, w - 74, h / 2, 46, [BRIGHT.white, BRIGHT.yellow, base])
    g.textAlign = "center"
    g.textBaseline = "middle"
    g.fillStyle = BRIGHT.white
    if (urdu) {
      g.font = "800 46px system-ui, sans-serif"
      g.fillText(shop.english, w * 0.35, h / 2 + 3, 230)
      g.direction = "rtl"
      g.font = `700 60px ${urdu}`
      g.fillStyle = BRIGHT.yellow
      g.fillText(shop.urdu, w * 0.67, h / 2 - 4, 220)
      g.direction = "ltr"
    } else {
      g.font = "800 76px system-ui, sans-serif"
      g.fillText(shop.english, w / 2, h / 2 + 4, w - 300)
    }
    weather(g, w, h, 0.3)
  })
}
