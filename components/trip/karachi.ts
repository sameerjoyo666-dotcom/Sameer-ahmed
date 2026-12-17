import * as THREE from "three"
import type { Kit, Part } from "@/components/trip/kit"
import { BRIGHT, shopSign } from "@/components/trip/truck-art"

/** Places people know Karachi by. */
export function createKarachi({ keep, cube, ball, tube, cone, model, art, paint, add }: Kit, urduFont: string | null) {
  /** Habib Bank Plaza, the round tower. */
  const plaza = () => {
    const parts: Part[] = [
      [cube, "#e9d9ef", [0, 0.5, 0], [5.2, 1, 5.2]],
      [tube, "#f7ebf5", [0, 6, 0], [2, 10.4, 2]],
      [tube, "#e0cbe6", [0, 11.5, 0], [2.2, 0.7, 2.2]],
      [tube, "#f7ebf5", [0, 12.1, 0], [1.2, 0.8, 1.2]],
      [tube, BRIGHT.red, [0, 13.2, 0], [0.05, 1.8, 0.05]],
    ]
    for (let floor = 0; floor < 9; floor += 1) parts.push([tube, "#6a6fc4", [0, 1.9 + floor * 1.04, 0], [2.03, 0.5, 2.03]])
    for (let i = 0; i < 18; i += 1) {
      const turn = (i / 18) * Math.PI * 2
      parts.push([cube, "#ffffff", [Math.sin(turn) * 2.06, 6.1, Math.cos(turn) * 2.06], [0.16, 10.2, 0.16], [0, turn, 0]])
    }
    return model(parts)
  }

  // --- Sea View ----------------------------------------------------------------------------
  const umbrella = (color: string) => {
    const wedge = keep(new THREE.ConeGeometry(1.3, 0.62, 10, 1, false).toNonIndexed())
    const parts: Part[] = [
      [tube, "#fff6e3", [0, 1, 0], [0.05, 2, 0.05]],
      [wedge, color, [0, 2.1, 0]],
      [keep(new THREE.ConeGeometry(0.72, 0.36, 10)), "#fffaf0", [0, 2.27, 0]],
      [ball, color, [0, 2.46, 0], [0.09, 0.09, 0.09]],
    ]
    for (const x of [-0.75, 0.75]) parts.push([cube, color, [x, 0.3, 0.5], [0.5, 0.08, 1.2], [0.18, 0, 0]], [cube, "#fffaf0", [x, 0.52, -0.22], [0.5, 0.5, 0.08], [-0.4, 0, 0]])
    return model(parts)
  }

  /** The dressed-up camels that carry children along the beach. */
  const camel = () => {
    const FUR = "#d99a5b"
    const parts: Part[] = [
      [ball, FUR, [0, 1.5, 0], [0.85, 0.46, 0.4]],
      [ball, FUR, [-0.05, 1.95, 0], [0.4, 0.42, 0.3]],
      [tube, FUR, [0.95, 1.75, 0], [0.14, 0.8, 0.14], [0, 0, -0.75]],
      [tube, FUR, [1.25, 2.2, 0], [0.12, 0.7, 0.12]],
      [ball, FUR, [1.42, 2.56, 0], [0.32, 0.17, 0.16]],
      [ball, "#3a2430", [1.5, 2.64, 0.13], [0.03, 0.04, 0.03]],
      [cube, BRIGHT.red, [-0.05, 1.98, 0], [0.66, 0.12, 0.86]],
      [cube, BRIGHT.red, [-0.05, 1.62, 0.44], [0.8, 0.7, 0.06]],
      [cube, BRIGHT.red, [-0.05, 1.62, -0.44], [0.8, 0.7, 0.06]],
      [cube, BRIGHT.yellow, [-0.05, 1.34, 0.46], [0.84, 0.1, 0.06]],
      [cube, BRIGHT.blue, [-0.05, 1.7, 0.48], [0.4, 0.22, 0.04]],
      [tube, BRIGHT.pink, [1.24, 2, 0], [0.16, 0.1, 0.16]],
      [tube, BRIGHT.yellow, [1.24, 2.2, 0], [0.15, 0.06, 0.15]],
      [tube, FUR, [-0.95, 1.4, 0], [0.04, 0.6, 0.04], [0, 0, -0.4]],
    ]
    for (const x of [-0.5, 0.5]) for (const z of [-0.2, 0.2]) parts.push([tube, FUR, [x, 0.65, z], [0.09, 1.3, 0.09]], [ball, "#b87a43", [x + 0.04, 0.06, z], [0.14, 0.08, 0.12]])
    return model(parts)
  }

  /** Roasted corn, on wheels. */
  const cart = () => {
    const parts: Part[] = [
      [cube, BRIGHT.pink, [0, 0.8, 0], [1.9, 0.5, 1]],
      [cube, BRIGHT.yellow, [0, 1.08, 0], [2.1, 0.1, 1.2]],
      [cone, BRIGHT.green, [0, 2.7, 0], [1.5, 0.6, 1.1]],
    ]
    for (const x of [-0.85, 0.85]) parts.push([tube, "#fffaf0", [x, 1.8, 0], [0.04, 1.5, 0.04]])
    for (const z of [-0.55, 0.55]) parts.push([tube, "#3a1d52", [0.4, 0.36, z], [0.36, 0.08, 0.36], [Math.PI / 2, 0, 0]], [tube, BRIGHT.yellow, [0.4, 0.36, z], [0.2, 0.1, 0.2], [Math.PI / 2, 0, 0]])
    for (let i = 0; i < 6; i += 1) parts.push([ball, "#ffd23f", [-0.7 + i * 0.28, 1.22, 0.1 + (i % 2) * 0.2], [0.1, 0.09, 0.28]])
    return model(parts)
  }

  const seaSign = () => {
    const group = new THREE.Group()
    const parts: Part[] = []
    for (const x of [-1.9, 1.9]) parts.push([tube, "#fffaf0", [x, 1.3, 0], [0.12, 2.6, 0.12]], [ball, BRIGHT.yellow, [x, 2.7, 0], [0.2, 0.2, 0.2]])
    group.add(model(parts))
    const side = paint(BRIGHT.ink)
    const info = { width: 4, height: 4, wall: "", trim: "", urdu: "سی ویو", english: "SEA VIEW", goods: "cloth" as const }
    const face = art(shopSign(info, urduFont))
    add(group, cube, [side, side, side, side, face, face], [0, 2, 0], [4.2, 1.05, 0.18])
    return group
  }

  return { plaza, umbrella, camel, cart, seaSign }
}
