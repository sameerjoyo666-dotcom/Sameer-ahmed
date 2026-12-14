import * as THREE from "three"
import type { Kit } from "@/components/trip/kit"
import type { FetchModel } from "@/components/trip/models"
import { sheet } from "@/components/trip/truck-art"

/** One of the designs: where its picture is, and its width for a height of 1. */
export interface Design {
  src: string
  shape: number
}

export interface DesignBoard {
  group: THREE.Group
  /** The designs on it, for the pointer. Each has the number of its photo. */
  cards: THREE.Object3D[]
  load: () => void
  /** The design under the pointer comes forward. */
  step: (delta: number, hovered: THREE.Object3D | null, still: boolean) => void
  middle: THREE.Vector3
  wide: number
  tall: number
}

/** How high the lower edge of the board is. */
const FOOT = 1.5

/** Where a design hangs: its pin, its middle, how it is turned (degrees), its longest side, and which shape suits the spot. */
type Spot = [pinX: number, pinY: number, x: number, y: number, turn: number, size: number, fits: "wide" | "tall" | "any"]
const SPOTS: Spot[] = [
  // Where the old photographs were, on their own pins.
  [-3.71, 4.05, -3.78, 3.77, -17, 1.25, "wide"],
  [-3.19, 3.54, -3.26, 3.13, -9, 1.2, "tall"],
  [-2.86, 3.02, -2.84, 2.6, 13, 1.2, "tall"],
  [-1.08, 3.95, -1.01, 3.71, 9, 1.25, "wide"],
  [-0.37, 0.78, -0.43, 0.57, -8, 1.15, "wide"],
  [0.91, 0.74, 0.96, 0.55, 17, 1.15, "wide"],
  [3.32, 3.39, 3.26, 3.14, -17, 1.2, "wide"],
  [3.85, 3.47, 4.06, 3.16, 18, 1.3, "wide"],
  [3.27, 1.68, 3.31, 1.45, 10, 1.2, "wide"],
  [1.57, 4.24, 1.63, 3.97, 3, 1.25, "wide"],
  // On the map, some of them where the red string goes.
  [-1.73, 2.53, -1.73, 2.09, 4, 0.95, "any"],
  [-1.56, 1.35, -1.6, 0.97, -6, 0.85, "any"],
  [0.89, 2.54, 0.91, 2.12, -4, 0.9, "any"],
  [1.51, 2.08, 1.6, 1.62, 6, 0.95, "any"],
  [-0.72, 2.98, -0.74, 2.56, 5, 0.9, "any"],
  [0.1, 3.36, 0.12, 2.93, -5, 0.95, "any"],
  [0.14, 2.2, 0.1, 1.76, 4, 0.95, "any"],
  [-0.74, 1.86, -0.72, 1.45, -4, 0.88, "any"],
  [1.94, 3.07, 1.96, 2.66, -3, 0.9, "any"],
  [0.96, 1.5, 0.9, 1.22, -7, 0.7, "wide"],
  [-3.35, 1.72, -3.33, 1.33, 5, 0.9, "any"],
]

/** Takes a design for each spot that suits its shape, spread over all of them. */
function choose(designs: Design[]) {
  const left = designs.map((_, i) => i)
  return SPOTS.flatMap((spot, n) => {
    const good = left.filter((i) => {
      const { shape } = designs[i]
      return spot[6] === "wide" ? shape > 1.25 && shape < 1.95 : spot[6] === "tall" ? shape > 0.55 && shape < 0.85 : shape > 0.55
    })
    const from = good.length ? good : left
    if (!from.length) return []
    const photo = from[(n * 7) % from.length]
    left.splice(left.indexOf(photo), 1)
    return [{ spot, photo }]
  })
}

/** The "Investigation Board" model, with designs pinned where its photographs were. The front faces +z. */
export function createDesignBoard(kit: Kit, designs: Design[], light: boolean, fetchModel: FetchModel): DesignBoard {
  const { keep, cube, paint, add, picture } = kit
  const group = new THREE.Group()
  const wood = paint("#3a2a20")
  for (const x of [-3.1, 3.1]) {
    add(group, cube, wood, [x, 2.9, -0.22], [0.26, 5.8, 0.22])
    add(group, cube, wood, [x, 0.1, -0.1], [0.34, 0.2, 1.5])
  }
  add(group, cube, wood, [0, 1.15, -0.22], [6.2, 0.2, 0.16])

  // A floor under the board, and a desk to work at beside it.
  const floor = paint("#6b4a35")
  for (let i = 0; i < 5; i += 1) add(group, cube, i % 2 ? floor : paint("#7a563e"), [1.8, 0.06, -1.2 + i * 0.66], [13, 0.12, 0.62])
  const desk = new THREE.Group()
  desk.position.set(6.3, 0.12, 0.15)
  desk.rotation.y = -0.12
  desk.scale.setScalar(0.66)
  group.add(desk)

  const chosen = choose(designs)
  const columns = 6
  const rows = Math.ceil(chosen.length / columns)
  const cell = light ? 220 : 400
  // All the designs share one picture, so they come in and are drawn together.
  const canvas = sheet(columns * cell, Math.max(1, rows) * cell, () => {})
  const map = picture(canvas)
  const paper = keep(new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide, color: "#b9b5ad", emissive: "#ffffff", emissiveMap: map, emissiveIntensity: 0.12 }))

  interface Pinned {
    card: THREE.Group
    home: THREE.Vector3
    turn: number
    /** 0 on the board, 1 in front of it. */
    out: number
  }
  const pinned: Pinned[] = []
  const cards: THREE.Object3D[] = []
  const middle = new THREE.Vector3(0.1, FOOT + 1.85, 0)

  let asked = false
  let gone = false
  keep({ dispose: () => void (gone = true) })
  const load = () => {
    if (asked) return
    asked = true
    fetchModel("desk", (model) => desk.add(model))
    fetchModel("board", (model) => {
      const pin = model.getObjectByName("pin")
      const board = model.getObjectByName("board")
      if (board) {
        board.position.y = FOOT
        group.add(board)
      }
      if (!(pin instanceof THREE.Mesh)) return
      for (const { card } of pinned) {
        const own = new THREE.Mesh(pin.geometry, pin.material)
        own.castShadow = true
        own.position.set(0, 0, 0.02)
        card.add(own)
      }
    })

    const g = canvas.getContext("2d")!
    const coming = chosen.map(({ spot, photo }, i) => {
      const { src, shape } = designs[photo]
      const [pinX, pinY, x, y, turn, size] = spot
      const [wide, tall] = shape > 1 ? [size, size / shape] : [size * shape, size]
      // The picture on the sheet, as large as it fits.
      const room = cell - 8
      const [w, h] = shape > 1 ? [room, room / shape] : [room * shape, room]
      const [left, top] = [(i % columns) * cell + (cell - w) / 2, Math.floor(i / columns) * cell + (cell - h) / 2]

      // Hung from its pin, and curling a little at the corners.
      const angle = turn * THREE.MathUtils.DEG2RAD
      const down = new THREE.Vector2(x - pinX, y - pinY).rotateAround(new THREE.Vector2(), -angle)
      const leaf = keep(new THREE.PlaneGeometry(wide, tall, 6, 6))
      const { position, uv } = leaf.attributes
      for (let k = 0; k < position.count; k += 1) {
        const [u, v] = [uv.getX(k), uv.getY(k)]
        const corner = Math.abs(u - 0.5) * 2 * (1 - v)
        position.setXYZ(k, position.getX(k) + down.x, position.getY(k) + down.y, corner * corner * 0.09 + (1 - v) * 0.015)
        uv.setXY(k, (left + u * w) / canvas.width, 1 - (top + (1 - v) * h) / canvas.height)
      }
      leaf.computeVertexNormals()
      const face = new THREE.Mesh(leaf, paper)
      face.castShadow = face.receiveShadow = true
      face.visible = false
      const card = new THREE.Group()
      card.add(face)
      const home = new THREE.Vector3(pinX, FOOT + pinY, 0.075 + (i % 4) * 0.012)
      card.position.copy(home)
      card.rotation.z = angle
      card.userData.photo = photo
      group.add(card)
      cards.push(card)
      pinned.push({ card, home, turn: angle, out: 0 })

      return new Promise<void>((done) => {
        const image = new Image()
        image.onerror = () => done()
        image.onload = () => {
          if (gone) return done()
          const edge = cell * 0.025
          g.fillStyle = "#f5f1e8"
          g.fillRect(left - 4, top - 4, w + 8, h + 8)
          g.drawImage(image, left + edge, top + edge, w - edge * 2, h - edge * 2)
          face.visible = true
          done()
        }
        image.src = src
      })
    })
    void Promise.all(coming).then(() => {
      if (!gone) map.needsUpdate = true
    })
  }

  const step = (delta: number, hovered: THREE.Object3D | null, still: boolean) => {
    for (const item of pinned) {
      const to = item.card === hovered ? 1 : 0
      if (item.out === to) continue
      item.out = still || Math.abs(item.out - to) < 0.002 ? to : THREE.MathUtils.damp(item.out, to, 11, delta)
      const { card, home, turn, out } = item
      // Towards the middle of the board as it grows, so it stays in view.
      card.position.set(THREE.MathUtils.lerp(home.x, home.x * 0.72, out), THREE.MathUtils.lerp(home.y, middle.y + (home.y - middle.y) * 0.5 + 0.75, out), home.z + out * 0.9)
      card.rotation.z = turn * (1 - out)
      card.scale.setScalar(1 + out * 1.3)
    }
  }
  return { group, cards, load, step, middle, wide: 8.9, tall: 5.4 }
}
