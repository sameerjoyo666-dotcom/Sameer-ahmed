import * as THREE from "three"
import type { Kit, Part } from "@/components/trip/kit"
import { BRIGHT, shopSign } from "@/components/trip/truck-art"

/** Places people know Karachi by. */
export function createKarachi({ keep, cube, ball, tube, cone, model, art, paint, add }: Kit, urduFont: string) {
  const spire = keep(new THREE.ConeGeometry(1, 1, 4).rotateY(Math.PI / 4))
  const STONE = "#f0c48c"
  const STONE_DARK = "#c98f5e"
  const SHADE = "#5a2f52"

  /** Merewether Tower, which the city just calls Tower. */
  const tower = () => {
    const parts: Part[] = [
      [cube, STONE_DARK, [0, 0.2, 0], [3.3, 0.4, 3.3]],
      [cube, STONE, [0, 0.5, 0], [2.8, 0.3, 2.8]],
      [cube, STONE, [0, 2.2, 0], [1.9, 3.2, 1.9]],
      [cube, STONE_DARK, [0, 3.85, 0], [2.3, 0.22, 2.3]],
      [cube, STONE, [0, 4.75, 0], [1.55, 1.7, 1.55]],
      [cube, STONE_DARK, [0, 5.66, 0], [1.85, 0.2, 1.85]],
      [spire, "#b4553f", [0, 6.75, 0], [1.1, 2.1, 1.1]],
      [ball, BRIGHT.yellow, [0, 7.85, 0], [0.1, 0.1, 0.1]],
    ]
    for (const x of [-1, 1])
      for (const z of [-1, 1]) {
        parts.push([cube, STONE_DARK, [x * 1.02, 2, z * 1.02], [0.42, 3.2, 0.42]], [spire, STONE, [x * 1.02, 4.3, z * 1.02], [0.28, 0.8, 0.28]])
        parts.push([cube, STONE_DARK, [x * 0.78, 4.75, z * 0.78], [0.24, 1.7, 0.24]], [spire, STONE, [x * 0.78, 6.1, z * 0.78], [0.2, 0.7, 0.2]])
      }
    for (let i = 0; i < 4; i += 1) {
      const turn = (i * Math.PI) / 2
      const at = (out: number, y: number): [number, number, number] => [Math.sin(turn) * out, y, Math.cos(turn) * out]
      const lie: [number, number, number] = i % 2 ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0]
      parts.push([cube, SHADE, at(0.95, 1.5), [0.8, 1.7, 0.1], [0, turn, 0]], [tube, SHADE, at(0.95, 2.35), [0.4, 0.1, 0.4], lie])
      // Clock faces.
      parts.push([tube, STONE_DARK, at(0.78, 4.8), [0.58, 0.08, 0.58], lie], [tube, "#fffdf5", at(0.8, 4.8), [0.48, 0.1, 0.48], lie])
      const face = (x: number, y: number, w: number, h: number): Part => [cube, SHADE, [Math.sin(turn) * 0.87 + Math.cos(turn) * x, 4.8 + y, Math.cos(turn) * 0.87 - Math.sin(turn) * x], [w, h, 0.03], [0, turn, 0]]
      parts.push(face(0, 0.15, 0.06, 0.34), face(0.11, 0, 0.26, 0.06))
    }
    return model(parts)
  }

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

  /** Teen Talwar, the three swords in Clifton. */
  const swords = () => {
    const tip = keep(new THREE.ConeGeometry(1, 1, 4).rotateY(Math.PI / 4))
    const parts: Part[] = [
      [tube, "#e8d7ea", [0, 0.14, 0], [2.4, 0.28, 2.4]],
      [tube, "#ffffff", [0, 0.4, 0], [1.8, 0.28, 1.8]],
    ]
    for (let i = 0; i < 3; i += 1) {
      const turn = (i / 3) * Math.PI * 2 + 0.3
      const at: [number, number] = [Math.sin(turn) * 0.85, Math.cos(turn) * 0.85]
      const spin: [number, number, number] = [0, turn, 0]
      parts.push(
        [cube, "#ffffff", [at[0], 0.95, at[1]], [0.3, 0.8, 0.3], spin],
        [cube, "#e8d7ea", [at[0], 1.4, at[1]], [1.1, 0.16, 0.34], spin],
        [cube, "#ffffff", [at[0], 3.3, at[1]], [0.62, 3.7, 0.2], spin],
        [tip, "#ffffff", [at[0], 5.6, at[1]], [0.44, 0.95, 0.15], spin]
      )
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
    add(group, cube, [side, side, side, side, art(shopSign(info, urduFont)), side], [0, 2, 0], [4.2, 1.05, 0.18])
    return group
  }

  return { tower, plaza, swords, umbrella, camel, cart, seaSign }
}
