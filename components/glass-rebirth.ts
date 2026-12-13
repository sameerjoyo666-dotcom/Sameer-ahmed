/** Rebuilds an element out of flying glass shards, then lets the glass dissolve. */

import { copyPiece, pieceRect, type Piece } from "@/components/spider-pieces"

type Point = [number, number]

export const REBIRTH_MS = 1500
const REVEAL_MS = 1120

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/** Splits a box into irregular triangles on a jittered grid. */
function shatter(width: number, height: number): Point[][] {
  const cols = clamp(Math.round(Math.sqrt((9 * width) / height)), 2, 10)
  const rows = clamp(Math.round(9 / cols), 1, 4)
  const points: Point[][] = []
  for (let r = 0; r <= rows; r += 1) {
    points.push([])
    for (let c = 0; c <= cols; c += 1) {
      const jitterX = c === 0 || c === cols ? 0 : (Math.random() - 0.5) * 0.62
      const jitterY = r === 0 || r === rows ? 0 : (Math.random() - 0.5) * 0.62
      points[r].push([((c + jitterX) / cols) * width, ((r + jitterY) / rows) * height])
    }
  }
  const shards: Point[][] = []
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const [a, b, d, e] = [points[r][c], points[r][c + 1], points[r + 1][c + 1], points[r + 1][c]]
      if (Math.random() > 0.5) shards.push([a, b, d], [a, d, e])
      else shards.push([a, b, e], [b, d, e])
    }
  }
  return shards
}

function div(className: string, style: Partial<CSSStyleDeclaration> = {}) {
  const node = document.createElement("div")
  node.className = className
  Object.assign(node.style, style)
  return node
}

/**
 * Plays inside `layer`, which must scroll (or stay fixed) together with the element.
 * Calls `onReveal` when the real element should take over. Returns a cancel function.
 */
export function playGlassRebirth(layer: HTMLElement, el: Piece, onReveal: () => void) {
  const rect = pieceRect(el)
  const origin = layer.getBoundingClientRect()
  const { width, height } = rect
  const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || Math.min(14, height / 3)

  const root = div("glass-rebirth", {
    left: `${rect.left - origin.left}px`,
    top: `${rect.top - origin.top}px`,
    width: `${width}px`,
    height: `${height}px`,
  })

  // Frosted pane the shards land on.
  const pane = div("glass-pane", { borderRadius: `${radius}px` })
  root.append(pane)
  pane.animate(
    [
      { opacity: 0, transform: "scale(0.82)", easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
      { opacity: 1, transform: "scale(1.015)", offset: 0.34 },
      { opacity: 1, transform: "scale(1)", offset: 0.74, easing: "ease-out" },
      { opacity: 0, transform: "scale(1.03)" },
    ],
    { duration: REBIRTH_MS, fill: "both" }
  )

  const reach = clamp(Math.max(width, height) * 0.55, 140, 420)
  // Outer shards are cut past the box, so shadows and overhangs are not cropped.
  const bleed = (v: number, max: number) => (v <= 0.5 ? -48 : v >= max - 0.5 ? max + 48 : v)

  shatter(width, height).forEach((points) => {
    const cx = points.reduce((sum, p) => sum + p[0], 0) / 3
    const cy = points.reduce((sum, p) => sum + p[1], 0) / 3
    const angle = Math.atan2(cy - height / 2, cx - width / 2) + (Math.random() - 0.5) * 0.9
    const distance = reach * (0.55 + Math.random() * 0.6)

    const shard = div("glass-shard", { transformOrigin: `${cx}px ${cy}px` })
    const cut = div("absolute inset-0", {
      clipPath: `polygon(${points.map(([x, y]) => `${bleed(x, width)}px ${bleed(y, height)}px`).join(",")})`,
    })
    const tint = div("glass-tint", { borderRadius: `${radius}px` })
    cut.append(copyPiece(el, rect), tint)

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg")
    svg.setAttribute("class", "glass-edge")
    const edge = document.createElementNS("http://www.w3.org/2000/svg", "polygon")
    edge.setAttribute("points", points.map((p) => p.join(",")).join(" "))
    svg.append(edge)
    shard.append(cut, svg)
    root.append(shard)

    // Shards nearest the middle land first, so the item grows outwards.
    const spread = Math.hypot((cx - width / 2) / width, (cy - height / 2) / height)
    const delay = spread * 260 + Math.random() * 90
    const spin = () => Math.round((Math.random() - 0.5) * 320)
    shard.animate(
      [
        {
          opacity: 0,
          transform: `translate3d(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance - 40}px, 160px) rotateX(${spin()}deg) rotateY(${spin()}deg) rotateZ(${spin() / 2}deg) scale(0.35)`,
        },
        { opacity: 1, offset: 0.3 },
        { opacity: 1, transform: "translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg) rotateZ(0deg) scale(1)" },
      ],
      { duration: 700, delay, easing: "cubic-bezier(0.22, 1.12, 0.36, 1)", fill: "both" }
    )
    // Cracks and tint heal once everything has landed.
    for (const part of [tint, svg]) {
      part.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 320,
        delay: 860 + spread * 160,
        easing: "ease-out",
        fill: "both",
      })
    }
  })

  // A band of light crosses the glass as it turns solid.
  const shine = div("glass-shine", { borderRadius: `${radius}px` })
  const beam = div("glass-beam")
  shine.append(beam)
  root.append(shine)
  beam.animate(
    [
      { opacity: 0, transform: "translateX(-110%) skewX(-18deg)" },
      { opacity: 1, offset: 0.25 },
      { opacity: 1, offset: 0.7 },
      { opacity: 0, transform: "translateX(260%) skewX(-18deg)" },
    ],
    { duration: 620, delay: 840, easing: "cubic-bezier(0.4, 0, 0.3, 1)", fill: "both" }
  )

  layer.append(root)

  const reveal = window.setTimeout(() => {
    root.querySelectorAll(".glass-shard").forEach((shard) =>
      shard.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: "forwards" })
    )
    onReveal()
  }, REVEAL_MS)
  const done = window.setTimeout(() => root.remove(), REBIRTH_MS + 40)

  return () => {
    window.clearTimeout(reveal)
    window.clearTimeout(done)
    root.remove()
  }
}
