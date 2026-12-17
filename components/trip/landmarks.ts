import * as THREE from "three"
import type { Kit, Part } from "@/components/trip/kit"
import { BRIGHT, shopSign, type ShopArt } from "@/components/trip/truck-art"

const SIGN: ShopArt = { width: 4, height: 4.3, fresh: true, wall: "", trim: "", urdu: "", english: "", goods: "tins" }

/** Wall, trim, shutters, floors, width. */
export function createLandmarks(kit: Kit, urduFont: string | null) {
  const { keep, paint, art, add, cube, tube, cone, join, model } = kit
  const ring = keep(new THREE.TorusGeometry(1, 0.16, 8, 20))

  /** The woven bed you sit on at a dhaba. */
  const charpai = (color: string) => {
    const parts: Part[] = [[cube, "#fff3d6", [0, 0.5, 0], [2.3, 0.08, 1.2]]]
    for (let i = 0; i < 5; i += 1) parts.push([cube, color, [-0.9 + i * 0.45, 0.55, 0], [0.2, 0.04, 1.2]])
    for (const x of [-1.15, 1.15]) for (const z of [-0.6, 0.6]) parts.push([tube, BRIGHT.red, [x, 0.36, z], [0.08, 0.72, 0.08]])
    for (const z of [-0.6, 0.6]) parts.push([cube, "#8f4a2b", [0, 0.5, z], [2.3, 0.12, 0.1]])
    return model(parts)
  }

  const chai = () =>
    model([
      [tube, "#ffffff", [0, 0.05, 0], [0.95, 0.1, 0.95]],
      [keep(new THREE.CylinderGeometry(0.72, 0.5, 1, 24)), "#ffffff", [0, 0.6, 0]],
      [tube, BRIGHT.pink, [0, 0.72, 0], [0.665, 0.16, 0.665]],
      [tube, "#c97a3d", [0, 1.09, 0], [0.64, 0.04, 0.64]],
      [ring, "#ffffff", [0.78, 0.66, 0], [0.28, 0.28, 0.4]],
    ])

  const peak = (color: string, snow: string) =>
    model([
      [keep(new THREE.ConeGeometry(3.6, 6.4, 6).toNonIndexed()), color, [0, 3.2, 0], [1, 1, 0.9], [0, 0.3, 0]],
      [keep(new THREE.ConeGeometry(1.72, 2.95, 6).toNonIndexed()), snow, [0, 5.06, 0.02], [1, 1, 0.9], [0, 0.3, 0]],
      [keep(new THREE.ConeGeometry(2.3, 3.8, 5).toNonIndexed()), color, [2.9, 1.9, 0.7], [1, 1, 0.9]],
      [keep(new THREE.ConeGeometry(1.06, 1.7, 5).toNonIndexed()), snow, [2.9, 3.02, 0.72], [1, 1, 0.9]],
    ])

  /** The gate at the top of the Karakoram Highway, across the road. */
  const gate = () => {
    const group = new THREE.Group()
    const parts: Part[] = []
    for (const x of [-2.5, 2.5]) {
      parts.push([cube, "#ffffff", [x, 1.9, 0], [0.9, 3.8, 1]])
      parts.push([cube, BRIGHT.green, [x, 0.3, 0], [1.1, 0.6, 1.2]])
      parts.push([cone, BRIGHT.green, [x, 4.4, 0], [0.7, 1.1, 0.7]])
    }
    group.add(model(parts))
    const side = paint(BRIGHT.ink)
    const info: ShopArt = { ...SIGN, goods: "pots", urdu: "خنجراب", english: "KHUNJERAB" }
    add(group, cube, [side, side, side, side, art(shopSign(info, urduFont)), side], [0, 3.6, 0], [5.6, 1.3, 0.6])
    return group
  }

  // --- Small things, scattered in numbers ----------------------------------------------
  const scatter = {
    rock: join([[keep(new THREE.DodecahedronGeometry(0.55)), "#fff2f0", [0, 0.2, 0], [1.2, 0.8, 1]], [keep(new THREE.DodecahedronGeometry(0.32)), "#f3e6ff", [0.7, 0.12, 0.3]]], false),
  }

  return { charpai, chai, peak, gate, scatter }
}
