import * as THREE from "three"
import type { Kit, Part } from "@/components/trip/kit"
import { BRIGHT, panelArt, shopSign, type ShopArt } from "@/components/trip/truck-art"

const SIGN: ShopArt = { width: 4, height: 4.3, fresh: true, wall: "", trim: "", urdu: "", english: "", goods: "tins" }

/** Wall, trim, shutters, floors, width. */
export function createLandmarks(kit: Kit, urduFont: string) {
  const { keep, paint, art, add, cube, tube, cone, join, model } = kit
  const half = keep(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2))
  const ring = keep(new THREE.TorusGeometry(1, 0.16, 8, 20))
  const square = keep(new THREE.CylinderGeometry(1, 1.22, 1, 4).rotateY(Math.PI / 4))

  /** Mazar-e-Quaid, Karachi. */
  const mazar = () => {
    const arch: Part[] = [0, 1].flatMap((k): Part[] => [
      [cube, k ? "#3aa6b9" : "#e6e0f5", [0, 1.45, 2.14 + k * 0.06], [1.5 - k * 0.4, 1.9 - k * 0.2, 0.3], [-0.14, 0, 0]],
      [tube, k ? "#3aa6b9" : "#e6e0f5", [0, 2.4 - k * 0.1, 2 + k * 0.06], [0.75 - k * 0.2, 0.3, 0.75 - k * 0.2], [Math.PI / 2 - 0.14, 0, 0]],
    ])
    return model([
      [cube, "#ffe9d6", [0, 0.15, 0], [8, 0.3, 8]],
      [cube, "#fff6ee", [0, 0.45, 0], [6.8, 0.3, 6.8]],
      [square, "#ffffff", [0, 2.2, 0], [2.6, 3.2, 2.6]],
      [half, "#ffffff", [0, 3.8, 0], [2.1, 2.3, 2.1]],
      [tube, BRIGHT.yellow, [0, 6.35, 0], [0.06, 0.8, 0.06]],
      ...arch,
    ])
  }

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

  /** A painted wooden boat. */
  const boat = (color: string, sail: string) => {
    const group = new THREE.Group()
    const side = new THREE.Shape()
    side.moveTo(-2.9, 1.25)
    side.quadraticCurveTo(-2, 0.45, 0, 0.5)
    side.quadraticCurveTo(2, 0.45, 2.9, 1.25)
    side.quadraticCurveTo(2.2, -0.35, 0, -0.35)
    side.quadraticCurveTo(-2.2, -0.35, -2.9, 1.25)
    const hull = keep(new THREE.ExtrudeGeometry(side, { depth: 1.3, bevelSize: 0.1, bevelThickness: 0.12, bevelSegments: 2, curveSegments: 10 }))
    const wing = new THREE.Shape()
    wing.moveTo(0, 0)
    wing.quadraticCurveTo(1.9, 1, 0, 3.4)
    wing.lineTo(0, 0)
    const cloth = keep(new THREE.ExtrudeGeometry(wing, { depth: 0.05, bevelEnabled: false, curveSegments: 10 }))
    group.add(
      model([
        [hull, color, [0, 0, -0.65]],
        [cube, BRIGHT.yellow, [0, 0.53, 0], [3.6, 0.08, 1.4]],
        [tube, "#7c4327", [0.4, 2.2, 0], [0.07, 3.8, 0.07]],
        [cloth, sail, [0.48, 0.95, 0]],
        [cube, BRIGHT.red, [-1, 1.5, 0], [1.6, 0.1, 1.5]],
      ])
    )
    add(group, cube, art(panelArt(BRIGHT.pink, BRIGHT.blue)), [-1, 0.98, 0], [1.4, 0.95, 1.2])
    return group
  }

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

  return { mazar, charpai, chai, boat, peak, gate, scatter }
}
