import * as THREE from "three"
import type { Kit } from "@/components/trip/kit"
import { createDesignBoard, type Design, type DesignBoard } from "@/components/trip/design-board"
import type { FetchModel } from "@/components/trip/models"
import { sheet } from "@/components/trip/truck-art"

type Vec3 = [number, number, number]

/** A shop by the road. The front faces +z. */
export interface Shop {
  group: THREE.Group
  /** The point to look at, when somebody visits. */
  middle: THREE.Vector3
  /** Where steam comes out. */
  steam?: Vec3[]
  /** Posts to drive around. */
  posts: [number, number][]
  /** The board with designs, next to the first shop. */
  board?: DesignBoard
  /** Moves its sign and the lights round it. */
  alive: (clock: number) => void
  /** Fetches the models, once somebody is on the way. */
  load: () => void
}

interface Plan {
  english: string
  urdu: string
  /** How high its middle is. */
  middle: number
  /** How far its piece of land goes into the ground. */
  sink?: number
  /** The side of the sign: 1 right, -1 left. */
  side: 1 | -1
  steam?: Vec3[]
  /** Something that stands next to it. */
  extra?: { file: string; at: Vec3; turn: number; r: number; scale: number }
}

const INK = "#2b2724"
const CREAM = "#f3eadb"

const PLANS: Record<"bazaar" | "dhaba" | "store" | "valley" | "mountains" | "contact", Plan> = {
  bazaar: { english: "My work", urdu: "میرا کام", middle: 3.2, side: -1 },
  dhaba: { english: "Skills", urdu: "ہنر", middle: 2.8, sink: 0.55, side: -1, extra: { file: "computers", at: [7.6, 0, 0.6], turn: 0.75, r: 1.6, scale: 0.72 } },
  store: { english: "Experience", urdu: "تجربہ", middle: 2.6, sink: 0.35, side: 1 },
  valley: { english: "Testimonials", urdu: "تاثرات", middle: 3.4, side: -1 },
  mountains: { english: "Services", urdu: "خدمات", middle: 3.4, side: 1 },
  contact: { english: "Contact", urdu: "رابطہ", middle: 3.3, side: -1, steam: [[-0.2, 6.9, -0.4]] },
}

export function createShops(kit: Kit, urduFont: string | null, designs: Design[], fetchModel: FetchModel, light: boolean) {
  const { keep, cube, ball, paint, add, picture } = kit
  const LAMPS = 34
  const lampPaint = keep(new THREE.MeshBasicMaterial({ color: "#ffffff" }))
  const spot = new THREE.Matrix4()
  const glow = new THREE.Color()
  /** A plain board on two legs, by the road. */
  const sign = ({ english, urdu, side }: Plan) => {
    const board = new THREE.Group()
    const face = keep(
      new THREE.MeshLambertMaterial({
        emissive: "#ffffff",
        emissiveIntensity: 0.45,
        map: picture(
          sheet(640, 256, (g, w, h) => {
            g.fillStyle = INK
            g.fillRect(0, 0, w, h)
            g.textAlign = "center"
            g.textBaseline = "middle"
            g.fillStyle = CREAM
            g.font = "700 96px system-ui, sans-serif"
            g.fillText(english, w / 2, urduFont ? 98 : h / 2 + 6, w - 60)
            if (!urduFont) return
            g.fillStyle = "#cdb892"
            g.direction = "rtl"
            g.font = `700 60px ${urduFont}`
            g.fillText(urdu, w / 2, 192, w - 60)
          })
        ),
      })
    )
    const wood = paint("#6d4c36")
    for (const x of [-1.35, 1.35]) add(board, cube, wood, [x, 1.4, 0], [0.16, 2.8, 0.16])
    face.emissiveMap = face.map
    // The board hangs from a bar between the legs, and swings in the wind.
    add(board, cube, wood, [0, 2.78, 0], [3.1, 0.12, 0.12])
    for (const x of [-1.35, 1.35]) add(board, ball, wood, [x, 2.86, 0], [0.12, 0.12, 0.12])
    const hung = new THREE.Group()
    hung.position.set(0, 2.72, 0.12)
    board.add(hung)
    add(hung, cube, [wood, wood, wood, wood, face, wood], [0, -0.74, 0], [3.2, 1.28, 0.14])
    // Lights run round the edge.
    const lamps = new THREE.InstancedMesh(ball, lampPaint, LAMPS)
    for (let i = 0; i < LAMPS; i += 1) {
      const [w, h] = [3.1, 1.18]
      const t = (i / LAMPS) * 2 * (w + h)
      const [x, y] = t < w ? [t - w / 2, h / 2] : t < w + h ? [w / 2, h / 2 - (t - w)] : t < 2 * w + h ? [w / 2 - (t - w - h), -h / 2] : [-w / 2, -h / 2 + (t - 2 * w - h)]
      lamps.setMatrixAt(i, spot.makeScale(0.052, 0.052, 0.052).setPosition(x, y - 0.74, 0.1))
      lamps.setColorAt(i, glow.set("#ffd257"))
    }
    hung.add(keep(lamps))
    const late = side * 1.3 + english.length
    const alive = (clock: number) => {
      const wind = kit.weather.now.wind
      hung.rotation.x = (Math.sin(clock * 1.7 + late) * 0.055 + Math.sin(clock * 2.9 + late) * 0.025) * wind
      hung.rotation.z = Math.sin(clock * 1.1 + late) * 0.012 * wind
      face.emissiveIntensity = 0.45 + 0.08 * Math.sin(clock * 2.2 + late)
      for (let i = 0; i < LAMPS; i += 1) {
        const on = 0.5 + 0.5 * Math.sin(clock * 5 - (i / LAMPS) * Math.PI * 8)
        lamps.setColorAt(i, glow.setRGB(0.5 + on * 0.8, 0.24 + on * 0.72, 0.05 + on * 0.4))
      }
      lamps.instanceColor!.needsUpdate = true
    }
    board.position.set(side * 5.6, 0, 4.6)
    return { board, alive }
  }

  const make = (id: keyof typeof PLANS): Shop => {
    const plan = PLANS[id]
    const group = new THREE.Group()
    const house = new THREE.Group()
    house.position.y = -(plan.sink ?? 0)
    const { board: post, alive } = sign(plan)
    group.add(house, post)
    const board = id === "bazaar" && designs.length > 0 ? createDesignBoard(kit, designs, light, fetchModel) : undefined
    const extra = new THREE.Group()
    const posts: Shop["posts"] = [[plan.side * 5.6, 4.6]]
    if (board) {
      board.group.position.set(9.2, 0, 2.6)
      board.group.rotation.y = -0.22
      group.add(board.group)
      posts.push([6, 2], [8, 2.4], [10.2, 2.9], [12.4, 3.4], [15, 3.6])
    }
    if (plan.extra) {
      extra.scale.setScalar(plan.extra.scale)
      const { at, turn, r } = plan.extra
      extra.position.set(...at)
      extra.rotation.y = turn
      group.add(extra)
      posts.push([at[0] - r, at[2]], [at[0], at[2]], [at[0] + r, at[2]])
    }
    let asked = false
    const load = () => {
      if (asked) return
      asked = true
      fetchModel(id, (model) => {
        model.traverse((part) => {
          if (part instanceof THREE.Mesh) part.material.defines = { ...part.material.defines, LEAF: 3 }
        })
        house.add(model)
      })
      board?.load()
      if (plan.extra) fetchModel(plan.extra.file, (model) => extra.add(model))
    }
    return { group, middle: new THREE.Vector3(0, plan.middle, 0.4), steam: plan.steam, posts, board, alive, load }
  }
  return { bazaar: make("bazaar"), dhaba: make("dhaba"), store: make("store"), valley: make("valley"), mountains: make("mountains"), contact: make("contact") }
}
