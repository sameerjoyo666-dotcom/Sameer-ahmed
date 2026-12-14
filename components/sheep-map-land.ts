/** The painted land under the sheep: its shape, its colours and what blocks the way. */

export interface Land {
  /** Size in metres. `u` runs left to right and `v` from far to near, both 0–1. */
  width: number
  depth: number
}

type Point = readonly [number, number]

/** Painted area beyond the edge, as a share of the map, for loose tufts of grass. */
export const PAD = 0.05

export const RIVER_WIDTH = 1.75
const PATH_WIDTH = 1.15

const RIVER: Point[] = [
  [0.125, 0],
  [0.14, 0.27],
  [0.21, 0.52],
  [0.233, 0.64],
  [0.19, 0.81],
  [0.155, 1],
]
const PATH: Point[] = [
  [0.625, 0],
  [0.595, 0.3],
  [0.617, 0.52],
  [0.64, 0.72],
  [0.65, 1],
]

export const TREES = [
  { u: 0.025, v: 0.04, size: 1.3, pink: false },
  { u: 0.21, v: 0, size: 0.9, pink: false },
  { u: 0.53, v: -0.01, size: 0.85, pink: false },
  { u: 0.985, v: 0.02, size: 1.15, pink: false },
  { u: 0.07, v: 0.68, size: 1.25, pink: true },
  { u: 0.235, v: 0.95, size: 1.15, pink: false },
  { u: 0.965, v: 0.86, size: 1.6, pink: false },
]

/** Repeatable random numbers, so the land looks the same on every visit. */
export function seeded(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

/** Smooth curve through points that go from far to near. */
function along(points: Point[], v: number) {
  const last = points.length - 1
  let i = 0
  while (i < last - 1 && v > points[i + 1][1]) i += 1
  const [p0, p1, p2, p3] = [i - 1, i, i + 1, i + 2].map((n) => points[Math.min(last, Math.max(0, n))])
  const t = Math.min(1.2, Math.max(-0.2, (v - p1[1]) / (p2[1] - p1[1])))
  return (
    0.5 *
    (2 * p1[0] +
      (p2[0] - p0[0]) * t +
      (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t * t +
      (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * t * t * t)
  )
}

export const riverX = (land: Land, z: number) =>
  (along(RIVER, z / land.depth + 0.5) - 0.5) * land.width

const FIELDS: { color: string; lean: number; shape: Point[] }[] = [
  { color: "#a6bb40", lean: -0.15, shape: [[-0.1, -0.1], [0.43, -0.1], [0.5, 0.15], [0.59, 0.31], [0.45, 0.36], [0.36, 0.43], [0.2, 0.42], [-0.1, 0.58]] },
  { color: "#829f48", lean: 0.5, shape: [[0.05, 0.52], [0.16, 0.42], [0.31, 0.385], [0.365, 0.45], [0.355, 0.62], [0.34, 0.83], [0.22, 0.93], [0.1, 0.96], [0.04, 0.75]] },
  { color: "#6cac2d", lean: 0.75, shape: [[0.365, 0.43], [0.45, 0.36], [0.59, 0.31], [0.7, 0.42], [0.82, 0.5], [0.75, 0.72], [0.66, 0.87], [0.51, 1.1], [0.42, 0.93], [0.34, 0.83]] },
  { color: "#64a62b", lean: 0.95, shape: [[0.43, -0.1], [1.1, -0.1], [1.1, 0.42], [0.82, 0.5], [0.7, 0.42], [0.59, 0.31], [0.5, 0.15]] },
  { color: "#9cba3f", lean: 0.35, shape: [[0.82, 0.5], [1.1, 0.42], [1.1, 1.1], [0.98, 1.1], [0.87, 0.87], [0.75, 0.72]] },
  { color: "#d3ab41", lean: 1.2, shape: [[0.75, 0.72], [0.87, 0.87], [0.98, 1.1], [0.48, 1.1], [0.66, 0.87]] },
  { color: "#5c9d31", lean: 0.2, shape: [[0.34, 0.83], [0.42, 0.93], [0.51, 1.1], [0.1, 1.1], [0.22, 0.93]] },
]

const HEDGES: Point[][] = [
  [[0.43, -0.02], [0.5, 0.15], [0.585, 0.31]],
  [[0.585, 0.31], [0.45, 0.36], [0.365, 0.43]],
  [[0.6, 0.33], [0.7, 0.42], [0.82, 0.5]],
  [[0.8, -0.02], [0.86, 0.25], [0.885, 0.47]],
  [[0.82, 0.5], [0.9, 0.475], [1.02, 0.44]],
  [[0.82, 0.5], [0.79, 0.6], [0.75, 0.72]],
  [[0.75, 0.72], [0.66, 0.87], [0.51, 1.02]],
  [[0.75, 0.72], [0.87, 0.87], [0.98, 1.02]],
  [[0.365, 0.43], [0.355, 0.62], [0.34, 0.83]],
  [[0.34, 0.83], [0.28, 0.86], [0.235, 0.93]],
  [[0.34, 0.83], [0.42, 0.93], [0.51, 1.01]],
  [[0.05, 0.55], [0.06, 0.75], [0.07, 0.93]],
  [[0.14, 0.07], [0.2, 0.1], [0.24, 0.15], [0.3, 0.02]],
  [[0.24, 0.15], [0.235, 0.2], [0.215, 0.27]],
]

const FLOWERS: [number, number, number, number][] = [
  // u, v, spread, how many
  [0.06, 0.28, 0.06, 60], [0.36, 0.06, 0.05, 40], [0.29, 0.47, 0.06, 60], [0.53, 0.62, 0.08, 120],
  [0.82, 0.3, 0.06, 110], [0.94, 0.17, 0.05, 70], [0.86, 0.62, 0.07, 120], [0.95, 0.75, 0.06, 80],
  [0.6, 0.9, 0.06, 60], [0.09, 0.88, 0.05, 60], [0.82, 0.44, 0.06, 70], [0.12, 0.6, 0.05, 40],
]

const shade = (hex: string, by: number) => {
  const n = parseInt(hex.slice(1), 16)
  const part = (shift: number) => Math.min(255, Math.max(0, Math.round(((n >> shift) & 255) * by)))
  return `rgb(${part(16)} ${part(8)} ${part(0)})`
}

/**
 * Paints two pictures of the land: `color`, and `mask`, whose green channel is water and
 * blue is anything sheep cannot eat. A lower `sharpness` makes smaller pictures.
 */
export function paintLand(land: Land, sharpness = 1) {
  const random = seeded(11)
  const unit = 1800 / (land.width * (1 + PAD * 2))
  const w = 1800
  const h = Math.round(land.depth * (1 + PAD * 2) * unit)
  const X = (u: number) => (u + PAD) * land.width * unit
  const Y = (v: number) => (v + PAD) * land.depth * unit
  const create = (scale: number) => {
    const canvas = document.createElement("canvas")
    canvas.width = Math.round(w * scale)
    canvas.height = Math.round(h * scale)
    const g = canvas.getContext("2d")!
    g.scale(scale, scale)
    g.lineCap = g.lineJoin = "round"
    return { canvas, g }
  }

  const smooth = (g: CanvasRenderingContext2D, points: Point[]) => {
    g.beginPath()
    points.forEach(([u, v], i) => {
      if (i === 0) g.moveTo(X(u), Y(v))
      else if (i === points.length - 1) g.lineTo(X(u), Y(v))
      else {
        const [nu, nv] = points[i + 1]
        g.quadraticCurveTo(X(u), Y(v), X((u + nu) / 2), Y((v + nv) / 2))
      }
    })
  }
  const strip = (g: CanvasRenderingContext2D, points: Point[]) => {
    g.beginPath()
    for (let v = -0.06; v <= 1.06; v += 0.01) g.lineTo(X(along(points, v)), Y(v))
  }

  const { canvas: color, g } = create(sharpness)
  g.fillStyle = "#6aa931"
  g.fillRect(0, 0, w, h)
  for (const field of FIELDS) {
    g.save()
    g.beginPath()
    field.shape.forEach(([u, v]) => g.lineTo(X(u), Y(v)))
    g.closePath()
    g.fillStyle = field.color
    g.fill()
    g.clip()
    // Brush marks that all lean the same way, so each field reads as its own.
    const us = field.shape.map((p) => p[0])
    const vs = field.shape.map((p) => p[1])
    const [u0, u1] = [Math.min(...us), Math.max(...us)]
    const [v0, v1] = [Math.min(...vs), Math.max(...vs)]
    const marks = Math.round((u1 - u0) * (v1 - v0) * 5200)
    for (let i = 0; i < marks; i += 1) {
      const x = X(u0 + random() * (u1 - u0))
      const y = Y(v0 + random() * (v1 - v0))
      const long = (0.5 + random() * 1.3) * unit
      g.strokeStyle = shade(field.color, 0.9 + random() * 0.2)
      g.globalAlpha = 0.4
      g.lineWidth = (0.05 + random() * 0.12) * unit
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(x + Math.cos(field.lean) * long, y + Math.sin(field.lean) * long)
      g.stroke()
    }
    g.restore()
  }
  g.globalAlpha = 1

  // Hedges: a soft dark line roughened with dabs.
  for (const hedge of HEDGES) {
    smooth(g, hedge)
    g.strokeStyle = "rgb(47 118 28 / 0.45)"
    g.lineWidth = 0.62 * unit
    g.stroke()
    g.strokeStyle = "#37801f"
    g.lineWidth = 0.34 * unit
    g.stroke()
    for (let i = 0; i < hedge.length - 1; i += 1) {
      for (let k = 0; k < 26; k += 1) {
        const t = random()
        const u = hedge[i][0] + (hedge[i + 1][0] - hedge[i][0]) * t
        const v = hedge[i][1] + (hedge[i + 1][1] - hedge[i][1]) * t
        g.fillStyle = random() > 0.5 ? "rgb(46 112 27 / 0.5)" : "rgb(72 146 40 / 0.5)"
        g.beginPath()
        g.arc(
          X(u) + (random() - 0.5) * 0.4 * unit,
          Y(v) + (random() - 0.5) * 0.4 * unit,
          (0.06 + random() * 0.12) * unit,
          0,
          7
        )
        g.fill()
      }
    }
  }

  // Little blades and flowers.
  for (let i = 0; i < 2600; i += 1) {
    const x = random() * w
    const y = random() * h
    g.strokeStyle = random() > 0.35 ? "rgb(45 92 20 / 0.5)" : "rgb(225 235 130 / 0.5)"
    g.lineWidth = 0.035 * unit
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(x + (random() - 0.5) * 0.12 * unit, y - (0.1 + random() * 0.12) * unit)
    g.stroke()
  }
  for (const [u, v, spread, count] of FLOWERS) {
    for (let i = 0; i < count; i += 1) {
      const turn = random() * 7
      const far = Math.sqrt(random()) * spread
      g.fillStyle = random() > 0.25 ? "#f0b92e" : "#f6f1d8"
      g.beginPath()
      g.arc(X(u + Math.cos(turn) * far), Y(v + Math.sin(turn) * far * 1.4), (0.045 + random() * 0.045) * unit, 0, 7)
      g.fill()
    }
  }

  const lay = (points: Point[], color: string, width: number) => {
    strip(g, points)
    g.strokeStyle = color
    g.lineWidth = width * unit
    g.stroke()
  }
  lay(PATH, "#b79a55", PATH_WIDTH + 0.16)
  lay(PATH, "#e6cb91", PATH_WIDTH)
  lay(PATH, "#efdaa8", PATH_WIDTH * 0.5)
  lay(RIVER, "#7f8c3e", RIVER_WIDTH + 0.5)
  lay(RIVER, "#e0c383", RIVER_WIDTH + 0.28)
  lay(RIVER, "#5da0d8", RIVER_WIDTH)
  lay(RIVER, "#3f86cb", RIVER_WIDTH * 0.74)
  lay(RIVER, "#2d6cb9", RIVER_WIDTH * 0.42)
  const deep = g.createLinearGradient(0, Y(-0.02), 0, Y(0.14))
  deep.addColorStop(0, "rgb(20 55 190 / 0.9)")
  deep.addColorStop(1, "rgb(20 55 190 / 0)")
  strip(g, RIVER)
  g.strokeStyle = deep
  g.lineWidth = RIVER_WIDTH * unit
  g.stroke()

  const { canvas: mask, g: m } = create(sharpness / 2)
  m.fillStyle = "#000"
  m.fillRect(0, 0, w, h)
  m.globalCompositeOperation = "lighter"
  strip(m, RIVER)
  m.strokeStyle = "#0f0"
  m.lineWidth = RIVER_WIDTH * 0.92 * unit
  m.stroke()
  m.strokeStyle = "#00f"
  m.lineWidth = (RIVER_WIDTH + 0.4) * unit
  m.stroke()
  strip(m, PATH)
  m.lineWidth = (PATH_WIDTH + 0.16) * unit
  m.stroke()

  return { color, mask }
}
