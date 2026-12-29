import * as THREE from "three"
import { playHorn } from "@/components/trip/horn"
import { createKarachi } from "@/components/trip/karachi"
import { createKit, type Part } from "@/components/trip/kit"
import { createLandmarks } from "@/components/trip/landmarks"
import { letterGeometry } from "@/components/trip/letters"
import { createProps } from "@/components/trip/props"
import { createRickshaw } from "@/components/trip/rickshaw"
import type { Design } from "@/components/trip/design-board"
import type { FocusSpot, Outlined } from "@/components/trip/focus"
import { createModels } from "@/components/trip/models"
import { createSea } from "@/components/trip/sea"
import { createShops, type Shop } from "@/components/trip/shops"
import { BRIGHT, sheet } from "@/components/trip/truck-art"
import { createFall, type Weather } from "@/components/trip/weather"
import { createSeasons } from "@/components/trip/seasons"
import { createTruck } from "@/components/trip/vehicles"

/** In driving order. Each one gets its own stretch of the zigzag. */
const STOPS = ["top", "city", "seaview", "bazaar", "dhaba", "store", "valley", "mountains", "contact"] as const
export type StopId = (typeof STOPS)[number]
export type Side = "left" | "right"
/** Following the page, or driving freely. */
export type Mode = "scroll" | "drive"
const stopOf = (id: StopId) => STOPS.indexOf(id)

interface Mood {
  ground: string
  grass: string
  sun: string
  shade: string
  /** How brightly the lamps glow. */
  lamps: number
}

/** The land changes along the way, in quiet colours: sand, a green valley, stone in the mountains, evening. */
export const MOODS: Record<StopId, Mood> = {
  top: { ground: "#dcb892", grass: "#b99a6a", sun: "#ffe9cc", shade: "#b9b3cc", lamps: 0.2 },
  city: { ground: "#d8b596", grass: "#b3956e", sun: "#ffe7cb", shade: "#b9b3cc", lamps: 0.2 },
  seaview: { ground: "#e2c79c", grass: "#bda674", sun: "#ffeed2", shade: "#b4bccf", lamps: 0.1 },
  bazaar: { ground: "#cfb294", grass: "#9f9a6c", sun: "#ffe8cc", shade: "#b5b3c6", lamps: 0.3 },
  dhaba: { ground: "#d5a878", grass: "#a98f58", sun: "#ffe6c4", shade: "#b9b0c4", lamps: 0.2 },
  store: { ground: "#dcc39b", grass: "#a8a06a", sun: "#ffedd0", shade: "#b4b8c8", lamps: 0.2 },
  valley: { ground: "#9fb67c", grass: "#7f9f5c", sun: "#fff0cf", shade: "#adbccb", lamps: 0.1 },
  mountains: { ground: "#c9cfd6", grass: "#a3b0ae", sun: "#fff1e0", shade: "#aebdd6", lamps: 0.2 },
  contact: { ground: "#a68a78", grass: "#86765c", sun: "#ffd3a8", shade: "#a09ec0", lamps: 0.8 },
}

/** Where a stop's words sit on the page, in pixels. */
export interface Stop {
  id: StopId
  /** The side of the screen left free for the rickshaw. */
  free: Side
  top: number
  bottom: number
}

export interface PageLayout {
  width: number
  /** Height of the screen. */
  view: number
  stops: Stop[]
}

export interface WorldHandle {
  /** Lets the city come up, once everything has arrived. */
  open: () => void
  honk: () => void
  /** Drives like a car, by the keys held down: 1 for the accelerator or -1 for back, -1 or 1 to turn left or right, and the brake. */
  wheel: (gas: number, turn: number, brake: boolean) => void
  /** While music plays, the rickshaw dances to it. */
  dance: (on: boolean) => void
  setMode: (mode: Mode) => void
  /** Changes the weather everywhere along the road. */
  setWeather: (weather: Weather) => void
  /** Goes up to the shop at this stop, or back to the road. */
  visit: (stop: StopId | null) => void
  /** How far the visit is: 0 for the first view of the shop, 1 for the second, and anything between. */
  look: (step: number) => void
  /** The pointer is here on the screen, or gone. Says whether there is something to press. */
  point: (x: number, y: number) => boolean
  press: (x: number, y: number) => void
  /** Goes round the building being looked at, and nearer to it. Gives back how near it is: 1 is the whole building. */
  orbit: (round: number, up: number, zoom: number) => number
  /** Turns the view of the road by these angles and brings it nearer (below 1), or with null puts it back. */
  aim: (by: [number, number, number] | null) => void
  /** Back to the road. */
  lookAway: () => void
  /** Keeps this element over the shop that can be visited. */
  pinTo: (element: HTMLElement | null) => void
  /** Where to drive, as a direction on the screen: right and down are positive, at most 1 long. */
  steer: (x: number, y: number) => void
  /** The scroll position that matches where the rickshaw is now. */
  scrollHere: () => number
  /** Rides along the road to this stop at an easy speed, and the page scrolls with it. The shops it passes do not count. With null it stops where it is. `onEnd` is called on arrival, or when something else took over. */
  rideTo: (stop: StopId | null, onEnd?: () => void) => void
}

interface WorldOptions {
  scene: THREE.Scene
  lens: THREE.PerspectiveCamera
  canvas: HTMLCanvasElement
  light: boolean
  reducedMotion: boolean
  urduFont: string
  /** For visitors from the US: a car, and every sign in English. */
  us: boolean
  designs: Design[]
  /** The name of the place it passes. */
  onPlace: (name: string, stop: StopId) => void
  /** The shop was pressed. */
  onVisit: (stop: StopId) => void
  /** The shop that can be visited from here. */
  onNear: (stop: StopId | null) => void
  /** A design on the board was pressed. */
  onDesign: (photo: number) => void
  /** A building was pressed, and the camera goes up to it. */
  onLook: () => void
  /** The rickshaw was tapped, and is being looked into. */
  onRide: () => void
  /** How much of what is needed at first has arrived, from 0 to 1. */
  onLoad: (done: number) => void
  /** The city is up, after it was opened. */
  onShown: () => void
}

const NAMES: Record<StopId, string> = {
  top: "Karachi",
  city: "Saddar, Karachi",
  seaview: "Clifton, Karachi",
  bazaar: "My work",
  dhaba: "Skills",
  store: "Experience",
  valley: "Testimonials",
  mountains: "Services",
  contact: "Contact",
}

const { clamp, damp, lerp } = THREE.MathUtils
const FOV = 28
const PITCH = (37 * Math.PI) / 180
/** Where the camera stands at each step of a visit: how far round from the front, how high up (both in degrees), and how far off. */
const VIEWS = [
  [32, 15, 1],
  [-38, 18, 0.9],
  [56, 22, 0.95],
  [-24, 11, 0.8],
  [68, 15, 1],
  [-62, 25, 1],
  [26, 34, 0.95],
]
const DRIVE_PITCH = (45 * Math.PI) / 180
const TOP_SPEED = 12
const BACK_SPEED = 5
const ROAD = 1.55
const GRAVITY = 22
const SEA = -1.15
/** Length of each straight, and how far it goes sideways and down. */
const SEG = 48
const SIDE = SEG / Math.SQRT2
const SWING = SIDE / 2
const FIRST = -SIDE
const LAST = STOPS.length * SIDE

/** The middle of the road on a straight, before the corners are rounded. */
const corner = (i: number) => new THREE.Vector2(((i % 2) + 2) % 2 ? SWING : -SWING, i * SIDE)

/** Teen Talwar stands in the middle of a roundabout, at the bend after the skills. */
const ROUND = { bend: 5, r: 5.6, at: corner(5).add(new THREE.Vector2(-1.5, 0)) }

/** The road as evenly spaced points, with soft corners. */
function layRoad() {
  const rough: THREE.Vector2[] = []
  const DOTS = 80
  for (let i = -1; i < STOPS.length; i += 1) for (let k = 0; k < DOTS; k += 1) rough.push(corner(i).lerp(corner(i + 1), k / DOTS))
  const reach = 9
  const soft = rough.map((_, i) => {
    const sum = new THREE.Vector2()
    for (let k = -reach; k <= reach; k += 1) sum.add(rough[clamp(i + k, 0, rough.length - 1)])
    return sum.multiplyScalar(1 / (reach * 2 + 1))
  })
  // Once round the swords on the way: in at one side, and clockwise to the other, as traffic goes here.
  const bend = (ROUND.bend + 1) * DOTS
  let [enter, exit] = [bend, bend]
  while (soft[enter].distanceTo(ROUND.at) < ROUND.r) enter -= 1
  while (soft[exit].distanceTo(ROUND.at) < ROUND.r) exit += 1
  const angle = (p: THREE.Vector2) => Math.atan2(p.y - ROUND.at.y, p.x - ROUND.at.x)
  const [from, to] = [angle(soft[enter]), angle(soft[exit])]
  const turns = Math.round(((to - from) * ROUND.r) / (SEG / DOTS))
  const arc = Array.from({ length: turns - 1 }, (_, i) => {
    const a = lerp(from, to, (i + 1) / turns)
    return new THREE.Vector2(Math.cos(a), Math.sin(a)).multiplyScalar(ROUND.r).add(ROUND.at)
  })
  const points = [...soft.slice(0, enter + 1), ...arc, ...soft.slice(exit)]
  const longer = enter + arc.length + 1 - exit
  // Soft where it joins.
  for (let pass = 0; pass < 3; pass += 1)
    for (const joint of [enter, exit + longer])
      for (let i = joint - 4; i <= joint + 4; i += 1) points[i] = points[i].clone().multiplyScalar(2).add(points[i - 1]).add(points[i + 1]).multiplyScalar(0.25)
  /** Where a point of the plain zigzag has gone. */
  const moved = (i: number) => (i <= enter ? i : Math.max(enter, i + longer))
  const far = [0]
  for (let i = 1; i < points.length; i += 1) far.push(far[i - 1] + points[i].distanceTo(points[i - 1]))
  const at = (s: number, out = new THREE.Vector2()) => {
    let low = 0
    let high = far.length - 1
    while (high - low > 1) {
      const mid = (low + high) >> 1
      if (far[mid] <= s) low = mid
      else high = mid
    }
    return out.copy(points[low]).lerp(points[high], clamp((s - far[low]) / (far[high] - far[low]), 0, 1))
  }
  return { points, at, length: far[far.length - 1], stopAt: (stop: number, along: number) => far[clamp(moved(Math.round((stop + 1.5 + along) * DOTS)), 0, far.length - 1)] }
}

interface Loose {
  mesh: THREE.Object3D
  half: THREE.Vector3
  home: THREE.Vector3
  turn: THREE.Quaternion
  speed: THREE.Vector3
  spin: THREE.Vector3
  state: "standing" | "moving" | "lying" | "returning"
  rest: number
  /** Seconds until it falls because its neighbour did. */
  fuse: number
  row: number
}

/** A round piece of ground. */
interface Spot {
  x: number
  z: number
  r: number
}

interface Landmark {
  r: number
  /** In the way of what is being looked at. */
  hidden?: boolean
  object: THREE.Object3D
  floats: boolean
  base: number
  hop: number
  hopSpeed: number
  tap?: () => void
}

export function createWorld({ scene, lens, canvas, light, reducedMotion, urduFont: font, us, designs, onVisit, onPlace, onNear, onDesign, onLook, onRide, onLoad, onShown }: WorldOptions) {
  const kit = createKit(light)
  const urduFont = us ? null : font
  const { keep, paint, picture, ball } = kit
  const root = new THREE.Group()
  scene.add(root)
  const path = layRoad()
  const spot = new THREE.Vector2()
  const tint = new THREE.Color()
  const dummy = new THREE.Object3D()

  let seed = 11
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }

  // --- Light ------------------------------------------------------------------------------
  const sun = new THREE.DirectionalLight("#ffffff", 3.5)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(light ? 1024 : 2048)
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.05
  sun.shadow.radius = 2.5
  const REACH = light ? 31 : 36
  Object.assign(sun.shadow.camera, { left: -REACH, right: REACH, top: REACH, bottom: -REACH, near: 1, far: 130 })
  const sky = new THREE.HemisphereLight("#ffffff", "#ff9a8a", 1.5)
  scene.add(sun, sun.target, sky)
  scene.background = new THREE.Color()
  scene.fog = new THREE.Fog("#ffffff", 40, 100)
  const { weather } = kit
  const fall = keep(createFall(weather, { light, reducedMotion, room: [54, 26, 54], size: 1 }))
  root.add(fall.group)
  const aloft = new THREE.Vector3()

  const colors = STOPS.map((id) => {
    const { ground, grass, sun: day, shade, lamps } = MOODS[id]
    return { ground: new THREE.Color(ground), grass: new THREE.Color(grass), sun: new THREE.Color(day), shade: new THREE.Color(shade), lamps }
  })
  type Shade = "ground" | "grass" | "sun" | "shade"
  /** A colour of the land at any depth, blended between stops. */
  const moodAt = (z: number, kind: Shade, out: THREE.Color) => {
    const t = clamp(z / SIDE - 0.5, 0, STOPS.length - 1)
    const i = Math.min(Math.floor(t), STOPS.length - 2)
    const mix = clamp((t - i - 0.28) / 0.44, 0, 1)
    return out.copy(colors[i][kind]).lerp(colors[i + 1][kind], mix * mix * (3 - 2 * mix))
  }

  // --- Land: an island with the sea all round -------------------------------
  /** Sea View: the coast comes up to the bend in the road, with sand down to the water. */
  const BEACH = stopOf("seaview") * SIDE
  const beachAt = (z: number) => Math.exp(-(((z - BEACH) / 17) ** 2))
  const westAt = (z: number) => -SWING - 9 + 0.6 * beachAt(z) - Math.sin(z * 0.16) * 1.6 - Math.sin(z * 0.43 + 1) * 0.7 + Math.cos((z / SIDE) * Math.PI) * 1.5
  const eastAt = (z: number) => SWING + 9 + Math.sin(z * 0.19 + 2) * 1.6 + Math.sin(z * 0.47) * 0.7 + Math.cos((z / SIDE) * Math.PI) * 1.5

  const points: number[] = []
  const shades: number[] = []
  const pushColor = (color: THREE.Color, times = 1, dark = 1) => {
    for (let i = 0; i < times; i += 1) shades.push(color.r * dark, color.g * dark, color.b * dark)
  }
  /** The ground has its own paint, since only there the weather is drawn in detail. */
  const landPaint = keep(new THREE.MeshLambertMaterial({ vertexColors: true }))
  landPaint.defines = { ...landPaint.defines, GROUND: 1 }
  const finish = (material: THREE.Material, smooth = false) => {
    const geometry = keep(new THREE.BufferGeometry())
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(points.splice(0), 3))
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(shades.splice(0), 3))
    if (smooth) geometry.setAttribute("normal", new THREE.Float32BufferAttribute(Array.from({ length: geometry.attributes.position.count * 3 }, (_, i) => (i % 3 === 1 ? 1 : 0)), 3))
    else geometry.computeVertexNormals()
    const mesh = new THREE.Mesh(geometry, material)
    mesh.receiveShadow = true
    mesh.frustumCulled = false
    root.add(mesh)
    return mesh
  }
  type P3 = [number, number, number]
  const quad = (a: P3, b: P3, c: P3, d: P3) => points.push(...a, ...b, ...c, ...c, ...b, ...d)

  const COLUMNS = light ? 14 : 22
  const START = FIRST - 14
  const END = LAST + 16
  const patches = (x: number, z: number) => 0.955 + 0.045 * Math.sin(x * 0.7 + Math.sin(z * 0.5) * 2) * Math.sin(z * 0.6 + 1)
  const rows = light ? 190 : 300
  for (let j = 0; j < rows; j += 1)
      for (let k = 0; k < COLUMNS; k += 1) {
        const at = (u: number, v: number): P3 => {
          const z = lerp(START, END, v)
          return [lerp(westAt(z), eastAt(z), u), 0, z]
        }
        const [u0, u1, v0, v1] = [k / COLUMNS, (k + 1) / COLUMNS, j / rows, (j + 1) / rows]
        const corners = [at(u0, v0), at(u0, v1), at(u1, v0), at(u1, v1)]
        quad(corners[0], corners[1], corners[2], corners[3])
        for (const i of [0, 1, 2, 2, 1, 3]) {
          const [px, , pz] = corners[i]
          pushColor(moodAt(pz, "ground", tint), 1, patches(px, pz))
        }
      }
  finish(landPaint, true)

  // Banks down to the water, and a pale line where they meet.
  const bank = (outline: [number, number][], out: 1 | -1) => {
    for (let i = 0; i < outline.length - 1; i += 1) {
      let [a, b] = [outline[i], outline[i + 1]]
      if (out < 0) [a, b] = [b, a]
      quad([a[0], 0, a[1]], [a[0], SEA - 0.3, a[1]], [b[0], 0, b[1]], [b[0], SEA - 0.3, b[1]])
      pushColor(moodAt(a[1], "ground", tint), 6, 0.62)
    }
  }
  const line = (n: number, make: (t: number) => [number, number]) => Array.from({ length: n + 1 }, (_, i) => make(i / n))
  const west = line(240, (t): [number, number] => [westAt(lerp(START, END, t)), lerp(START, END, t)])
  const east = line(240, (t): [number, number] => [eastAt(lerp(START, END, t)), lerp(START, END, t)])
  const front = line(40, (t): [number, number] => [lerp(westAt(END), eastAt(END), t), END])
  bank(west, 1)
  bank(east, -1)
  bank(front, 1)
  const groundPaint = keep(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }))
  groundPaint.defines = { ...groundPaint.defines, GROUND: 1 }
  finish(groundPaint)
  // The beach.
  /** Height of the sand, this far inland from the old edge of the land. */
  const sandAt = (inland: number) => (inland > -0.3 ? 0.035 : lerp(0.035, SEA - 0.35, (-0.3 - inland) / 4.1))
  const SHORE = [8, 5.6, -0.3, -0.8, -2, -3.2, -4.4]
  const wide = (z: number) => clamp(beachAt(z) * 1.5 - 0.12, 0, 1)
  for (let z = BEACH - 25; z < BEACH + 25; z += 1)
    for (let k = 0; k < SHORE.length - 1; k += 1) {
      const at = (j: number, zz: number): P3 => [westAt(zz) + SHORE[j] * wide(zz), sandAt(SHORE[j]), zz]
      quad(at(k + 1, z), at(k + 1, z + 1), at(k, z), at(k, z + 1))
      for (const [j, zz] of [[k + 1, z], [k + 1, z + 1], [k, z], [k, z], [k + 1, z + 1], [k, z + 1]]) {
        tint.set(SHORE[j] < -2.6 ? "#e5b67c" : "#ffe3ae")
        if (j === 0) moodAt(zz, "ground", tint)
        pushColor(tint)
      }
    }
  finish(landPaint, true)
  const glsl = (value: number) => value.toFixed(5)
  // The same outline as westAt and eastAt, for the water.
  const sea = createSea(
    kit,
    light,
    SEA,
    `float beach = exp(-pow((p.y - ${glsl(BEACH)}) / 17.0, 2.0));
     float swing = cos(p.y / ${glsl(SIDE)} * 3.14159265) * 1.5;
     float west = ${glsl(-SWING - 9)} + 0.6 * beach - sin(p.y * 0.16) * 1.6 - sin(p.y * 0.43 + 1.0) * 0.7 + swing - 3.3 * clamp(beach * 1.5 - 0.12, 0.0, 1.0);
     float east = ${glsl(SWING + 9)} + sin(p.y * 0.19 + 2.0) * 1.6 + sin(p.y * 0.47) * 0.7 + swing;
     return max(max(west - p.x, p.x - east), p.y - ${glsl(END)});`
  )
  root.add(sea.mesh)

  // --- The road, paved --------------------------------------------
  /** The surface of the "Realistic Road" model, laid along this road. */
  const asphalt = keep(new THREE.TextureLoader(kit.loads).load("/trip/road.webp"))
  asphalt.colorSpace = THREE.SRGBColorSpace
  asphalt.wrapT = THREE.RepeatWrapping
  asphalt.anisotropy = light ? 4 : 12
  const uvs: number[] = []
  const STEP = 0.5
  const heading = (s: number) => {
    const a = path.at(s - 0.3).clone()
    const b = path.at(s + 0.3).clone()
    return b.sub(a).normalize()
  }
  const edgeAt = (s: number, off: number, y: number): P3 => {
    const d = heading(s)
    const p = path.at(s)
    return [p.x + d.y * off, y, p.y - d.x * off]
  }
  const pale = new THREE.Color("#ffffff")
  for (let s = 1; s < path.length - 1; s += STEP) {
    const at = path.at(s)
    const strip = (from: number, to: number, y: number, color: THREE.Color, dark: number) => {
      quad(edgeAt(s, from, y), edgeAt(s + STEP, from, y), edgeAt(s, to, y), edgeAt(s + STEP, to, y))
      for (const [a, b] of [[s, from], [s + STEP, from], [s, to], [s, to], [s + STEP, from], [s + STEP, to]]) uvs.push((b / ROAD + 1) / 2, a / 7)
      pushColor(color, 6, dark)
    }
      moodAt(at.y, "ground", tint).lerp(pale, 0.75)
      strip(-ROAD - 0.22, ROAD + 0.22, 0.025, tint, 0.9)
      strip(-ROAD, ROAD, 0.05, tint, 1.35)
  }
  // The rest of the ring, which the rickshaw does not use.
  for (let i = 0; i < 14; i += 1) {
    const [a, b] = [i, i + 1].map((k) => lerp(0.68, 1.32, k / 14) * Math.PI)
    const at = (angle: number, off: number): P3 => [ROUND.at.x + Math.cos(angle) * (ROUND.r + off), 0.046, ROUND.at.y + Math.sin(angle) * (ROUND.r + off)]
    quad(at(a, ROAD), at(a, -ROAD), at(b, ROAD), at(b, -ROAD))
    for (const [angle, off] of [[a, ROAD], [a, -ROAD], [b, ROAD], [b, ROAD], [a, -ROAD], [b, -ROAD]]) uvs.push((off / ROAD + 1) / 2, (angle * ROUND.r) / 7)
    moodAt(ROUND.at.y, "ground", tint).lerp(pale, 0.75)
    pushColor(tint, 6, 1.35)
  }
  const pavingPaint = keep(new THREE.MeshLambertMaterial({ vertexColors: true, map: asphalt, side: THREE.DoubleSide }))
  pavingPaint.defines = { ...pavingPaint.defines, GROUND: 1, PAVED: 1 }
  const paving = finish(pavingPaint, true)
  paving.geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2))

  const nearRoad = (x: number, z: number, r: number) => path.points.some((p) => Math.abs(p.y - z) < r && Math.hypot(p.x - x, p.y - z) < r)
  /** Would something this tall here stand in front of the road? */
  const hides = (x: number, z: number, r: number, height: number) => path.points.some((p) => Math.abs(p.x - x) < r + 0.6 && p.y < z && p.y > z - r - height * 1.3)
  const onLand = (x: number, z: number, r: number) => x > westAt(z) + r && x < eastAt(z) - r && z > START + r && z < END - r

  // --- Placing things beside the road ---------------------------------------------------------------
  const marks = createLandmarks(kit, urduFont)
  const landmarks: Landmark[] = []
  const taken: { x: number; z: number; r: number }[] = []
  /** What the rickshaw cannot drive through. */
  const solids: { x: number; z: number; r: number; mark?: Landmark }[] = []
  const named: { name: string; x: number; z: number; r: number }[] = []
  const place = (stop: number, along: number, off: number) => {
    const from = corner(stop)
    const dir = corner(stop + 1).sub(from).multiplyScalar(1 / SEG)
    const d = (0.5 + along) * SEG
    const right = dir.x > 0
    // Away from the viewer is always the positive side.
    const [nx, nz] = right ? [dir.y, -dir.x] : [-dir.y, dir.x]
    return { x: from.x + dir.x * d + nx * off, z: from.y + dir.y * d + nz * off, turn: Math.atan2(-nx * Math.sign(off || 1), -nz * Math.sign(off || 1)) }
  }
  const put = (object: THREE.Object3D, x: number, z: number, turn: number, r: number, scale = 1, y = 0, floats = false) => {
    const mark: Landmark = { object, r: r * scale, floats, base: y, hop: 0, hopSpeed: 0 }
    object.userData.mark = landmarks.length
    object.position.set(x, y, z)
    object.rotation.y = turn
    object.scale.setScalar(scale)
    landmarks.push(mark)
    if (r) {
      taken.push({ x, z, r })
      solids.push({ x, z, r: r * 0.9, mark })
    }
    root.add(object)
    return mark
  }
  const beside = (object: THREE.Object3D, stop: StopId, along: number, off: number, r: number, scale = 1, spin = 0, y = 0, floats = false) => {
    const at = place(STOPS.indexOf(stop), along, off)
    return put(object, at.x, at.z, at.turn + spin, r, scale, y, floats)
  }

  /** Where the rickshaw waits, with the name standing large behind it, like a sign. On a phone the words are there, so it stands in front. */
  const HOME = path.stopAt(0, -0.12)
  const namePlace = (row: number) => light ? path.at(HOME + 5.6 + row * 3.5).clone().add(new THREE.Vector2(-2.4 - row * 1.5, 0)) : path.at(HOME).clone().add(new THREE.Vector2(1.6, -9.9 + row * 4.9))
  for (const row of [0, 1]) for (const x of [-4.4, 0, 4.4]) taken.push({ x: namePlace(row).x + x, z: namePlace(row).y, r: 1.5 })
  // Keep the view of it, and its sunlight, clear.
  for (const [x, z, r] of [[-4, 4, 3.4], [0, 4, 3.4], [4, 4, 3.4], [6, 8, 3], [0, 10, 3]]) taken.push({ x: namePlace(0).x + x, z: namePlace(0).y + z, r })
  const karachi = createKarachi(kit, urduFont)
  const landmark = (name: string, object: THREE.Object3D, stop: StopId, along: number, off: number, r: number, scale: number, spin = 0) => {
    beside(object, stop, along, off, r, scale, spin)
    named.push({ name, x: object.position.x, z: object.position.z, r: r + 7 })
  }
  // The Mazar, in a garden of its own well away from the road.
  const GARDEN = { x: -13.6, z: 31, wide: 11, long: 13.5 }
  {
    const { x, z, wide, long } = GARDEN
    taken.push({ x, z: z - 3, r: 10.5 }, { x, z: z + 8, r: 8.5 })
    solids.push({ x, z: z - 4.2, r: 6 })
    named.push({ name: "Mazar-e-Quaid", x: x + 10, z: z - 6, r: 13 })
    // Green in the middle, and the colour of the land at the edge.
    const green = new THREE.Color("#a9b36e")
    const rim = new THREE.Color()
    const ringAt = (k: number, i: number): P3 => [x + Math.cos((i / 48) * Math.PI * 2) * wide * k, 0.02, z + Math.sin((i / 48) * Math.PI * 2) * long * k]
    const STEPS = [0, 0.72, 0.9, 1]
    for (let k = 0; k < 3; k += 1)
      for (let i = 0; i < 48; i += 1) {
        const corners = [ringAt(STEPS[k], i + 1), ringAt(STEPS[k + 1], i + 1), ringAt(STEPS[k], i), ringAt(STEPS[k + 1], i)]
        quad(corners[0], corners[1], corners[2], corners[3])
        for (const j of [0, 1, 2, 2, 1, 3]) {
          const [px, , pz] = corners[j]
          const out = STEPS[j % 2 ? k + 1 : k]
          pushColor(rim.copy(green).lerp(moodAt(pz, "ground", tint), THREE.MathUtils.smoothstep(out, 0.7, 1)), 1, patches(px, pz))
        }
      }
    finish(landPaint, true)
  }
  landmark("Habib Bank Plaza", karachi.plaza(), "city", 0.06, 6.8, 2.2, 0.62)
  {
    // The island: a kerb, grass, and flowers round the swords.
    const { at, r: round } = ROUND
    const island = round - ROAD - 0.1
    const disc = (r: number, y: number, h: number, color: string): Part => [kit.tube, color, [at.x, y, at.y], [r, h, r]]
    const mound = kit.mesh(kit.join([disc(island, 0.1, 0.2, "#e9e2d4"), disc(island - 0.25, 0.14, 0.2, "#93a35c")], false))
    root.add(mound)
    taken.push({ x: at.x, z: at.y, r: round + ROAD })
    solids.push({ x: at.x, z: at.y, r: island - 0.5 })
    named.push({ name: "Teen Talwar", x: at.x, z: at.y, r: 13 })
  }
  {
    const shore = (object: THREE.Object3D, dz: number, inland: number, turn: number, r: number, scale = 1) => {
      const z = BEACH + dz
      put(object, westAt(z) + inland, z, turn, r, scale, sandAt(inland))
    }
    for (let dz = -18; dz <= 18; dz += 3) for (const inland of [1.4, 5]) taken.push({ x: westAt(BEACH + dz) + inland, z: BEACH + dz, r: 2.6 })
    shore(karachi.umbrella("#b25a45"), -10.8, 0.4, 0.9, 0.8)
    shore(karachi.umbrella("#d3a15f"), -16.4, 0.6, 1.1, 0.8)
    shore(karachi.umbrella("#4d6a78"), 13.6, 0.6, 0.7, 0.8)
    shore(karachi.cart(), 8.6, 4.4, 0.2, 1)
    named.push({ name: "Sea View", x: westAt(BEACH) + 2, z: BEACH, r: 12 })
  }
  // --- One shop at every stop --------------------------------------------------------------------
  /** The board at Sea View, in open sand away from the old wall. Beside it one can go to the beach itself. */
  const seaBoard = new THREE.Group().add(karachi.seaSign())
  const seaMark = (() => {
    const z = BEACH + 0.6
    for (const [dx, dz, r] of [[0, 4.5, 3], [-3, 3, 2], [3, 3, 2]]) taken.push({ x: westAt(z) + 2.5 + dx, z: z + dz, r })
    return put(seaBoard, westAt(z) + 2.5, z, 0.72, 2, 1.12, sandAt(2.5))
  })()
  interface Site {
    id: StopId
    shop: Shop
    mark: Landmark
    /** The way it faces. */
    turn: number
  }
  const fetchModel = createModels(kit, light, us)
  const sites: Site[] = Object.entries(createShops(kit, urduFont, designs, fetchModel, light)).map(([key, shop]) => {
    const id = key as StopId
    const stop = stopOf(id)
    const mark = beside(shop.group, id, 0, 8.3, 5.4)
    mark.tap = () => onVisit(id)
    shop.group.updateMatrixWorld(true)
    for (const [x, z] of shop.posts) {
      const at = shop.group.localToWorld(new THREE.Vector3(x, 0, z))
      solids.push({ x: at.x, z: at.z, r: 1.4 })
    }
    for (const [px, pz] of shop.posts.slice(1)) {
      const at = shop.group.localToWorld(new THREE.Vector3(px, 0, pz))
      taken.push({ x: at.x, z: at.z, r: 2.4 })
    }
    if (shop.board) {
      const at = shop.group.localToWorld(shop.board.group.position.clone())
      taken.push({ x: at.x, z: at.z, r: 5 })
    }
    // Nothing tall between the shop and the viewer, and open ground on both sides.
    for (const [along, off, r] of [[0, -6, 4], [-0.12, -8, 3], [0.12, -8, 3], [-0.17, 8, 3.4], [0.17, 8, 3.4], [-0.13, 4.2, 2.4], [0.13, 4.2, 2.4]]) {
      const clear = place(stop, along, off)
      taken.push({ x: clear.x, z: clear.z, r })
    }
    return { id, shop, mark, turn: shop.group.rotation.y }
  })
  beside(marks.charpai("#4d6a78"), "dhaba", -0.2, 4.4, 1.3, 1.15, 0.5)
  beside(marks.charpai("#a5604c"), "dhaba", -0.28, 5.2, 1.3, 1.15, -0.4)
  // Everything else from the downloads, each where it belongs. It comes in on the way there.
  const props = createProps(fetchModel)
  /** Beside the road, facing it, or with a turn of its own. */
  const prop = (file: string, stop: StopId, along: number, off: number, r: number, scale = 1, spin = 0, y = 0) => {
    const { object } = beside(new THREE.Group(), stop, along, off, r, scale, spin, y)
    props.add(file, object)
    return object
  }
  /** A sign on a wall: where it hangs, seen from the front of the building. */
  const hang = (wall: THREE.Object3D, signs: [string, number, number, number, number?][]) => {
    for (const [file, x, y, z, scale = 1] of signs) {
      const sign = new THREE.Group()
      sign.position.set(x, y, z)
      sign.scale.setScalar(scale)
      wall.add(sign)
      props.add(file, sign, wall.position.z)
    }
  }
  const propAt = (file: string, x: number, z: number, turn: number, r: number, scale = 1, y = 0, floats = false) => props.add(file, put(new THREE.Group(), x, z, turn, r, scale, y, floats).object)

  propAt("mazar", GARDEN.x, GARDEN.z, 0, 0)
  propAt("talwar", ROUND.at.x, ROUND.at.y, 0.3, 0, 1.02, 0.2)
  named.push({ name: "Merewether Tower", ...place(stopOf("contact"), -0.34, 9.4), r: 15 })
  // An election board, at the bend after it.
  propAt("billboard", 20.6, 31, -0.35, 1.2)

  const sheep = ([[-0.3, 4], [-0.2, 6.6], [-0.15, 3.6], [0.16, 6.2], [0.19, 3.7], [0.3, 6.6], [-0.13, -4], [0.07, -4.2], [0.17, -6.2]] as const).map(([along, off], i) => {
    const mark = beside(new THREE.Group(), "valley", along, off, 1.1, 0.72, i * 2.4)
    props.add("ram", mark.object)
    return mark
  })
  // The one horse, on the beach.
  propAt("horse", westAt(BEACH - 4.6) + 0.2, BEACH - 4.6, 0.7, 1, 0.9, sandAt(0.2))
  // Smaller ones at the side of the road, never on it.
  for (const [file, stop, along, off, spin] of [
    ["dog", "top", 0.14, 2.7, 0.4], ["dog", "store", -0.24, 2.8, 0.6], ["dog", "contact", -0.07, 2.9, 0.2],
    ["chicken", "city", -0.43, 3, 0.5], ["chicken", "dhaba", -0.17, 2.8, 1.4], ["chicken", "dhaba", -0.15, 3.5, -0.9], ["chicken", "dhaba", 0.2, -3, 2.2], ["chicken", "store", 0.17, 2.9, -1.2],
    ["chicken", "store", 0.19, 3.6, 0.8], ["chicken", "store", 0.15, -3, 2.6], ["chicken", "valley", 0.25, 3.2, 1],
  ] as [string, StopId, number, number, number][])
    prop(file, stop, along, off, 0.5, file === "dog" ? 1 : 0.9, spin)
  // Parakeets on the signs, and one on the crates.
  for (const { id, shop } of sites) {
    if (!["bazaar", "dhaba", "valley", "contact"].includes(id)) continue
    const [x, z] = shop.posts[0]
    const at = shop.group.localToWorld(new THREE.Vector3(x + 0.7, 0, z + 0.06))
    propAt("parakeet", at.x, at.z, shop.group.rotation.y + 0.9, 0, 0.85, 2.6)
  }
  /** Birds over the sea, the town and the valley, and bees round the blossom. */
  const flights = ([
    ["robin", "seaview", -0.5, -7, 5.6, 6, 0.42, 1.3], ["robin", "seaview", -0.5, -8, 6.6, 7.4, 0.36, 1.2], ["robin", "seaview", -0.44, -6, 5, 5, 0.5, 1.15], ["robin", "seaview", -0.4, -9, 7.2, 8, 0.33, 1.25],
    ["robin", "top", 0.1, 4, 7.4, 8, 0.34, 1.2], ["robin", "city", 0.3, 2, 8, 9, 0.3, 1.2], ["robin", "dhaba", 0, 2, 7.6, 9, 0.32, 1.2], ["robin", "valley", -0.1, 3, 7, 8, 0.36, 1.25], ["robin", "valley", 0, 2, 8, 9.5, 0.3, 1.2], ["robin", "contact", 0, 3, 8.4, 8, 0.34, 1.2],
    // A flock over every stop, in the morning only.
    ...STOPS.flatMap((stop, k) => [0, 1, 2, 3].map((i) => ["robin", stop, -0.16 + i * 0.1, 1 - i * 1.3, 5.2 + i * 0.55, 5.5 + i * 0.5, (k % 2 ? -1 : 1) * 0.4, 1.15, true])),
    ["bee", "valley", 0.17, 6.6, 2.4, 1.1, 1.3, 0.7], ["bee", "valley", 0.2, 7, 2.9, 0.8, -1.7, 0.6],
  ] as [string, StopId, number, number, number, number, number, number, boolean?][]).map(([file, stop, along, off, high, round, speed, scale, early], i) => {
    const bird = new THREE.Group()
    const { x, z } = place(stopOf(stop), along, off)
    bird.scale.setScalar(scale * (file === "robin" ? 0.5 : 0.7))
    root.add(bird)
    props.add(file, bird, z)
    return { bird, x, z, high, round, speed, late: early ? i * 0.35 : i * 2.1, early }
  })

  // Saddar: small shops, a tall house, an old wall, a street lamp with a sign.
  prop("dustbin", "city", -0.275, 4.6, 0.7)
  hang(prop("facade", "city", 0.34, 8.6, 5), [["u_dawa", -4.6, 1.1, 0.85], ["u_thook", -1.9, 1.4, 0.85], ["u_ishtihar", 1.2, 1.5, 0.85], ["u_kachra", 4.3, 1.3, 0.85]])
  prop("sheets", "city", -0.46, 5.2, 1.6, 1, 0.3)
  prop("roadsign", "city", 0.24, 2.9, 0.5)
  prop("dumpster", "city", 0.035, 7.6, 1.4, 0.7, -0.4)
  prop("rubbish", "city", 0.215, 7.4, 1.1, 0.8)
  prop("busstop", "city", -0.06, -4.4, 2.8)
  prop("hydrant", "city", 0.06, 2.8, 0.4)
  // Sea View: a kiosk with barrels, a ship off the beach.
  hang(prop("kiosk", "seaview", -0.3, 5, 2.6), [["u_gari", 0, 0.35, 1.45, 0.8]])
  // The fair: swings here, the big wheel further on.
  prop("carousel", "seaview", 0.24, 10.6, 2.3)
  prop("crates", "seaview", -0.385, 5.4, 1.4, 0.9)
  prop("hotdog", "seaview", 0.13, 4.8, 1.8)
  prop("bench", "seaview", -0.15, 3.1, 1.1)
  prop("bags", "seaview", -0.11, 3.2, 0.5, 0.75)
  prop("barrel", "seaview", -0.23, 4.6, 0.6)
  prop("barrel", "seaview", -0.215, 5.8, 0.6, 1, 1)
  // At the back of the sand, which is left open.
  for (const [file, dz, inland, turn, scale] of [["tent3", 18.5, 4.4, 1.3, 0.72], ["bench", 12.2, 4.4, 1.5, 1], ["hotdog", -18.5, 5, 1.2, 0.9]] as const)
    propAt(file, westAt(BEACH + dz) + inland, BEACH + dz, turn, 0, scale, sandAt(inland))
  propAt("ship", westAt(BEACH - 5) - 11, BEACH - 5, 1.15, 0, 0.95, SEA - 1.7, true)
  // A house on stilts, where the road comes near the water again.
  {
    const bend = stopOf("dhaba") * SIDE
    if (!light) propAt("wreck", westAt(stopOf("valley") * SIDE - 4) - 8, stopOf("valley") * SIDE - 4, 0.7, 0, 1, SEA - 0.5, true)
    propAt("stilts", westAt(bend + 2) - 7.5, bend + 2, 0, 0, 1, SEA - 1.4)
  }
  // The bazaar: the town hall, and a stall with fruit.
  prop("stall", "bazaar", -0.3, 5.2, 2)
  // The dry land: a drum where people sit, and a cart.
  prop("djembe", "dhaba", -0.24, 3.7, 0.5)
  prop("cart1", "store", 0.22, 5, 1.3, 1, 0.8)
  prop("tent3", "dhaba", -0.04, -9, 3, 1, Math.PI)
  prop("shelter", "dhaba", 0.12, -4.2, 2.2, 1, Math.PI)
  prop("sheets", "dhaba", -0.42, 5.4, 1.6, 0.9, 1)
  prop("mill", "store", 0.02, -8.6, 2.6, 1, 0.5)
  // Road works, off the road, on the way into the valley.
  {
    const { x, z } = place(stopOf("valley"), -0.36, -5.4)
    // Nothing in front of it.
    for (const [dx, dz] of [[0, 5], [-4, 8], [3, 9]]) taken.push({ x: x + dx, z: z + dz, r: 4 })
    propAt("roadscan", x, z, 0.5, 2.4, 1, -0.06)
    propAt("barrierold", x - 0.6, z - 2.9, 0.5, 1)
    propAt("barrier", x + 2.9, z - 0.2, -1.1, 1)
    propAt("cone", x - 2.7, z + 1, 0, 0.5)
    propAt("cone", x - 1, z + 2.7, 1, 0.5)
    propAt("cone", x + 1.4, z + 2.2, 2, 0.5)
    prop("stop", "valley", -0.42, -(ROAD + 0.75), 0.4, 1.1, Math.PI + 0.5)
  }
  // The valley: a tent, a house behind its gate, blossom and a small shrine by the tea house.
  prop("gatepost", "valley", 0.31, 4, 0.5, 0.42)
  prop("gatepost", "valley", 0.41, 4, 0.5, 0.42)
  {
    const { x, z } = place(stopOf("valley"), 0.03, -12)
    propAt("tent", x, z, -0.7, 4.2)
  }
  prop("sakura", "valley", 0.19, 9.5, 1.6, 1.1)
  if (!light) prop("shrine", "valley", -0.19, 8.2, 1.5)
  prop("root", "valley", 0.12, -5.6, 1.1)
  prop("cart2", "valley", 0.265, 5.6, 1.5, 1, 1.2)
  if (!light) prop("cow", "valley", 0.24, -6.5, 2)
  prop("well", "mountains", -0.22, 4.4, 1.1)
  prop("well2", "mountains", 0.44, 4.4, 1.1)
  // At the end: coffee, and a box for letters.
  prop("coffeecart", "contact", 0.21, 5.2, 2)
  prop("bench", "contact", -0.17, 3.3, 1.1)
  prop("postbox", "contact", 0.14, 3.4, 0.6)

  // Fish well away from the beach, going round slowly with only their backs out of the water.
  const shoal = ([[13.5, 2.5, 1.5, 0], [15.5, 4, 1.8, 2.4], [12.5, 3.6, 1.1, 4.2], [17, 1.5, 1.6, 1.3], [11, 1.2, 1.1, 5.4]] as const).map(([out, dz, round, late]) => {
    const fish = new THREE.Group()
    const body = new THREE.Group()
    body.rotation.set(Math.PI / 2, Math.PI, 0, "ZYX")
    fish.add(body)
    fish.scale.setScalar(0.62)
    root.add(fish)
    fish.position.z = BEACH
    props.add("fish", body, BEACH)
    return { fish, x: westAt(BEACH + dz) - out, z: BEACH + dz, round, late }
  })
  for (const [along, off, turn, scale] of [[0.25, 12, 0.3, 1.1], [0.46, 13.5, 1.8, 1.3], [0.36, 22, -0.5, 1.4], [-0.26, 11, 0.9, 0.9]])
    beside(marks.peak(off > 15 ? "#a3a9ba" : "#8f98ab", "#ffffff"), "mountains", along, off, 4.4 * scale, scale, turn)
  // Room to drive through, between the posts.
  {
    const s = path.stopAt(STOPS.indexOf("mountains"), 0.2)
    const at = path.at(s)
    const d = heading(s)
    put(marks.gate(), at.x, at.y, Math.atan2(d.x, d.y), 0)
    for (const side of [-2.5, 2.5]) solids.push({ x: at.x + d.y * side, z: at.y - d.x * side, r: 0.55 })
  }
  /** The two skies, seen when the camera comes down for a visit. They let the colour of the place through. */
  const skies = (["skyday", "skynight"] as const).map((file) => {
    const box = new THREE.Group()
    box.scale.setScalar(60)
    box.visible = false
    scene.add(box)
    const air = keep(new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor }))
    let asked = false
    const load = () => {
      if (asked) return
      asked = true
      fetchModel(file, (model) => {
        const shape = model.children[0]
        if (!(shape instanceof THREE.Mesh)) return
        air.map = (shape.material as THREE.MeshLambertMaterial).map
        air.needsUpdate = true
        shape.material = air
        shape.castShadow = shape.receiveShadow = shape.frustumCulled = false
        // Before everything else.
        shape.renderOrder = -100
        box.add(shape)
      })
    }
    return { box, air, load }
  })
  const { rickshaw, cab, wheels, wheel: wheelSize, crownPaint } = createRickshaw(kit, fetchModel, light, us)
  root.add(rickshaw)
  rickshaw.userData.honk = true
  const truck = createTruck(kit, crownPaint, urduFont)
  beside(truck, "contact", 0.36, -5.6, 4.2)

  // Open ground for the fair, so its wheel shows from the road.
  for (const [along, off, r] of [[0.37, 10.4, 5], [0.37, 4.5, 3.4], [0.28, 5, 3], [0.46, 5, 3], [0.2, 5.5, 3]]) {
    const at = place(stopOf("seaview"), along, off)
    taken.push({ x: at.x, z: at.z, r })
  }
  // --- Rows of buildings behind the road ----------------------------------------------------------------
  const roomFor = (x: number, z: number, r: number, height: number) =>
    onLand(x, z, r + 0.4) && !nearRoad(x, z, r + ROAD + 0.5) && !hides(x, z, r, height) && !taken.some((other) => Math.hypot(other.x - x, other.z - z) < other.r + r)
  /** The model with the houses of Saddar, which are drawn many at a time, and how tall each one is. */
  const SADDAR: Record<string, number> = { corner: 7.5, tall: 6.4, low: 4.8, side: 7.4, plain: 6.3 }
  const solidBox = keep(new THREE.BoxGeometry(1, 1, 1))
  const built: { kind: string; at: THREE.Matrix4; z: number }[] = []
  /** Two on each side of every stretch of road, in line with each other: first behind the road, then in front of it. */
  const HOUSES: Record<StopId, [(string | null)[], (string | null)[]]> = {
    top: [["plain", "corner"], [null, null]],
    // The towers and the fair are here too.
    city: [["townhouse", null], ["corner", "side"]],
    seaview: [[null, null], ["low", "tall"]],
    bazaar: [["kirana", "cityhall"], ["plain", "corner"]],
    dhaba: [["mudbrick", "low"], ["side", "mudbrick"]],
    store: [["mudbrick", "saloon"], ["tall", "low"]],
    valley: [["oldhouse", "oldhouse2"], ["oldhouse2", "oldhouse"]],
    mountains: [["snowhouse", "cabin"], ["cabin", "snowhouse"]],
    contact: [["clocktower", "jhouse"], ["corner", "plain"]],
  }
  STOPS.forEach((id, stop) =>
    HOUSES[id].forEach((pair, front) =>
      pair.forEach((kind, i) => {
        if (!kind) return
        // Far enough in front of the road not to hide it.
        const at = place(stop, front ? (i ? -0.2 : -0.44) : i ? 0.34 : -0.34, front ? -9.8 : 9.4)
        const height = SADDAR[kind]
        // The city buildings face the road, like a real street. The others show their front to the viewer.
        const mark = put(new THREE.Group(), at.x, at.z, at.turn + (front && !height ? Math.PI : 0), height ? 2.8 : 3.8)
        if (!height) {
          props.add(kind, mark.object)
          if (kind === "kirana") hang(mark.object, [["u_udhar", 1.9, 1.5, 2.1]])
          return
        }
        // Not drawn: it is what the pointer feels, since the buildings are drawn many at a time.
        const body = new THREE.Mesh(solidBox)
        body.visible = false
        body.scale.set(4, height, 4)
        body.position.y = height / 2
        mark.object.add(body)
        mark.object.updateMatrix()
        built.push({ kind, at: mark.object.matrix.clone(), z: at.z })
      })
    )
  )
  // --- The fair, the signs on the walls ------------------------------------------------------------------
  const fair = (() => {
    const { object } = beside(new THREE.Group(), "seaview", 0.37, 10.4, 4.6)
    const wheel = new THREE.Group()
    wheel.position.y = 5.6
    object.add(wheel)
    props.add("ferrisbase", object)
    props.add("ferriswheel", wheel, object.position.z)
    const cabins = Array.from({ length: 16 }, (_, i) => {
      const cabin = new THREE.Group()
      const turn = (i / 16) * Math.PI * 2
      cabin.position.set(Math.cos(turn) * 4.42, Math.sin(turn) * 4.42, 0)
      wheel.add(cabin)
      props.add("ferriscabin", cabin, object.position.z)
      return cabin
    })
    return { wheel, cabins }
  })()

  // --- Plants, stones, lamps -----------------------------------------------------------------------------
  interface Crop {
    shape: THREE.BufferGeometry
    at: THREE.Matrix4[]
  }
  const crops: Record<string, Crop> = {}
  for (const kind of ["rock"] as const) crops[kind] = { shape: marks.scatter[kind], at: [] }
  /** These come from the models. */
  const grown: Record<string, THREE.Matrix4[]> = { elm: [], sakura: [], desert1: [], desert2: [], desert3: [], lamp1: [], lamp2: [], lamp3: [], lamp4: [], lamp5: [], palm: [], palm2: [], pine: [], bush: [], mushred: [], mushbrown: [] }
  const plant = (kind: string, x: number, z: number, scale: number, turn = random() * 6) => {
    dummy.position.set(x, 0, z)
    dummy.rotation.set(0, turn, 0)
    dummy.scale.setScalar(scale)
    dummy.updateMatrix()
    ;(grown[kind] ?? crops[kind].at).push(dummy.matrix.clone())
    const thick = { elm: 0.5, sakura: 0.5, desert1: 0.35, desert2: 0.35, desert3: 0.35, rock: 0.6, palm2: 0.35, pine: 0.35, palm: 0.35 }[kind] ?? (kind.startsWith("lamp") ? 0.3 : 0)
    if (thick) solids.push({ x, z, r: thick * scale })
  }
  /** Where the lanterns of each lamp hang, and where each lamp stands. */
  const LANTERNS: Record<string, [number, number][]> = { lamp1: [[-0.83, 3.16], [0.83, 3.16]], lamp2: [[-0.69, 3.9], [0.69, 3.9]], lamp3: [[0.42, 3.16]], lamp4: [[0, 3.38]], lamp5: [[-0.64, 3.74], [0.64, 3.74]] }
  const LAMP: Record<StopId, string> = { top: "lamp5", city: "lamp1", seaview: "lamp2", bazaar: "lamp1", dhaba: "lamp3", store: "lamp3", valley: "lamp4", mountains: "lamp4", contact: "lamp5" }
  const lampSpots: { at: THREE.Vector3; share: number }[] = []
  STOPS.forEach((id, stop) => {
    for (const [along, side] of [[-0.3, 1], [-0.1, -1], [0.12, 1], [0.32, -1]]) {
      // Nothing in front of the rickshaw where it starts.
      if (id === "top" && along === -0.1) continue
      // Not in front of a shop.
      if (Math.abs(along) < 0.2 && !["top", "city", "seaview"].includes(id)) continue
      const at = place(stop, along, side * (ROAD + 0.95))
      if (taken.some((other) => Math.hypot(other.x - at.x, other.z - at.z) < other.r + 0.2)) continue
      // The arm reaches over the road.
      const over = place(stop, along, 0).x > at.x ? 1 : -1
      plant(LAMP[id], at.x, at.z, 1, over > 0 ? 0 : Math.PI)
      const lanterns = LANTERNS[LAMP[id]]
      for (const [out, high] of lanterns) lampSpots.push({ at: new THREE.Vector3(at.x + out * over, high, at.z), share: 1 / lanterns.length })
      taken.push({ x: at.x, z: at.z, r: 0.5 })
    }
  })
  const GROWS: Record<StopId, [string, number, number, number][]> = {
    top: [["elm", 10, 0.9, 5], ["palm2", 7, 0.95, 4.2], ["desert", 6, 0.85, 4.8], ["bush", 12, 0.9, 1.2]],
    city: [["elm", 10, 0.85, 5], ["palm2", 6, 0.95, 4.2], ["desert", 5, 0.85, 4.8], ["bush", 12, 0.9, 1.2]],
    seaview: [["palm", 12, 0.9, 6.7], ["palm2", 11, 0.95, 4.2], ["elm", 4, 0.85, 5], ["bush", 10, 0.9, 1.2]],
    bazaar: [["elm", 10, 0.85, 5], ["desert", 8, 0.85, 4.8], ["palm2", 5, 0.95, 4.2], ["bush", 12, 0.9, 1.2]],
    dhaba: [["desert", 18, 0.95, 4.8], ["palm2", 8, 0.95, 4.2], ["bush", 8, 0.8, 1.2], ["rock", 6, 1, 0.8]],
    store: [["desert", 12, 0.95, 4.8], ["elm", 9, 0.85, 5], ["palm", 5, 0.85, 6.7], ["bush", 9, 0.9, 1.2], ["rock", 5, 1, 0.8]],
    valley: [["sakura", 6, 0.9, 4.6], ["elm", 13, 0.9, 5], ["pine", 10, 0.95, 5.5], ["bush", 14, 1, 1.2], ["mushred", 6, 1, 0.7], ["mushbrown", 5, 1, 1], ["rock", 5, 1, 0.8]],
    mountains: [["pine", 34, 1, 5.5], ["sakura", 3, 0.85, 4.6], ["mushbrown", 4, 1, 1], ["rock", 8, 1.3, 1]],
    contact: [["elm", 11, 0.85, 5], ["pine", 8, 0.95, 5.5], ["sakura", 4, 0.85, 4.6], ["bush", 12, 0.9, 1.2]],
  }
  /** Which of the nine tufts grow where: golden on the sand, green in the valley, blue-green in the cold. */
  const TUFTS: Record<StopId, number[]> = { top: [8, 4], city: [8, 4], seaview: [8, 4], bazaar: [4, 8, 3], dhaba: [8, 4], store: [4, 3, 8], valley: [6, 7, 0, 1], mountains: [2, 5], contact: [4, 2] }
  const tufts = Array.from({ length: 9 }, () => [] as THREE.Matrix4[])
  STOPS.forEach((id, stop) => {
    for (const [kind, amount, size, height] of GROWS[id]) {
      const small = height < 2
      for (let i = 0, tries = 0; i < (light ? Math.ceil(amount * 0.65) : amount) && tries < amount * 14; tries += 1) {
        const z = (stop + random()) * SIDE
        const x = lerp(westAt(z), eastAt(z), random())
        const scale = size * (0.8 + random() * 0.45)
        if (!roomFor(x, z, small ? 0.7 : 1.5, height * scale)) continue
        taken.push({ x, z, r: small ? 0.7 : 1.4 })
        plant(kind === "desert" ? `desert${(i % 3) + 1}` : kind, x, z, scale)
        i += 1
      }
    }
    // Grass grows in patches, thickest along the road and the water.
    for (let i = 0, tries = 0; i < (light ? 80 : 230) && tries < 4000; tries += 1) {
      const z = (stop + random() * 1.1 - (stop ? 0.05 : 0.7)) * SIDE
      const x = lerp(westAt(z), eastAt(z), random())
      const patch = Math.sin(x * 0.55 + stop) + Math.sin(z * 0.6 + x * 0.2)
      if (patch < 0.6 || !onLand(x, z, 0.4) || nearRoad(x, z, ROAD + 0.45) || taken.some((other) => Math.hypot(other.x - x, other.z - z) < other.r * 0.85)) continue
      dummy.position.set(x, 0, z)
      dummy.rotation.set(0, (random() - 0.5) * 1.6, 0)
      dummy.scale.setScalar(0.75 + random() * 0.6)
      dummy.updateMatrix()
      tufts[TUFTS[id][Math.floor(random() * TUFTS[id].length)]].push(dummy.matrix.clone())
      i += 1
    }
  })
  // The garden: trees at the back and the sides, and bushes along the walk.
  for (const [kind, dx, dz, scale] of [
    ["elm", -7.6, -11, 0.95], ["elm", -2.6, -12.6, 1.05], ["bush", 2.8, -12.4, 0.95], ["bush", 7.8, -10.6, 1], ["elm", -10, -6, 0.9], ["bush", 10.2, -5.6, 1], ["elm", -9.8, 4.6, 0.85], ["elm", 9.8, 5.2, 0.9],
    ["palm2", -9.6, -0.8, 1], ["bush", 9.6, 0, 1], ["palm2", -5.4, 3.6, 0.8], ["palm2", 5.4, 3.6, 0.8], ["palm2", -5.4, 8.4, 0.8], ["palm2", 5.4, 8.4, 0.8],
    ["palm2", 9, 10.2, 1], ["palm", -8.6, 8.8, 0.8], ["palm", 7.2, 13, 0.8],
    ["bush", -4, 2.6, 0.8], ["bush", 4, 2.6, 0.8], ["bush", -4, 6, 0.7], ["bush", 4, 6, 0.7], ["bush", -4, 10.2, 0.8], ["bush", 4, 10.2, 0.8], ["bush", -7.4, 2.2, 1], ["bush", 7.6, 2.4, 1], ["bush", -7.2, 11, 0.9],
  ] as [string, number, number, number][])
    if (onLand(GARDEN.x + dx, GARDEN.z + dz, 1) && !nearRoad(GARDEN.x + dx, GARDEN.z + dz, ROAD + 1.4)) plant(kind, GARDEN.x + dx, GARDEN.z + dz, scale)
  for (let i = 0; i < (light ? 70 : 170); i += 1) {
    const [turn, out] = [random() * Math.PI * 2, Math.sqrt(random()) * 0.92]
    const [dx, dz] = [Math.cos(turn) * out * GARDEN.wide, Math.sin(turn) * out * GARDEN.long]
    if ((Math.abs(dx) < 7 && dz < 2.4 && dz > -10.4) || (Math.abs(dx) < 3.4 && dz > 0 && dz < 10.6)) continue
    dummy.position.set(GARDEN.x + dx, 0, GARDEN.z + dz)
    dummy.rotation.set(0, (random() - 0.5) * 1.6, 0)
    dummy.scale.setScalar(0.6 + random() * 0.5)
    dummy.updateMatrix()
    tufts[[6, 7, 0][i % 3]].push(dummy.matrix.clone())
  }
  for (const [dz, inland, scale] of [[-21, 3.4, 0.9], [-16, 6, 0.8], [-10.4, 6.4, 0.75], [11.6, 6, 0.75], [16.4, 6.4, 0.85], [21.4, 4, 0.9]]) {
    const [x, z] = [westAt(BEACH + dz) + inland, BEACH + dz]
    if (!nearRoad(x, z, ROAD + 1.2)) plant("palm", x, z, scale)
  }
  for (const [turn, scale] of [[0.4, 0.7], [1.5, 0.6], [2.7, 0.7], [3.6, 0.6], [4.7, 0.7], [5.6, 0.6]]) plant("bush", ROUND.at.x + Math.cos(turn) * 3.3, ROUND.at.y + Math.sin(turn) * 3.3, scale)
  // What the seasons bring. It goes where there is still room, close to the road first.
  const seasonal = STOPS.map((_, stop) => {
    const find = (many: number, r: number, height: number) => {
      const found: { x: number; z: number }[] = []
      for (let tries = 0; found.length < many && tries < 900; tries += 1) {
        const off = r + ROAD + 0.7 + (tries / 900) * 7 * random()
        const at = place(stop, (random() - 0.5) * 0.9, random() < 0.5 ? off : -off)
        if (!roomFor(at.x, at.z, r, height)) continue
        taken.push({ x: at.x, z: at.z, r })
        found.push({ x: at.x, z: at.z })
      }
      return found
    }
    return { big: find(2, 1.7, 1.6), small: find(light ? 3 : 5, 0.95, 1.6) }
  })
  const heaps: Spot[] = []
  for (let tries = 0; heaps.length < (light ? 150 : 330) && tries < 4000; tries += 1) {
    const z = lerp(FIRST, LAST, random())
    const [x, r] = [lerp(westAt(z), eastAt(z), random()), 0.6 + random() * random() * 1.7]
    if (onLand(x, z, r) && !nearRoad(x, z, ROAD + 0.5 + r) && !taken.some((other) => Math.hypot(other.x - x, other.z - z) < other.r * 0.7 + r * 0.5)) heaps.push({ x, z, r })
  }
  const edges: { x: number; z: number; turn: number }[] = []
  for (let s = 2; s < path.length - 2; s += light ? 1.5 : 0.95)
    for (const side of [-1, 1]) {
      const [x, , z] = edgeAt(s, side * (ROAD + 0.5 + random() * 0.2), 0)
      const d = heading(s)
      if (!nearRoad(x, z, ROAD + 0.2) && onLand(x, z, 0.3)) edges.push({ x, z, turn: -Math.atan2(d.y, d.x) })
    }
  const seasons = createSeasons({ kit, root, light, reducedMotion, spots: seasonal, heaps, edges, solids })

  // Split by depth, so only what is near the screen is drawn.
  const TREES = /^(elm|sakura|desert|palm|pine)/
  const strips: { mesh: THREE.Mesh; from: number; to: number }[] = []
  /** Things that can stand in the way when a building is looked at, and how to take some of them out. */
  const screens: { spots: Spot[]; was: string; hide: (gone: Set<number>) => void }[] = []
  const manyShadow = keep(new THREE.MeshDepthMaterial())
  const NOWHERE = new THREE.Matrix4().makeScale(0, 0, 0)
  const sow = (shape: THREE.BufferGeometry, material: THREE.Material | THREE.Material[], at: THREE.Matrix4[], long: number, shadow: boolean, stands = at, tall = false) => {
    const groups = new Map<number, THREE.Matrix4[]>()
    const spots = new Map<number, Spot[]>()
    at.forEach((matrix, i) => {
      const key = Math.floor(stands[i].elements[14] / long)
      groups.set(key, [...(groups.get(key) ?? []), matrix])
      spots.set(key, [...(spots.get(key) ?? []), { x: stands[i].elements[12], z: stands[i].elements[14], r: 1.4 }])
    })
    for (const [key, list] of groups) {
      const mesh = new THREE.InstancedMesh(shape, material, list.length)
      list.forEach((matrix, i) => mesh.setMatrixAt(i, matrix))
      mesh.castShadow = shadow
      mesh.receiveShadow = true
      mesh.frustumCulled = false
      // Its own paint for the shadow: sharing one with single things has it checked again for every one of them.
      if (shadow && ![material].flat().some((one) => one.alphaTest > 0)) mesh.customDepthMaterial = manyShadow
      root.add(keep(mesh))
      strips.push({ mesh, from: key * long, to: key * long + long })
      if (tall)
        screens.push({
          spots: spots.get(key)!,
          was: "",
          hide: (gone) => {
            list.forEach((matrix, i) => mesh.setMatrixAt(i, gone.has(i) ? NOWHERE : matrix))
            mesh.instanceMatrix.needsUpdate = true
          },
        })
    }
  }
  const cropPaint = keep(new THREE.MeshLambertMaterial({ vertexColors: true }))
  for (const crop of Object.values(crops)) sow(crop.shape, cropPaint, crop.at, 14, true)
  /** What only grows far away, and can come after the start. */
  const later: (() => void)[] = []
  /** Three trees that share their bark and leaves come in one file. */
  const desert: { name: string; ready: (model: THREE.Object3D) => void }[] = []
  const fetchTree = (kind: string, ready: (model: THREE.Object3D) => void) => {
    if (!kind.startsWith("desert")) return fetchModel(kind, ready)
    if (desert.push({ name: kind, ready }) > 1) return
    fetchModel("desert", (model) => {
      for (const { name, ready } of desert) {
        const tree = model.getObjectByName(name)
        if (tree) ready(tree)
      }
    })
  }
  for (const [kind, at] of Object.entries(grown)) {
    const first = kind.startsWith("desert") || at.some((matrix) => matrix.elements[14] < 50)
    const grow = () => fetchTree(kind, (model) => {
      model.updateMatrixWorld(true)
      model.traverse((part) => {
        if (!(part instanceof THREE.Mesh)) return
        // The seasons colour what is green on it.
        if (!kind.startsWith("lamp") && !kind.startsWith("mush")) part.material.defines = { ...part.material.defines, LEAF: 1 }
        // Their leaves are made for a brighter sun than this one.
        (part.material as THREE.MeshLambertMaterial).color.setScalar({ elm: 2.1, sakura: 1.1, palm: 1.15, palm2: 1.15, pine: 1.5, mushred: 1, mushbrown: 1 }[kind] ?? (kind.startsWith("lamp") ? 1.7 : undefined) ?? 1.45)
        sow(part.geometry, part.material, at.map((matrix) => matrix.clone().multiply(part.matrixWorld)), 14, true, at, TREES.test(kind))
      })
    })
    if (first) grow()
    else later.push(grow)
  }
  // Buildings that stand near each other become one shape for each paint, so they are quick to draw.
  fetchModel("saddar", (model) => {
    model.updateMatrixWorld(true)
    const long = 40
    interface Row {
      paint: THREE.MeshLambertMaterial
      key: number
      parts: { shape: THREE.BufferGeometry; at: THREE.Matrix4; spot: Spot }[]
    }
    const rows = new Map<string, Row>()
    for (const { kind, at, z } of built)
      model.getObjectByName(kind)?.traverse((part) => {
        if (!(part instanceof THREE.Mesh)) return
        const key = Math.floor(z / long)
        const id = `${key} ${part.material.uuid}`
        const row: Row = rows.get(id) ?? { paint: part.material, key, parts: [] }
        row.parts.push({ shape: part.geometry, at: at.clone().multiply(part.matrixWorld), spot: { x: at.elements[12], z, r: 2.4 } })
        rows.set(id, row)
      })
    const v = new THREE.Vector3()
    const turned = new THREE.Matrix3()
    for (const { paint: surface, key, parts } of rows.values()) {
      const points: number[] = []
      const normals: number[] = []
      const uv: number[] = []
      const index: number[] = []
      const ends: number[] = []
      for (const { shape, at } of parts) {
        const first = points.length / 3
        const { position, normal, uv: map } = shape.attributes
        turned.getNormalMatrix(at)
        for (let i = 0; i < position.count; i += 1) {
          points.push(...v.fromBufferAttribute(position, i).applyMatrix4(at).toArray())
          normals.push(...v.fromBufferAttribute(normal, i).applyMatrix3(turned).normalize().toArray())
          uv.push(map.getX(i), map.getY(i))
        }
        for (let i = 0; i < shape.index!.count; i += 1) index.push(first + shape.index!.getX(i))
        ends.push(index.length)
      }
      const shape = keep(new THREE.BufferGeometry())
      shape.setAttribute("position", new THREE.Float32BufferAttribute(points, 3))
      shape.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3))
      shape.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2))
      const faces = new THREE.BufferAttribute(new Uint32Array(index), 1)
      shape.setIndex(faces)
      surface.color.setRGB(2, 1.84, 1.62)
      if (surface.map) surface.map.wrapS = surface.map.wrapT = THREE.RepeatWrapping
      const mesh = new THREE.Mesh(shape, surface)
      mesh.castShadow = mesh.receiveShadow = true
      mesh.frustumCulled = false
      root.add(mesh)
      strips.push({ mesh, from: key * long - 4, to: key * long + long + 4 })
      screens.push({
        spots: parts.map(({ spot }) => spot),
        was: "",
        hide: (gone) => {
          faces.array.set(index)
          for (const i of gone) faces.array.fill(0, ends[i - 1] ?? 0, ends[i])
          faces.needsUpdate = true
        },
      })
    }
  })
  fetchModel("grass", (model) =>
    model.children.forEach((tuft, i) => {
      if (!(tuft instanceof THREE.Mesh)) return
      tuft.material.defines = { ...tuft.material.defines, LEAF: 2 }
      sow(tuft.geometry, tuft.material, tufts[i], 28, false)
    })
  )

  // Warm light round each lamp: a halo, and a pool on the ground.
  const halo = picture(
    sheet(128, 128, (g, w, h) => {
      const fade = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2)
      fade.addColorStop(0, "rgb(255 205 120 / 1)")
      fade.addColorStop(0.25, "rgb(255 150 70 / 0.42)")
      fade.addColorStop(0.6, "rgb(255 110 60 / 0.12)")
      fade.addColorStop(1, "rgb(255 90 60 / 0)")
      g.fillStyle = fade
      g.fillRect(0, 0, w, h)
    })
  )
  const glowPaint = keep(new THREE.MeshBasicMaterial({ map: halo, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }))
  const flat = keep(new THREE.PlaneGeometry(1, 1))
  const halos = new THREE.InstancedMesh(flat, glowPaint, lampSpots.length * 2 + 1)
  halos.frustumCulled = false
  root.add(keep(halos))
  const lampPower = (z: number) => {
    const t = clamp(z / SIDE - 0.5, 0, STOPS.length - 1)
    const i = Math.min(Math.floor(t), STOPS.length - 2)
    return lerp(colors[i].lamps, colors[i + 1].lamps, t - i)
  }
  lampSpots.forEach(({ at, share }, i) => {
    const power = lampPower(at.z)
    dummy.position.copy(at).add(new THREE.Vector3(0, 0, 0.3))
    dummy.rotation.set(-PITCH, 0, 0)
    dummy.scale.setScalar(1.6 + power * 1.5)
    dummy.updateMatrix()
    halos.setMatrixAt(i * 2, dummy.matrix)
    halos.setColorAt(i * 2, tint.setScalar(0.45 + power * 0.4))
    dummy.position.set(at.x, 0.09, at.z)
    dummy.rotation.set(-Math.PI / 2, 0, 0)
    dummy.scale.setScalar(7)
    dummy.updateMatrix()
    halos.setMatrixAt(i * 2 + 1, dummy.matrix)
    halos.setColorAt(i * 2 + 1, tint.setScalar(power * 0.5 * share))
  })

  // --- Things to drive into -------------------------------------------------------------------------------
  const loose: Loose[] = []
  const loosen = (mesh: THREE.Object3D, home: THREE.Vector3, half: [number, number, number], row = -1) => {
    mesh.userData.loose = loose.length
    mesh.position.copy(home)
    root.add(mesh)
    loose.push({ mesh, half: new THREE.Vector3(...half), home, turn: mesh.quaternion.clone(), speed: new THREE.Vector3(), spin: new THREE.Vector3(), state: "standing", rest: 0, fuse: -1, row })
  }
  const letterPaint = [paint("#f6ecdc"), paint("#a94f3d")]
  const SIZE = light ? 1.9 : 2.2
  const shapes = new Map<string, { geometry: THREE.BufferGeometry; half: THREE.Vector3 }>()
  const letterShape = (char: string) => {
    let shape = shapes.get(char)
    if (!shape) {
      const geometry = keep(letterGeometry(char, SIZE, 0.5))
      const { uv, position } = geometry.attributes
      for (let k = 0; k < uv.count; k += 1) uv.setXY(k, position.getX(k) / 1.6, position.getY(k) / 1.6)
      geometry.center()
      geometry.computeBoundingBox()
      shape = { geometry, half: geometry.boundingBox!.getSize(new THREE.Vector3()).multiplyScalar(0.5) }
      shapes.set(char, shape)
    }
    return shape
  }
  ;["SAMEER", "AHMED"].forEach((word, row) => {
    const letters = Array.from(word, letterShape)
    const gap = 0.13
    const total = letters.reduce((sum, { half }) => sum + half.x * 2 + gap, -gap)
    const middle = namePlace(row)
    let pen = -total / 2
    letters.forEach(({ geometry, half }, i) => {
      const mesh = new THREE.Mesh(geometry, letterPaint)
      mesh.castShadow = mesh.receiveShadow = true
      mesh.rotation.y = (i % 2 ? 1 : -1) * 0.07
      loosen(mesh, new THREE.Vector3(middle.x + pen + half.x, 0.06 + half.y, middle.y), [half.x, half.y, half.z], row)
      pen += half.x * 2 + gap
    })
  })
  /** A barrel, a crate or a sack at the side of the road, ready to be knocked over. */
  const stand = (file: string, stop: StopId, along: number, off: number, half: [number, number, number], on = 0) => {
    const at = place(stopOf(stop), along, off)
    const holder = new THREE.Group()
    const inner = new THREE.Group()
    inner.position.y = -half[1]
    holder.add(inner)
    holder.rotation.y = at.turn + (random() - 0.5) * 0.5
    props.add(file, inner, at.z)
    loosen(holder, new THREE.Vector3(at.x, 0.06 + on + half[1], at.z), half)
  }
  const CASK: [number, number, number] = [0.4, 0.45, 0.4]
  const CRATE: [number, number, number] = [0.45, 0.45, 0.45]
  const SACK: [number, number, number] = [0.35, 0.4, 0.35]
  const LONG: [number, number, number] = [0.4, 0.15, 0.62]
  const EDGE = ROAD + 0.95
  for (const [stop, along, side] of [["bazaar", -0.4, 1], ["contact", 0.3, 1], ["city", 0.43, -1], ["store", -0.27, 1], ["mountains", -0.4, 1]] as [StopId, number, number][]) {
    stand("crate", stop, along, side * EDGE, CRATE)
    stand("crate2", stop, along + 0.023, side * EDGE, CRATE)
    stand("crate", stop, along + 0.012, side * EDGE, CRATE, 0.91)
    stand("sack", stop, along + 0.045, side * (EDGE + 0.2), SACK)
  }
  for (const [stop, along, side] of [["valley", -0.33, 1], ["city", -0.34, -1], ["seaview", -0.4, 1], ["dhaba", 0.25, 1]] as [StopId, number, number][]) {
    stand("cask", stop, along, side * EDGE, CASK)
    stand("cask2", stop, along + 0.022, side * (EDGE + 0.15), CASK)
    stand("cask", stop, along + 0.012, side * (EDGE + 0.95), CASK)
  }
  for (const along of [-0.35, -0.315]) {
    stand("sacklong", "dhaba", along, EDGE, LONG)
    stand("sacklong", "dhaba", along + 0.004, EDGE + 0.1, LONG, 0.31)
    stand("sack", "dhaba", along + 0.018, EDGE + 0.5, SACK)
  }

  // --- Steam from the kettles and chimneys ------------------
  const puffs = sites.flatMap(({ shop }) =>
    (shop.steam ?? []).flatMap((at) => {
      const from = shop.group.localToWorld(new THREE.Vector3(...at))
      return Array.from({ length: 6 }, (_, i) => ({ from, late: i / 6 }))
    })
  )
  const steam = new THREE.InstancedMesh(ball, keep(new THREE.MeshBasicMaterial({ color: "#fffaf5", transparent: true, opacity: 0.5, depthWrite: false })), puffs.length)
  steam.frustumCulled = false
  root.add(keep(steam))
  // --- Driving: a ring on the road wherever there is something to open, and a pointer over the rickshaw ------------
  const guide = new THREE.Group()
  root.add(guide)
  const ringPaint = keep(new THREE.MeshBasicMaterial({ color: "#fff3b0", transparent: true, opacity: 0.85, depthWrite: false, fog: false }))
  const ringShape = keep(new THREE.RingGeometry(1.15, 1.45, 40).rotateX(-Math.PI / 2))
  const arrowShape = keep(new THREE.ConeGeometry(0.42, 0.8, 4).rotateX(Math.PI))
  const arrowPaint = keep(new THREE.MeshLambertMaterial({ color: BRIGHT.yellow, emissive: "#a35a00" }))
  const donePaint = keep(new THREE.MeshBasicMaterial({ color: "#3ddc84", transparent: true, opacity: 0.9, depthWrite: false, fog: false }))
  const tickLine = new THREE.Shape()
  for (const [i, [tx, ty]] of [[-0.75, 0.05], [-0.5, 0.3], [-0.18, -0.02], [0.55, 0.72], [0.8, 0.46], [-0.18, -0.52]].entries()) tickLine[i ? "lineTo" : "moveTo"](tx, ty)
  const tickShape = keep(new THREE.ExtrudeGeometry(tickLine, { depth: 0.2, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }).translate(0, 0, -0.1))
  const tickPaint = keep(new THREE.MeshLambertMaterial({ color: "#2fc873", emissive: "#0c7a3e" }))
  const rings = STOPS.filter((id) => !["top", "city", "seaview"].includes(id)).map((id) => {
    const at = path.at(path.stopAt(stopOf(id), 0))
    const ring = new THREE.Mesh(ringShape, ringPaint)
    ring.position.set(at.x, 0.13, at.y)
    const arrow = new THREE.Mesh(arrowShape, arrowPaint)
    arrow.position.set(at.x, 4, at.y)
    // What stands there once it was reached.
    const tick = new THREE.Mesh(tickShape, tickPaint)
    tick.position.set(at.x, 4, at.y)
    tick.visible = false
    guide.add(ring, arrow, tick)
    return { id, ring, arrow, tick, done: false, since: 0 }
  })
  // Seen through walls, so it is never lost behind a house.
  const pin = new THREE.Mesh(arrowShape, keep(new THREE.MeshBasicMaterial({ color: BRIGHT.red, depthTest: false, transparent: true, fog: false })))
  pin.renderOrder = 20
  pin.scale.setScalar(0.7)
  guide.add(pin)

  // --- From the page to the road -----------------------------------------------------------------------------
  let layout: PageLayout | null = null
  /** Scroll position, distance along the road. */
  let keys: [number, number][] = []
  let dwell: { from: number; to: number; side: number }[] = []
  const setLayout = (next: PageLayout) => {
    layout = next
    keys = []
    dwell = []
    for (const stop of next.stops) {
      const index = STOPS.indexOf(stop.id)
      const side = stop.free === "right" ? 1 : -1
      if (stop.id === "top") {
        keys.push([0, HOME])
        dwell.push({ from: -1e6, to: next.view * 0.55, side })
        continue
      }
      // It parks in front of the shop and waits there for a while.
      const park = path.stopAt(index, 0)
      keys.push([stop.top - next.view * 0.5, park], [stop.bottom - next.view * 0.5, park])
    }
    if (place0 < 0) place0 = goalAt()
  }
  const goalAt = () => {
    const y = window.scrollY
    if (y <= keys[0][0]) return keys[0][1]
    for (let i = 1; i < keys.length; i += 1) if (y <= keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], (y - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]))
    return keys[keys.length - 1][1]
  }

  /** The other way round: from the road to the page. */
  const scrollHere = () => {
    let best = keys[0]?.[1] ?? 0
    let least = Infinity
    for (let s = keys[0][1]; s <= keys[keys.length - 1][1]; s += 0.5) {
      const at = path.at(s, spot)
      const gap = Math.hypot(at.x - rickshaw.position.x, at.y - rickshaw.position.z)
      if (gap < least) [least, best] = [gap, s]
    }
    return pageAt(best)
  }
  const pageAt = (place: number) => {
    for (let i = 1; i < keys.length; i += 1) {
      const [a, b] = [keys[i - 1], keys[i]]
      if (place <= b[1]) return lerp(a[0], b[0], clamp((place - a[1]) / (b[1] - a[1] || 1), 0, 1))
    }
    return keys[keys.length - 1][0]
  }

  // --- Coming up out of the ground ------------------------------------------------------------------------------
  /** Waiting until everything is there, then 0 to 1 while the city comes up. */
  let opened = false
  let intro = -0.2
  let shown = false
  let settled = false
  let lastRise = 0
  kit.loads.onProgress = (_, loaded, total) => !opened && onLoad(loaded / total)
  kit.loads.onLoad = () => void (settled = true)
  const open = () => {
    if (opened) return
    opened = true
    if (reducedMotion) intro = 1
    else kit.wave.front.value = 9
  }
  /** Gold dust in the air behind the ring. */
  const DUST = light ? 70 : 150
  const dust = new THREE.InstancedMesh(flat, glowPaint, DUST)
  dust.frustumCulled = false
  dust.visible = false
  root.add(keep(dust))
  const rise = (delta: number) => {
    if (!opened || intro >= 1) {
      if (opened && !shown) {
        shown = true
        onShown()
        for (const grow of later.splice(0)) grow()
      }
      return
    }
    // By the clock, so it takes no longer on a slow machine.
    const now = performance.now()
    const passed = lastRise ? Math.min(0.15, (now - lastRise) / 1000) : delta
    lastRise = now
    intro = Math.min(1, intro + (passed / 3.8) * (window.scrollY > 60 ? 3 : 1))
    const { front, centre } = kit.wave
    centre.value.set(rickshaw.position.x, rickshaw.position.z)
    const reach = 9 + 95 * Math.pow(Math.max(0, intro), 1.75)
    front.value = intro < 1 ? reach : 1e4
    sun.shadow.intensity = THREE.MathUtils.smoothstep(intro, 0.45, 0.95)
    dust.visible = intro < 1
    for (let i = 0; i < DUST; i += 1) {
      const turn = i * 2.4
      const life = ((intro + 1) * 3.2 + i * 0.137) % 1
      const out = Math.max(1.5, (reach - 4) * (0.35 + 0.65 * ((i * 0.618) % 1)))
      dummy.position.set(centre.value.x + Math.cos(turn) * out, 0.3 + life * 5, centre.value.y + Math.sin(turn) * out)
      dummy.rotation.set(-PITCH, 0, 0)
      dummy.scale.setScalar(0.7 * Math.sin(life * Math.PI) * (1 - intro * intro) + 0.001)
      dummy.updateMatrix()
      dust.setMatrixAt(i, dummy.matrix)
      dust.setColorAt(i, tint.setRGB(1, 0.8, 0.4))
    }
    dust.instanceMatrix.needsUpdate = true
    // The letters of the name drop in, one after the other.
    let nth = 0
    for (const item of loose) {
      if (item.row < 0 || item.state !== "standing") continue
      const t = clamp((intro * 3.8 - 1.5 - nth * 0.08) / 0.75, 0, 1)
      nth += 1
      const bounce = t < 0.55 ? 1 - (t / 0.55) ** 2 : 0.09 * Math.sin(((t - 0.55) / 0.45) * Math.PI)
      item.mesh.position.y = item.home.y + bounce * 15
      item.mesh.scale.setScalar(t > 0 ? 1 : 0.001)
    }
  }

  // --- Moving it all ----------------------------------------------------------------------------------------------
  let clock = 0
  let place0 = -1
  let pace = 0
  let facing = 1
  let turned = -Math.PI / 4
  let lean = 0
  let squash = 0
  let squashSpeed = 0
  let dancing = false
  const dance = (on: boolean) => {
    dancing = on
  }
  let shift: number | null = null
  let mode: Mode = "scroll"
  const stick = new THREE.Vector2()
  /** The keys, as they are held down now. `turned` follows `turn`, as a real steering wheel takes a moment. */
  const pedal = { gas: 0, turn: 0, turned: 0, brake: false }
  const wheel = (gas: number, turn: number, brake: boolean) => {
    pedal.gas = gas
    pedal.turn = turn
    pedal.brake = brake
    stick.set(0, 0)
  }
  let rolled = 0
  let drive = 0
  /** How far the rickshaw still is from the road after driving freely. */
  const astray = new THREE.Vector2()
  const lead = new THREE.Vector2()
  const look = new THREE.Vector3()
  const way = new THREE.Vector2()
  let freed = 0
  let hovered: THREE.Object3D | null = null
  let placeName = ""
  let nearStop: StopId | null = null
  let visiting: Site | null = null
  /** The site the camera is at, which stays until it is back on the road. */
  let closeUp: Site | null = null
  /** 0 on the road, 1 at the shop. */
  let inside = 0
  /** The step of the visit the page is at, and where the camera has got to. */
  let wanted = 0
  let seen = 0
  /** 1 in front of the board with designs. */
  let atBoard = 0
  /** The building being looked at, from where, and where that view is going. */
  let watched: { mark: Landmark; centre: THREE.Vector3; wide: number; tall: number; at: [number, number, number]; to: [number, number, number]; ride?: boolean } | null = null
  let watching = false
  /** The view of the road as it was turned by hand: round, up and how near, and where that is going. */
  const hand = { at: [0, 0, 1], to: [0, 0, 1] }
  const aim = (by: [number, number, number] | null) => {
    const { at, to } = hand
    if (!by) {
      // The short way back.
      at[0] -= Math.round(at[0] / (Math.PI * 2)) * Math.PI * 2
      hand.to = [0, 0, 1]
      return
    }
    to[0] += by[0]
    to[1] = clamp(to[1] + by[1], 0.42 - PITCH, 1.35 - DRIVE_PITCH)
    to[2] = clamp(to[2] * by[2], 0.4, 1.35)
  }
  let gaze = 0
  const bounds = new THREE.Box3()
  const lookAt = (mark: Landmark) => {
    bounds.setFromObject(mark.object)
    if (bounds.isEmpty() || inside > 0) return false
    bounds.min.y = Math.max(bounds.min.y, -0.6)
    const size = bounds.getSize(new THREE.Vector3())
    if (Math.max(size.x, size.y, size.z) < 1.9) return false
    const front = mark.object.rotation.y + 0.5
    const turn = Math.atan2(Math.sin(front), Math.cos(front))
    watched = { mark, centre: bounds.getCenter(new THREE.Vector3()), wide: Math.hypot(size.x, size.z), tall: size.y, at: [turn, 0.3, 1], to: [turn, 0.3, 1] }
    watching = true
    stick.set(0, 0)
    onLook()
    return true
  }
  /** Up to the open side of the rickshaw, close enough to see the seats. */
  const ride = () => {
    if (inside > 0 || watched) return false
    const side = Math.cos(rickshaw.rotation.y) < 0 ? -1 : 1
    // A little from the front, so the back seat faces the viewer.
    const open = rickshaw.rotation.y + (side < 0 ? Math.PI : 0) + side * 0.42
    const turn = Math.atan2(Math.sin(open), Math.cos(open))
    const centre = rickshaw.position.clone()
    // On a phone the whole of it fits above the radio.
    const tall = lens.aspect < 0.8
    centre.y += tall ? 0.45 : 1.25
    const mark = { object: rickshaw, r: 2, tap: undefined } as unknown as Landmark
    watched = { mark, centre, wide: 3, tall: 2.5, at: [turn, 0.2, 1], to: [turn, 0.2, tall ? 0.8 : 0.5], ride: true }
    watching = true
    stick.set(0, 0)
    return true
  }
  const orbit = (round: number, up: number, zoom: number) => {
    if (!watched || !watching) return 1
    const { to } = watched
    to[0] += round
    to[1] = clamp(to[1] + up, watched.ride ? -0.1 : 0.1, 1.2)
    to[2] = clamp(to[2] * zoom, watched.ride ? 0.2 : 0.45, 1)
    return to[2]
  }
  const lookAway = () => {
    if (!watched) return
    // The short way back.
    const whole = Math.round(watched.at[0] / (Math.PI * 2)) * Math.PI * 2
    watched.at[0] -= whole
    watched.to[0] = watched.at[0]
    watching = false
  }
  /** Takes away what stands between the camera and the building, or puts it all back. */
  const clearView = (yaw: number, away: number, sight: { centre: THREE.Vector3; wide: number; mark: Landmark } | null = watched) => {
    const inWay = (spot: Spot) => {
      if (!sight) return false
      const [dx, dz] = [spot.x - sight.centre.x, spot.z - sight.centre.z]
      const along = dx * Math.sin(yaw) + dz * Math.cos(yaw)
      const across = Math.abs(dx * Math.cos(yaw) - dz * Math.sin(yaw))
      return along > 1 && along < away + 3 && across < sight.wide / 2 + spot.r && Math.hypot(dx, dz) > 0.5
    }
    for (const screen of screens) {
      const gone = new Set<number>()
      screen.spots.forEach((spot, i) => inWay(spot) && gone.add(i))
      const now = [...gone].join()
      if (now === screen.was) continue
      screen.was = now
      screen.hide(gone)
    }
    rickshaw.visible = !inWay({ x: rickshaw.position.x, z: rickshaw.position.z, r: 1 })
    for (const mark of landmarks) mark.hidden = mark !== sight?.mark && mark.r > 0.9 && inWay({ x: mark.object.position.x, z: mark.object.position.z, r: mark.r })
  }
  const seaSite = { id: "seaview", shop: { group: seaBoard, middle: new THREE.Vector3(0, 3.1, 0) }, mark: seaMark } as unknown as Site
  const focus: FocusSpot = { amount: 0, centre: new THREE.Vector3(), radius: 8 }
  /** The shop that can be visited, which stands out from the rest. */
  const outlined: Outlined = { object: null, strength: 0 }
  let calling: Site | null = null
  let called = 0
  let pinned: HTMLElement | null = null
  const roof = new THREE.Vector3()
  const pinTo = (element: HTMLElement | null) => {
    pinned = element
  }
  let halted = 0
  let audio: AudioContext | null = null
  const eye = new THREE.Vector3()
  const pointer = new THREE.Vector2()
  const sway = new THREE.Vector2()
  const up = new THREE.Vector3(0, 1, 0)
  const axis = new THREE.Vector3()
  const boardAt = new THREE.Vector3()
  const quarter = new THREE.Quaternion()
  const righting = new THREE.Quaternion()
  const basis = new THREE.Matrix4()

  const knock = (item: Loose, vx: number, vy: number, vz: number) => {
    item.state = "moving"
    item.rest = 0.5
    item.fuse = -1
    item.speed.set(vx, vy, vz)
    const wild = reducedMotion ? 0.2 : 1
    item.spin.set((vz * 0.7 + (Math.random() - 0.5) * 4) * wild, (Math.random() - 0.5) * 5 * wild, -vx * 0.7 * wild)
  }

  const moveLoose = (item: Loose, delta: number) => {
    item.rest = Math.max(0, item.rest - delta)
    const { mesh, half, speed, spin } = item
    if (item.fuse > 0 && item.state === "standing") {
      item.fuse -= delta
      if (item.fuse <= 0) knock(item, Math.sign(item.home.x - rickshaw.position.x) * (1 + Math.random() * 1.5), 2 + Math.random(), 1 + Math.random() * 2)
    }
    if (item.state === "returning") {
      mesh.position.lerp(item.home, 1 - Math.exp(-9 * delta))
      mesh.quaternion.slerp(item.turn, 1 - Math.exp(-9 * delta))
      if (mesh.position.distanceTo(item.home) < 0.01) {
        mesh.position.copy(item.home)
        mesh.quaternion.copy(item.turn)
        item.state = "standing"
      }
      return
    }
    if (item.state !== "moving") return
    speed.y -= GRAVITY * delta
    mesh.position.addScaledVector(speed, delta)
    const turning = spin.length()
    if (turning > 0.001) mesh.quaternion.premultiply(quarter.setFromAxisAngle(axis.copy(spin).normalize(), turning * delta))
    basis.makeRotationFromQuaternion(mesh.quaternion)
    const e = basis.elements
    const floor = 0.06 + Math.abs(e[1]) * half.x + Math.abs(e[5]) * half.y + Math.abs(e[9]) * half.z
    if (mesh.position.y > floor) return
    mesh.position.y = floor
    if (speed.y < 0) speed.y *= speed.y < -2 ? -0.34 : 0
    const grip = Math.exp(-5 * delta)
    speed.x *= grip
    speed.z *= grip
    spin.multiplyScalar(Math.exp(-7 * delta))
    // Tip over onto the nearest broad side.
    const thin = half.z <= half.x && half.z <= half.y ? 2 : half.y <= half.x ? 1 : 0
    axis.set(e[thin * 4], e[thin * 4 + 1], e[thin * 4 + 2])
    if (axis.y < 0) axis.negate()
    const off = axis.angleTo(up)
    quarter.setFromUnitVectors(axis.normalize(), up)
    mesh.quaternion.premultiply(righting.identity().slerp(quarter, 1 - Math.exp(-7 * delta)))
    if (off < 0.01 && speed.lengthSq() < 0.01) {
      item.state = "lying"
      item.rest = 0.8
    }
  }

  const hop = (mark: Landmark, power = 4.5) => {
    if (!reducedMotion) mark.hopSpeed = power
  }
  const honk = () => {
    audio ??= new AudioContext()
    audio.resume().catch(() => {})
    playHorn(audio)
    squashSpeed += 5
    for (const mark of landmarks) if (mark.object.visible && mark.object.position.distanceTo(rickshaw.position) < 15) hop(mark, 2 + Math.random() * 1.8)
  }
  const visit = (stop: StopId | null) => {
    visiting = sites.find(({ id }) => id === stop) ?? null
    if (!visiting) return
    closeUp = visiting
    wanted = seen = 0
  }
  let bound: StopId | null = null
  /** A ride to a shop that was asked for: where to, how fast it goes now and at most, and the wait before it sets off. */
  let trip: { to: number; speed: number; most: number; wait: number; page: number | null; onEnd?: () => void } | null = null
  const endTrip = () => {
    const ended = trip
    trip = bound = null
    ended?.onEnd?.()
  }
  const rideTo = (stop: StopId | null, onEnd?: () => void) => {
    endTrip()
    if (!stop) return
    bound = stop
    trip = { to: path.stopAt(STOPS.indexOf(stop), 0), speed: 0, most: 0, wait: 0.3, page: null, onEnd }
    // It should be standing there on arrival.
    sites.find(({ id }) => id === stop)?.shop.load()
  }
  /** Moves it along by one frame, and the page with it. */
  const onTrip = (delta: number) => {
    if (!trip) return
    trip.wait -= delta
    if (trip.wait > 0) return
    // Somebody scrolls: theirs to decide.
    if (trip.page !== null && Math.abs(window.scrollY - trip.page) > 30) return endTrip()
    const left = trip.to - place0
    // A quick ride: two or three seconds, also from one end of the map to the other.
    trip.most ||= clamp(Math.abs(left) / 1.6, 26, 130)
    trip.speed = Math.min(trip.most, trip.speed + trip.most * 2.4 * delta, Math.sqrt(2 * trip.most * 1.5 * Math.abs(left)) + 0.6)
    const by = trip.speed * delta
    const there = reducedMotion || Math.abs(left) <= by
    place0 = there ? trip.to : place0 + Math.sign(left) * by
    const stops = keys.filter(([, place]) => place === trip!.to)
    const page = there && stops.length ? (stops[0][0] + stops[stops.length - 1][0]) / 2 : pageAt(place0)
    window.scrollTo({ top: page, behavior: "instant" })
    trip.page = window.scrollY
    if (there) endTrip()
  }
  const setWeather = (next: Weather) => {
    seasons.prepare(next)
    weather.set(next, reducedMotion || !shown)
  }
  const lookFrom = (step: number) => {
    wanted = reducedMotion ? Math.round(step) : step
  }
  const setMode = (next: Mode) => {
    if (next === mode) return
    if (next !== "scroll") endTrip()
    if (mode === "drive") {
      astray.set(rickshaw.position.x, rickshaw.position.z)
      stick.set(0, 0)
      drive = 0
      facing = 1
      // Back onto the road at the closest point; the page is scrolled there too.
      let least = Infinity
      for (let s = 0; s < path.length; s += 0.5) {
        const at = path.at(s, spot)
        const gap = Math.hypot(at.x - rickshaw.position.x, at.y - rickshaw.position.z)
        if (gap < least) [least, place0] = [gap, s]
      }
      const at = path.at(place0, spot)
      astray.sub(at)
    }
    mode = next
    hovered = null
    canvas.style.cursor = ""
    canvas.style.touchAction = next === "scroll" ? "" : "none"
    if (nearStop) onNear((nearStop = null))
  }
  const steer = (x: number, y: number) => {
    if (watching) return
    stick.set(x, y)
    if (stick.length() > 1) stick.normalize()
  }
  const canStand = (x: number, z: number) => onLand(x, z, 1)
  /** Moves the rickshaw by the stick or the keys, sliding along whatever is in the way. */
  const driveOn = (delta: number) => {
    const power = stick.length()
    let around = 0
    if (power > 0.08) {
      // The stick is as seen on the screen, so it turns with the view.
      const aim = Math.atan2(-stick.y, stick.x) + hand.at[0]
      around = Math.atan2(Math.sin(aim - turned), Math.cos(aim - turned))
      turned += clamp(around * 6, -3.8, 3.8) * delta
      drive = damp(drive, power * TOP_SPEED * Math.max(0.3, Math.cos(around)), 1.9, delta)
    } else {
      const { gas, brake } = pedal
      // Against the way it rolls, a pedal brakes first. Let go, it rolls out.
      const rate = brake ? 5 : gas * drive < 0 ? 3 : gas ? 1.9 : 2
      drive = damp(drive, brake || !gas ? 0 : gas > 0 ? TOP_SPEED : -BACK_SPEED, rate, delta)
      if (!gas && Math.abs(drive) < 0.05) drive = 0
      // It only turns while it rolls, and backwards the tail goes to that side.
      pedal.turned = damp(pedal.turned, pedal.turn, 9, delta)
      const swing = -pedal.turned * 2.6 * clamp(drive / 3.5, -1, 1)
      turned += swing * delta
      around = swing / 6
    }
    let { x, z } = rickshaw.position
    const [nx, nz] = [x + Math.cos(turned) * drive * delta, z - Math.sin(turned) * drive * delta]
    if (canStand(nx, nz)) [x, z] = [nx, nz]
    else if (canStand(nx, z)) x = nx
    else if (canStand(x, nz)) z = nz
    else drive *= Math.exp(-8 * delta)
    for (const solid of solids) {
      const [dx, dz] = [x - solid.x, z - solid.z]
      const room = solid.r + 0.72
      if (Math.abs(dx) > room || Math.abs(dz) > room) continue
      const gap = Math.hypot(dx, dz) || 0.01
      if (gap >= room) continue
      const into = (-(dx * Math.cos(turned) - dz * Math.sin(turned)) / gap) * (drive < 0 ? -1 : 1)
      if (into > 0.55 && Math.abs(drive) > 5) squashSpeed += 1.4
      if (solid.mark && sheep.includes(solid.mark) && !solid.mark.hop) {
        hop(solid.mark, 4)
        solid.mark.tap?.()
      }
      const [px, pz] = [solid.x + (dx / gap) * room, solid.z + (dz / gap) * room]
      if (canStand(px, pz)) [x, z] = [px, pz]
      drive *= 1 - clamp(into, 0, 1) * Math.min(1, 9 * delta)
    }
    return { x, z, around }
  }

  const step = (delta: number) => {
    if (!layout) return
    clock += delta
    rise(delta)
    const { view, width } = layout
    const driving = mode === "drive"
    let x: number
    let z: number
    let speed: number
    let around: number
    if (driving) {
      ;({ x, z, around } = driveOn(delta))
      speed = drive
      way.set(Math.cos(turned), -Math.sin(turned))
    } else {
      const asked = !!trip
      let before = place0
      onTrip(delta)
      const goal = asked ? place0 : goalAt()
      // After a long jump down the page, arrive instead of racing the whole way.
      if (Math.abs(goal - place0) > 60) before = place0 = goal - Math.sign(goal - place0) * 25
      place0 = asked || reducedMotion ? goal : damp(place0, goal, 4.5, delta)
      speed = (place0 - before) / Math.max(delta, 0.001)
      astray.multiplyScalar(reducedMotion ? 0 : Math.exp(-3 * delta))
      const at = path.at(place0, spot)
      x = at.x + astray.x
      z = at.y + astray.y
      way.copy(heading(place0))
    }
    const push = speed - pace
    pace = damp(pace, speed, 10, delta)
    lean = damp(lean, clamp(push * 0.02, -0.1, 0.1), 8, delta)
    if (driving || pace > 1) facing = 1
    else if (pace < -1) facing = -1
    if (dancing && !reducedMotion && Math.floor(clock * 1.9) !== Math.floor((clock - delta) * 1.9)) squashSpeed += 1.7
    squashSpeed += (-squash * 190 - squashSpeed * 13) * delta
    squash += squashSpeed * delta

    rickshaw.position.set(x, 0.07, z)
    if (!driving) {
      const aim = Math.atan2(-way.y * facing, way.x * facing)
      around = Math.atan2(Math.sin(aim - turned), Math.cos(aim - turned))
      turned += around * (reducedMotion ? 1 : 1 - Math.exp(-7 * delta))
    }
    rolled += speed * facing * delta
    rickshaw.rotation.y = turned
    cab.position.y = reducedMotion ? 0 : Math.sin(clock * 34) * 0.006 + Math.sin(rolled * 5.3) * 0.02 * Math.min(1, Math.abs(pace) / 4)
    cab.rotation.z = reducedMotion ? 0 : lean * facing
    cab.rotation.x = reducedMotion ? 0 : clamp(around! * pace * 0.02, -0.12, 0.12)
    cab.scale.set(1 - squash * 0.25, 1 + squash * 0.4, 1 - squash * 0.25)
    for (const wheel of wheels) wheel.rotation.z = -rolled / wheelSize
    // The headlight's glow.
    dummy.position.set(x + way.x * facing * 1.5, 0.9, z + way.y * facing * 1.5 + 0.2)
    dummy.rotation.set(-PITCH, 0, 0)
    dummy.scale.setScalar(1.5)
    dummy.updateMatrix()
    halos.setMatrixAt(halos.count - 1, dummy.matrix)
    halos.setColorAt(halos.count - 1, tint.setScalar(facing > 0 ? 0.75 : 0.2))
    halos.instanceMatrix.needsUpdate = true
    if (halos.instanceColor) halos.instanceColor.needsUpdate = true

    const tall = canvas.clientHeight
    const aspect = width / Math.max(1, tall)
    const narrow = aspect < 0.95
    const tan = Math.tan((FOV * Math.PI) / 360)
    freed = reducedMotion ? +driving : damp(freed, +driving, 2.4, delta)
    const far = Math.max((narrow ? 17.5 : 32) / (2 * tan * aspect), 34) * (1 + freed * 0.08)
    for (const i of [0, 1, 2]) hand.at[i] = reducedMotion ? hand.to[i] : damp(hand.at[i], hand.to[i], 9, delta)
    // Turned by hand, other parts of the city come into view.
    const turnedBy = Math.min(1, Math.abs(hand.at[0]) + Math.max(0, -hand.at[1]) * 2 + Math.max(0, hand.at[2] - 1) * 3)
    const [back, ahead] = [z - far * 0.75 - 14 - (gaze ? 16 : turnedBy * 14), z + far * 0.45 + 8 + (gaze ? 30 : turnedBy * 30)]

    const moving = Math.abs(speed) > 0.2
    const start = !driving && window.scrollY < 30
    // Nothing between the viewer and the rickshaw while looking into it.
    const aboard = watched?.ride && gaze > 0.3 ? watched : null
    for (const item of loose) {
      const at = item.mesh.position
      item.mesh.visible = at.z > back && at.z < ahead && !(aboard && (at.x - x) * Math.sin(aboard.at[0]) + (at.z - z) * Math.cos(aboard.at[0]) > 0)
      if (!item.mesh.visible) continue
      if (start && item.state === "lying" && item.rest === 0) item.state = "returning"
      if (moving && !start && item.rest === 0 && item.state !== "returning" && at.y < 2.1) {
        const dx = at.x - x
        const dz = at.z - z
        const along = dx * way.x + dz * way.y
        const across = dx * way.y - dz * way.x
        if (Math.abs(along) < 1.4 + Math.abs(speed * delta) && Math.abs(across) < 0.75 + Math.min(0.4, item.half.x)) {
          const force = clamp(Math.abs(pace), 2.5, 10) * Math.sign(speed) * (0.5 + Math.random() * 0.4)
          const aside = Math.sign(across || Math.random() - 0.5) * (1.5 + Math.random() * 2.5)
          knock(item, way.x * force + way.y * aside, 2.6 + Math.abs(force) * 0.35, way.y * force - way.x * aside)
          squashSpeed += 0.5
          for (const other of loose)
            if (other !== item && other.state === "standing" && other.fuse <= 0 && (item.row >= 0 ? other.row === item.row : other.home.distanceTo(item.home) < 1)) other.fuse = 0.05 + other.home.distanceTo(item.home) * 0.06
        }
      }
      moveLoose(item, delta)
    }

    landmarks.forEach((mark, i) => {
      const { object } = mark
      object.visible = object.position.z > back && object.position.z < ahead + 4 && !mark.hidden
      if (!object.visible) return
      if (mark.hopSpeed || mark.hop) {
        mark.hopSpeed -= GRAVITY * delta
        mark.hop += mark.hopSpeed * delta
        if (mark.hop <= 0) mark.hop = mark.hopSpeed = 0
      }
      object.position.y = mark.base + mark.hop + (mark.floats && !reducedMotion ? Math.sin(clock * 1.3 + i) * 0.12 : 0)
      if (mark.floats && !reducedMotion) object.rotation.z = Math.sin(clock * 0.9 + i * 2) * 0.05
    })
    for (const { shop } of sites) shop.alive(reducedMotion ? 0 : clock)
    for (const strip of strips) strip.mesh.visible = strip.to > back && strip.from < ahead

    sea.move(z, reducedMotion ? 0 : clock)
    for (const { fish, x: cx, z: cz, round, late } of shoal) {
      const t = (reducedMotion ? 0 : clock * 0.28) + late
      const [x, at] = [cx + Math.cos(t) * round, cz + Math.sin(t) * round * 1.3]
      // A fish is 0.7 m high: four fifths of it stays under, whatever the waves do.
      fish.position.set(x, sea.surface(x, at) - 0.21, at)
      fish.rotation.y = Math.atan2(-Math.cos(t) * 1.3, -Math.sin(t)) + (reducedMotion ? 0 : Math.sin(clock * 3 + late) * 0.1)
    }
    for (const { bird, x: cx, z: cz, high, round, speed, late, early } of flights) {
      bird.visible = cz > back - 8 && cz < ahead + 8 && (!early || weather.wanted() === "morning")
      if (!bird.visible) continue
      const t = (reducedMotion ? 0 : clock * speed) + late
      bird.position.set(cx + Math.cos(t) * round, high + Math.sin(t * 1.7) * 0.5, cz + Math.sin(t) * round * 0.75)
      // Looking where it goes, and leaning into the turn.
      bird.rotation.set(0, Math.atan2(-Math.sin(t) * speed, Math.cos(t) * 0.75 * speed), speed > 0 ? 0.3 : -0.3)
    }
    const turn = reducedMotion ? 0.2 : clock * 0.16
    fair.wheel.rotation.z = turn
    for (const cabin of fair.cabins) cabin.rotation.z = -turn
    props.near(z, !shown)
    if (!reducedMotion) props.move(clock)

    // The shops, and the one that can be visited from here.
    let near: StopId | null = null
    for (const site of sites) {
      const { shop } = site
      const gap = Math.hypot(shop.group.position.x - x, shop.group.position.z - z)
      if (gap > 75) continue
      shop.load()
      const ring = rings.find(({ id }) => id === site.id)
      if (ring && (!bound || bound === site.id) && Math.hypot(ring.ring.position.x - x, ring.ring.position.z - z) < 4.5 && layout.stops.some((stop) => stop.id === site.id)) {
        near = site.id
        if (shown && !ring.done) {
          ring.done = true
          ring.since = clock
          ring.ring.material = donePaint
          ring.arrow.visible = false
          ring.tick.visible = true
          squashSpeed += 3
        }
      }
    }
    if (!near && !bound && Math.hypot(seaBoard.position.x - x, seaBoard.position.z - z) < 11.5) near = "seaview"
    if (near !== nearStop) onNear((nearStop = near))
    // It jumps up with a white line round it, until it is visited or left behind.
    const caller = visiting || watching ? null : (near === "seaview" ? seaSite : (sites.find(({ id }) => id === near) ?? null))
    if (caller && caller !== calling) {
      calling?.mark.object.scale.setScalar(1)
      calling = caller
      called = 0
      hop(caller.mark, 5.5)
    }
    called = reducedMotion ? +!!caller : damp(called, +!!caller, caller ? 6 : 9, delta)
    if (calling) {
      calling.mark.object.scale.setScalar(1 + called * 0.06)
      outlined.object = calling.shop.group
      outlined.strength = called * (reducedMotion ? 1 : 0.75 + 0.25 * Math.cos(clock * 4.2))
      if (!caller && called < 0.01) {
        calling.mark.object.scale.setScalar(1)
        calling = outlined.object = null
        outlined.strength = 0
      }
    }
    puffs.forEach(({ from, late }, i) => {
      const t = reducedMotion ? late : (clock * 0.28 + late) % 1
      dummy.position.set(from.x + Math.sin(t * 5 + late * 9) * 0.25 + t * 0.5, from.y + t * 2.6, from.z)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.setScalar(Math.sin(t * Math.PI) * (0.2 + t * 0.4) + 0.001)
      dummy.updateMatrix()
      steam.setMatrixAt(i, dummy.matrix)
    })
    steam.instanceMatrix.needsUpdate = true
    pin.visible = driving
    if (driving) pin.position.set(x, 3.5 + Math.sin(clock * 4) * 0.12, z)
    const beat = reducedMotion ? 1 : 1 + Math.sin(clock * 3) * 0.08
    for (const { ring, arrow, tick, done, since } of rings) {
      ring.visible = ring.position.z > back && ring.position.z < ahead
      arrow.visible = ring.visible && !done
      tick.visible = ring.visible && done
      if (!ring.visible) continue
      ring.scale.setScalar(done ? 1 : beat)
      if (reducedMotion) continue
      arrow.position.y = 4 + Math.sin(clock * 3) * 0.2
      arrow.rotation.y = clock * 1.6
      if (!done) continue
      // It springs up with one turn, then sways a little and stays easy to read.
      const t = Math.min(1, (clock - since) / 0.9)
      const spring = 1 - Math.exp(-6 * t) * Math.cos(t * 11)
      tick.scale.setScalar(Math.max(0.01, t < 1 ? spring : 1) * 1.15)
      tick.position.y = 4.1 + Math.sin(clock * 2) * 0.12
      tick.rotation.y = hand.at[0] + (1 - t) ** 3 * Math.PI * 2 + Math.sin(clock * 1.3) * 0.3
    }
    const stopHere = STOPS[clamp(Math.floor(z / SIDE), 0, STOPS.length - 1)]
    const beneath = named.find((item) => Math.hypot(item.x - x, item.z - z) < item.r)?.name ?? NAMES[stopHere]
    if (beneath + stopHere !== placeName) {
      placeName = beneath + stopHere
      onPlace(beneath, stopHere)
    }

    // Light for this stretch of road.
    moodAt(z, "sun", sun.color)
    moodAt(z, "shade", sky.color)
    moodAt(z - 6, "ground", sky.groundColor)
    const fog = scene.fog as THREE.Fog
    moodAt(z - 24, "ground", fog.color).lerp(sky.color, 0.35)
    weather.step(delta, reducedMotion ? 0 : clock)
    const { now } = weather
    sun.color.lerp(now.sun, now.sunMix)
    sun.intensity = 3.5 * now.sunPower
    sky.color.lerp(now.shade, now.shadeMix)
    sky.intensity = 1.5 * now.shadePower
    fog.color.lerp(now.fog, now.fogMix)
    glowPaint.color.setScalar(now.lamps)
    ;(scene.background as THREE.Color).copy(fog.color)

    // Camera: tilted, following the rickshaw down the zigzag.
    sway.x = damp(sway.x, reducedMotion ? 0 : pointer.x, 2.5, delta)
    sway.y = damp(sway.y, reducedMotion ? 0 : pointer.y, 2.5, delta)
    lead.x = damp(lead.x, driving ? way.x * pace * 0.22 : 0, 2, delta)
    lead.y = damp(lead.y, driving ? way.y * pace * 0.22 : 0, 2, delta)
    eye.set(x + lead.x, 1, z + lead.y)
    inside = reducedMotion ? +!!visiting : clamp(inside + (visiting && visiting === closeUp ? delta / 1.2 : -delta), 0, 1)
    if (!visiting && inside === 0) closeUp = null
    const there = inside * inside * (3 - 2 * inside)
    const parking = mode === "scroll" ? sites.find(({ id }) => id === nearStop) : undefined
    halted = reducedMotion ? +!!parking : damp(halted, +!!parking, 2.2, delta)
    if (parking) look.lerp(axis.set(parking.shop.group.position.x - x, 0.6, parking.shop.group.position.z - z).multiplyScalar(0.45), reducedMotion ? 1 : 1 - Math.exp(-3 * delta))
    eye.addScaledVector(look, halted)
    // At the start, far enough to see the Mazar too.
    const home = narrow || driving ? 0 : 1 - THREE.MathUtils.smoothstep(window.scrollY, 0, view * 0.8)
    eye.z += home * 3.6
    let round = 0
    let [pitch, close] = [lerp(PITCH, DRIVE_PITCH, freed), far * (1 + home * 0.1)]
    if (closeUp) {
      // Round the building, one view after another.
      seen = reducedMotion ? wanted : damp(seen, wanted, 5, delta)
      const { group, middle, board } = closeUp.shop
      // With a board, that comes first.
      const at = board ? Math.max(0, seen - 1) : seen
      atBoard = board ? THREE.MathUtils.smoothstep(1 - seen, 0, 1) : 0
      const i = clamp(Math.floor(at), 0, VIEWS.length - 2)
      const t = clamp(at - i, 0, 1)
      const [turn, high, off] = VIEWS[i].map((value, k) => lerp(value, VIEWS[i + 1][k], t * t * (3 - 2 * t)))
      group.localToWorld(axis.copy(middle))
      focus.centre.copy(axis)
      if (board) {
        // A little to the side of it, so the shop shows too.
        board.group.localToWorld(boardAt.copy(board.middle).setX(narrow ? 0 : -2.5))
        focus.centre.lerp(boardAt, atBoard * 0.5)
        axis.lerp(boardAt, atBoard)
      }
      focus.radius = board ? 11 : 8
      eye.lerp(axis, there)
      round = (closeUp.turn + lerp(turn * THREE.MathUtils.DEG2RAD, board?.group.rotation.y ?? 0, atBoard)) * there
      pitch = lerp(pitch, lerp(high, 5, atBoard) * THREE.MathUtils.DEG2RAD, there)
      // Near enough to fill the part of the screen without words.
      const fit = narrow ? Math.max(11 / (2 * tan * aspect), 9.5 / (2 * tan * 0.42)) : Math.max(11.5 / (2 * tan * aspect * 0.5), 10 / (2 * tan))
      const whole = board ? Math.max((board.wide * (narrow ? 1.08 : 1.7)) / (2 * tan * aspect), (board.tall * 1.45) / (2 * tan)) : 0
      close = lerp(far, lerp(fit * off, whole, atBoard), there)
      board?.step(delta, hovered, reducedMotion)
      if (there > 0.35) clearView(round, close, { centre: focus.centre, wide: board ? 15 : 10, mark: closeUp.mark })
      else clearView(0, -99, null)
    } else atBoard = 0
    focus.amount = there
    if (watched) {
      gaze = reducedMotion ? +watching : clamp(gaze + (watching ? delta / 1.1 : -delta / 0.9), 0, 1)
      const { at, to, centre, wide, tall: high } = watched
      for (const i of [0, 1, 2] as const) at[i] = reducedMotion ? to[i] : damp(at[i], to[i], 7, delta)
      const near = gaze * gaze * (3 - 2 * gaze)
      const room = Math.max((high + wide * 0.35) / (2 * tan * (narrow ? 0.66 : 0.8)), wide / (2 * tan * aspect * 0.86), watched.ride ? 0 : 7)
      const away = room * at[2]
      if (gaze > 0.3) clearView(at[0], away + (watched.ride ? 6 : 0))
      else clearView(0, -99)
      if (watched.ride) rickshaw.visible = true
      eye.lerp(centre, near)
      round = at[0] * near
      pitch = lerp(pitch, at[1], near)
      close = lerp(close, away, near)
      focus.amount = near
      focus.centre.copy(centre)
      focus.radius = wide / 2 + 5
      if (!watching && gaze === 0) watched = null
    }
    // As it was turned by hand, except at a shop or a building.
    const free = 1 - Math.max(there, gaze * gaze * (3 - 2 * gaze))
    round += hand.at[0] * free
    pitch += hand.at[1] * free
    close *= lerp(1, hand.at[2], free)
    // It begins low and near the rickshaw, and rises with the city.
    const high = opened && intro < 1 ? THREE.MathUtils.smootherstep(intro, 0, 0.86) : 1
    close *= lerp(0.5, 1, high)
    pitch = lerp(0.26, pitch, high)
    pitch -= sway.y * 0.03
    const yaw = sway.x * 0.07 * (1 - freed) + round - (1 - high) * 0.7
    lens.fov = FOV
    lens.aspect = aspect
    lens.near = watched?.ride ? lerp(2, 0.08, gaze) : 2
    lens.far = far + 130
    lens.position.set(eye.x + Math.sin(yaw) * Math.cos(pitch) * close, eye.y + Math.sin(pitch) * close, eye.z + Math.cos(yaw) * Math.cos(pitch) * close)
    lens.lookAt(lens.position.x - Math.sin(yaw) * Math.cos(pitch), lens.position.y - Math.sin(pitch), lens.position.z - Math.cos(yaw) * Math.cos(pitch))
    skies.forEach(({ box, air, load }, i) => {
      const night = (closeUp?.id ?? stopHere) === "contact" ? 1 : 0
      box.visible = (there > 0 || gaze > 0) && night === i
      if (!box.visible) return
      load()
      air.opacity = Math.max(there, gaze) * (night ? 0.75 : 0.6) * now.skyPower
      air.color.copy(now.sky)
      box.position.copy(lens.position)
    })
    let beside = narrow || driving ? 0 : (dwell.find(({ from, to }) => window.scrollY >= from && window.scrollY <= to)?.side ?? 0)
    // At the beach, look out to sea.
    if (!beside) beside = beachAt(z) * 0.8
    if (watching) beside = 0
    // Make room for the words next to the shop.
    if (closeUp && (visiting || inside > 0.4)) beside = narrow ? 0 : layout.stops.find(({ id }) => id === closeUp?.id)?.free === "right" ? 1 - atBoard : atBoard - 1
    shift = shift === null || reducedMotion ? beside : damp(shift, beside, 2.6, delta)
    lens.setViewOffset(width, tall, -shift * high * width * 0.215, narrow ? view * lerp(-0.03, 0.25, there) : view * 0.1 * atBoard * there, width, tall)
    lens.updateProjectionMatrix()
    if (pinned && calling) {
      // Just over its middle, and never off the screen or under the buttons below.
      lens.updateMatrixWorld()
      calling.shop.group.localToWorld(roof.copy(calling.shop.middle).setY(calling.shop.middle.y + 0.4)).project(lens)
      const [px, py] = [((roof.x + 1) / 2) * width, ((1 - roof.y) / 2) * tall]
      pinned.style.transform = `translate(${clamp(px, 100, width - 100).toFixed(1)}px, ${clamp(py, 90, view - 150).toFixed(1)}px)`
    }
    const beyond = Math.max(0, far * (hand.at[2] - 1))
    fog.near = (far + 12) * lerp(1, now.clear, 1 - there) + beyond
    fog.far = (far + 62) * now.clear + beyond
    const centre = x - (shift * width * 0.215 * 2 * tan * far) / tall
    // The sun swings round with the road, so it always shines on the front of the shops.
    sun.position.set(centre - 27 * Math.cos((z / SIDE - 0.5) * Math.PI), 34 * now.sunHigh, z - 5 + 25)
    fall.group.visible = shown
    if (shown) seasons.step(delta, clock, { x, z }, back, ahead, eye, Math.max(there, watched?.ride ? 0 : gaze * 0.6))
    fall.step(delta, aloft.set(eye.x, 11, eye.z + 4))
    sun.target.position.set(centre, 0, z - 5)
  }

  // --- Pointer --------------------------------------------------------------------------------------------------------
  const ray = new THREE.Raycaster()
  const touching = (event: { clientX: number; clientY: number }) => {
    const cards = closeUp?.shop.board?.cards
    if (watched) return null
    if (inside > 0 && (!cards || !visiting || atBoard < 0.5)) return null
    const r = canvas.getBoundingClientRect()
    ray.setFromCamera(new THREE.Vector2(((event.clientX - r.left) / r.width) * 2 - 1, 1 - ((event.clientY - r.top) / r.height) * 2), lens)
    const targets = inside > 0 ? cards! : [rickshaw, ...seasons.targets(), ...loose.map((item) => item.mesh), ...landmarks.map((mark) => mark.object)].filter((object) => object.visible)
    let found: THREE.Object3D | null = ray.intersectObjects(targets, true)[0]?.object ?? null
    while (found && !targets.includes(found)) found = found.parent
    return found
  }
  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return
    pointer.set((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1)
    const found = touching(event)
    canvas.style.cursor = found ? "pointer" : ""
  }
  const point = (clientX: number, clientY: number) => {
    pointer.set((clientX / window.innerWidth) * 2 - 1, (clientY / window.innerHeight) * 2 - 1)
    hovered = touching({ clientX, clientY })
    return !!hovered
  }
  const press = (clientX: number, clientY: number) => {
    const found = touching({ clientX, clientY })
    if (found) onDesign(found.userData.photo)
  }
  const onClick = (event: MouseEvent) => {
    const found = touching(event)
    if (!found) return
    if (found.userData.honk) {
      squashSpeed += 5
      if (ride()) onRide()
    } else if (found.userData.season !== undefined) seasons.tap(found.userData.season)
    else if (found.userData.loose !== undefined) knock(loose[found.userData.loose], (Math.random() - 0.5) * 4, 6 + Math.random() * 2, (Math.random() - 0.5) * 3)
    else {
      const mark = landmarks[found.userData.mark]
      const site = sites.find((item) => item.mark === mark)
      // The shop it stands in front of has its own tour. Small things just jump.
      if (site && site.id === nearStop) onVisit(site.id)
      else if (mark === seaMark && nearStop === "seaview") onVisit("seaview")
      else if (!lookAt(mark)) {
        hop(mark)
        mark.tap?.()
      }
    }
  }
  canvas.addEventListener("pointermove", onMove)
  canvas.addEventListener("click", onClick)

  const dispose = () => {
    canvas.removeEventListener("pointermove", onMove)
    canvas.removeEventListener("click", onClick)
    lens.clearViewOffset()
    canvas.style.touchAction = ""
    scene.remove(root, ...skies.map(({ box }) => box), sun, sun.target, sky)
    sun.dispose()
    kit.dispose()
    void audio?.close()
  }
  return { open, isOpen: () => opened, isSettled: () => settled, step, setLayout, honk, wheel, dance, visit, look: lookFrom, point, press, orbit, aim, lookAway, pinTo, outlined, focus, setMode, steer, scrollHere, rideTo, setWeather, dispose }
}
