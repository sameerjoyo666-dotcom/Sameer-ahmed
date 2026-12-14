"use client"

import * as React from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import * as THREE from "three"
import {
  PAD,
  RIVER_WIDTH,
  TREES,
  paintLand,
  riverX,
  seeded,
  type Land,
} from "@/components/sheep-map-land"

export type SheepMode = "idle" | "graze" | "walk" | "jump"

export interface SheepTag {
  name: string
  work: string
  /** Added by the visitor. */
  isNew?: boolean
}

export interface SelectedSheep {
  id: number
  tag: SheepTag
  mode: SheepMode
}

/** Where the selected sheep is on the stage, in pixels. */
export interface SheepBox {
  x: number
  y: number
  size: number
}

export interface FarmHandle {
  add: () => void
  /** Grows a sheep where the visitor drew, in stage pixels. False when that is not on the land. */
  addAt: (x: number, y: number) => boolean
  act: (mode: SheepMode) => void
  turn: (direction: 1 | -1) => void
  copy: () => void
  remove: () => void
  select: (id: number | null) => void
  regrow: () => void
}

interface FarmCallbacks {
  onSelect: (sheep: SelectedSheep | null) => void
  onCount: (count: number) => void
  /** Called every frame while a sheep is selected. Not for React state. */
  onBox: (box: SheepBox) => void
  /** A loop being drawn on the grass, in stage pixels. Null when it ends. */
  onDraw: (points: [number, number][] | null) => void
}

interface SceneProps extends FarmCallbacks {
  tags: SheepTag[]
  newTag: SheepTag
  land: Land
  /** 1 is normal speed. */
  speed: number
  reducedMotion: boolean
  /** Smaller pictures, for phones and tablets. */
  light: boolean
  /** The browser took the graphics memory back. */
  onLost: () => void
  handleRef: React.RefObject<FarmHandle | null>
}

const MAX_SHEEP = 24

const PITCH = THREE.MathUtils.degToRad(51)
const FOV = 27
const PUFFS = 30
const WOOL = PUFFS + 4
const DARK = 5
const GRAVITY = 30
/** How long the grass takes to come back, in seconds. */
const REGROW = 50
/** Squares of the eaten-grass map per metre. */
const CELLS = 5
const DWELL = 0.09
/** How long a sheep keeps doing what it was told before it wanders off again. */
const OBEY = 9

const { damp, clamp, lerp } = THREE.MathUtils

const landVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec2 vAt;
  void main() {
    vUv = uv;
    vAt = position.xz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const landFragment = /* glsl */ `
  uniform sampler2D paint;
  uniform sampler2D mask;
  uniform sampler2D eaten;
  uniform float time;
  uniform vec2 inner;
  uniform vec2 halfSize;
  varying vec2 vUv;
  varying vec2 vAt;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }

  void main() {
    vec4 m = texture2D(mask, vUv);
    // A frayed edge: metres inside the outline, roughened by blades of grass.
    vec2 gap = halfSize - abs(vAt);
    float ragged = noise(vAt * 1.1) * 0.5 + noise(vAt * 7.0) * 0.75 + noise(vAt * 17.0) * 0.7;
    float inside = min(gap.x, gap.y) + 0.55 - ragged * 0.95;
    float soft = max(fwidth(inside) * 0.7, 0.03);
    float alpha = smoothstep(-soft, soft, inside);
    if (alpha < 0.01) discard;
    vec3 color = texture2D(paint, vUv).rgb;

    // Bare soil shows through in tufts rather than as a clean circle.
    float e = texture2D(eaten, (vUv - 0.5) / inner + 0.5).r;
    float tufts = noise(vAt * 5.0) * 0.6 + noise(vAt * 13.0) * 0.4;
    float bare = smoothstep(0.3, 0.75, e + (tufts - 0.5) * 0.55 * step(0.02, e)) * (1.0 - m.b);
    vec3 soil = mix(vec3(0.46, 0.31, 0.14), vec3(0.62, 0.45, 0.22), tufts);
    color = mix(color, soil, bare * 0.82);

    // Light sliding down the river.
    float glint = noise(vec2(vAt.x * 3.2, vAt.y * 0.55 - time * 0.9));
    float ripple = noise(vec2(vAt.x * 6.0 + 9.0, vAt.y * 1.1 - time * 1.5));
    color += vec3(0.16, 0.24, 0.3) * smoothstep(0.66, 0.9, glint * 0.65 + ripple * 0.35) * m.g;

    gl_FragColor = vec4(color, alpha);
    #include <colorspace_fragment>
  }
`

const shadowVertex = /* glsl */ `
  attribute float strength;
  varying vec2 vUv;
  varying float vStrength;
  varying vec2 vAt;
  void main() {
    vUv = uv * 2.0 - 1.0;
    vAt = (instanceMatrix * vec4(position, 1.0)).xz;
    vStrength = strength;
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  }
`
const shadowFragment = /* glsl */ `
  uniform vec2 halfSize;
  varying vec2 vUv;
  varying float vStrength;
  varying vec2 vAt;
  void main() {
    float d = length(vUv);
    vec2 gap = halfSize - abs(vAt);
    float onLand = smoothstep(-0.2, 0.5, min(gap.x, gap.y));
    gl_FragColor = vec4(0.04, 0.10, 0.03, (1.0 - smoothstep(0.35, 1.0, d)) * vStrength * onLand);
  }
`

/** Evenly spread directions, used for wool, leaves and clouds. */
function spread(count: number) {
  const golden = Math.PI * (3 - Math.sqrt(5))
  return Array.from({ length: count }, (_, i) => {
    const y = 1 - ((i + 0.5) / count) * 2
    const r = Math.sqrt(1 - y * y)
    return new THREE.Vector3(Math.cos(golden * i) * r, y, Math.sin(golden * i) * r)
  })
}

interface Part {
  at: THREE.Vector3
  size: THREE.Vector3
  /** Share of the grow-in to wait, so the sheep fills in from tail to head. */
  order: number
}

const random = seeded(23)
const part = (x: number, y: number, z: number, sx: number, sy = sx, sz = sx): Part => ({
  at: new THREE.Vector3(x, y, z),
  size: new THREE.Vector3(sx, sy, sz),
  order: clamp((z + 1) / 2.1, 0, 1),
})

// A sheep faces +z and is about two metres long.
const WOOL_PARTS: Part[] = [
  part(0, 0.98, -0.05, 0.69, 0.62, 0.92),
  ...spread(PUFFS).map((d) =>
    part(
      d.x * 0.5 + (random() - 0.5) * 0.12,
      0.98 + d.y * 0.44 + (random() - 0.5) * 0.1,
      -0.05 + d.z * 0.74 + (random() - 0.5) * 0.14,
      0.3 + random() * 0.14
    )
  ),
  part(0, 1.06, -1.02, 0.17),
  // The last two are the tuft on the head, and follow it.
  part(0, 0.3, -0.02, 0.2, 0.17, 0.2),
  part(0, 0.24, -0.2, 0.22, 0.2, 0.2),
]
const LEGS: [number, number][] = [
  [0.3, 0.45],
  [-0.3, 0.45],
  [0.3, -0.5],
  [-0.3, -0.5],
]

interface Sheep {
  id: number
  tag: SheepTag
  x: number
  z: number
  size: number
  heading: number
  /** Where it wants to face. */
  aim: number
  speed: number
  mode: Exclude<SheepMode, "jump">
  left: number
  stride: number
  /** 0 is head up, 1 is mouth in the grass. */
  nod: number
  height: number
  rise: number
  jumping: boolean
  /** Waiting in a crouch before take-off. */
  crouch: number
  squash: number
  squashSpeed: number
  age: number
  grows: boolean
  leaving: boolean
  shrink: number
  seed: number
  held: boolean
}

interface EngineOptions {
  root: THREE.Group
  lens: THREE.PerspectiveCamera
  gl: THREE.WebGLRenderer
  land: Land
  tags: SheepTag[]
  newTag: SheepTag
  reducedMotion: boolean
  light: boolean
  callbacks: () => FarmCallbacks & { speed: number }
}

function createFarm({ root, lens, gl, land, tags, newTag, reducedMotion, light, callbacks }: EngineOptions) {
  const canvas = gl.domElement
  const { width: W, depth: D } = land
  const trash: { dispose: () => void }[] = []
  const keep = <T extends { dispose: () => void }>(item: T) => {
    trash.push(item)
    return item
  }

  // --- Land ------------------------------------------------------------------
  const painted = paintLand(land, light ? 0.55 : 1)
  const toTexture = (source: HTMLCanvasElement) => {
    const texture = keep(new THREE.CanvasTexture(source))
    texture.anisotropy = light ? 4 : 8
    // Once it is on the graphics card, the drawing itself only takes up memory.
    texture.onUpdate = () => {
      source.width = source.height = 0
    }
    return texture
  }
  const paint = toTexture(painted.color)
  paint.colorSpace = THREE.SRGBColorSpace
  const cols = Math.round(W * CELLS)
  const rows = Math.round(D * CELLS)
  /** How bare each square is, 0–1. */
  const bare = new Float32Array(cols * rows)
  const bytes = new Uint8Array(cols * rows)
  const eaten = keep(new THREE.DataTexture(bytes, cols, rows, THREE.RedFormat))
  eaten.magFilter = eaten.minFilter = THREE.LinearFilter
  eaten.unpackAlignment = 1
  eaten.needsUpdate = true

  const ground = new THREE.Mesh(
    keep(new THREE.PlaneGeometry(W * (1 + PAD * 2), D * (1 + PAD * 2)).rotateX(-Math.PI / 2)),
    keep(
      new THREE.ShaderMaterial({
        vertexShader: landVertex,
        fragmentShader: landFragment,
        transparent: true,
        uniforms: {
          paint: { value: paint },
          mask: { value: toTexture(painted.mask) },
          eaten: { value: eaten },
          time: { value: 0 },
          halfSize: { value: new THREE.Vector2(W / 2, D / 2) },
          inner: { value: new THREE.Vector2(1 / (1 + PAD * 2), 1 / (1 + PAD * 2)) },
        },
      })
    )
  )
  root.add(ground)

  // --- Solid things ------------------------------------------------------------
  const ball = keep(new THREE.SphereGeometry(1, light ? 10 : 14, light ? 7 : 10))
  const dummy = new THREE.Object3D()
  const tint = new THREE.Color()
  const solid = (count: number) => {
    const mesh = new THREE.InstancedMesh(ball, keep(new THREE.MeshLambertMaterial()), count)
    mesh.frustumCulled = false
    root.add(mesh)
    keep(mesh)
    return mesh
  }
  const put = (mesh: THREE.InstancedMesh, i: number, at: THREE.Vector3, size: THREE.Vector3) => {
    dummy.position.copy(at)
    dummy.rotation.set(0, 0, 0)
    dummy.scale.copy(size)
    dummy.updateMatrix()
    mesh.setMatrixAt(i, dummy.matrix)
  }

  const treeScale = Math.min(1, W / 30)
  const trees = TREES.map((tree) => ({
    ...tree,
    x: (tree.u - 0.5) * W,
    z: (tree.v - 0.5) * D,
    size: tree.size * lerp(0.75, 1, treeScale),
  }))
  const LEAVES = 40
  const crowns = solid(trees.length * (LEAVES + 2))
  const at = new THREE.Vector3()
  const size = new THREE.Vector3()
  trees.forEach((tree, t) => {
    const first = t * (LEAVES + 2)
    const base = tree.pink ? "#e07fa8" : "#4c9a2e"
    put(crowns, first, at.set(tree.x, 0.45 * tree.size, tree.z), size.set(0.17, 0.75, 0.17).multiplyScalar(tree.size))
    crowns.setColorAt(first, tint.set("#5a3a22"))
    const middle = 1.75 * tree.size
    put(crowns, first + 1, at.set(tree.x, middle, tree.z), size.setScalar(1.05 * tree.size))
    crowns.setColorAt(first + 1, tint.set(base))
    spread(LEAVES).forEach((d, i) => {
      at.set(d.x + (random() - 0.5) * 0.3, d.y + (random() - 0.5) * 0.3, d.z + (random() - 0.5) * 0.3)
      at.multiplyScalar((0.84 + random() * 0.14) * tree.size)
      put(crowns, first + 2 + i, at.add(size.set(tree.x, middle, tree.z)), size.setScalar((0.26 + random() * 0.24) * tree.size))
      crowns.setColorAt(first + 2 + i, tint.set(base).multiplyScalar(0.9 + random() * 0.25))
    })
  })

  const CLOUD = 22
  const clouds = [
    { x: W * 0.13, z: -D / 2 - 1.2, y: 3.4, size: 1, sway: 0 },
    { x: -W * 0.47, z: -D / 2 - 0.6, y: 3.2, size: 0.42, sway: 2 },
  ]
  const puffs = spread(CLOUD).map((d) => ({
    at: new THREE.Vector3(d.x * 2.1, d.y * 0.5 + Math.abs(d.y) * 0.2, d.z * 0.8),
    size: 0.5 + random() * 0.45 * (1 - Math.abs(d.x) * 0.6),
  }))
  const cloudMesh = solid(clouds.length * CLOUD)

  const wool = solid(MAX_SHEEP * WOOL)
  const dark = solid(MAX_SHEEP * (DARK + 2))
  for (let s = 0; s < MAX_SHEEP; s += 1) {
    for (let i = 0; i < WOOL; i += 1) wool.setColorAt(s * WOOL + i, tint.set("#fbf4e8"))
    for (let i = 0; i < DARK + 2; i += 1) {
      dark.setColorAt(s * (DARK + 2) + i, tint.set(i < DARK ? "#2b2023" : "#8f5a5c"))
    }
  }

  // Soft contact shadows, all leaning away from the same light.
  const shadowCount = trees.length + clouds.length + MAX_SHEEP
  const flat = keep(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2))
  const strengths = new THREE.InstancedBufferAttribute(new Float32Array(shadowCount), 1)
  flat.setAttribute("strength", strengths)
  const shadows = keep(
    new THREE.InstancedMesh(
      flat,
      keep(
        new THREE.ShaderMaterial({
          vertexShader: shadowVertex,
          fragmentShader: shadowFragment,
          uniforms: { halfSize: { value: new THREE.Vector2(W / 2, D / 2) } },
          transparent: true,
          depthWrite: false,
        })
      ),
      shadowCount
    )
  )
  shadows.frustumCulled = false
  shadows.renderOrder = 1
  root.add(shadows)
  const shade = (i: number, x: number, z: number, wide: number, deep: number, strength: number, turn = 0) => {
    dummy.position.set(x, 0.02 + i * 0.0004, z)
    dummy.rotation.set(0, turn, 0)
    dummy.scale.set(Math.max(wide, 0.0001), 1, Math.max(deep, 0.0001))
    dummy.updateMatrix()
    shadows.setMatrixAt(i, dummy.matrix)
    strengths.setX(i, strength)
  }
  trees.forEach((tree, i) =>
    shade(i, tree.x + 1.1 * tree.size, tree.z + 0.25 * tree.size, 1.9 * tree.size, 1.35 * tree.size, 0.5)
  )

  const sun = new THREE.DirectionalLight("#fff0d8", 1.75)
  sun.position.set(-7, 11, 5)
  const sky = new THREE.HemisphereLight("#ffffff", "#a79bdc", 2.15)
  root.add(sun, sky)

  // --- Where sheep can stand -----------------------------------------------------
  const EDGE = 1.5
  const bank = RIVER_WIDTH / 2 + 1.05
  const settle = (sheep: { x: number; z: number }) => {
    sheep.z = clamp(sheep.z, -D / 2 + EDGE, D / 2 - EDGE)
    const river = riverX(land, sheep.z)
    const leftBank = river - bank
    // The strip left of the river can be too thin to stand on.
    const goLeft = sheep.x < river && leftBank > -W / 2 + EDGE
    sheep.x = goLeft
      ? clamp(sheep.x, -W / 2 + EDGE, leftBank)
      : clamp(sheep.x, river + bank, W / 2 - EDGE)
    for (const tree of trees) {
      const dx = sheep.x - tree.x
      const dz = sheep.z - tree.z
      const gap = 1.15 * tree.size + 0.9
      const far = Math.hypot(dx, dz)
      if (far < gap && far > 0.001) {
        sheep.x = clamp(tree.x + (dx / far) * gap, -W / 2 + EDGE, W / 2 - EDGE)
        sheep.z = clamp(tree.z + (dz / far) * gap, -D / 2 + EDGE, D / 2 - EDGE)
      }
    }
  }
  const onLand = (x: number, z: number) => Math.abs(x) < W / 2 && Math.abs(z) < D / 2

  // --- The flock --------------------------------------------------------------------
  const flock: Sheep[] = []
  let nextId = 0
  let selected: Sheep | null = null
  let reported = ""
  const turnRange = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle))

  const report = () => {
    const mode: SheepMode | "" = selected ? (selected.jumping ? "jump" : selected.mode) : ""
    const key = selected ? `${selected.id}:${mode}` : ""
    if (key === reported) return
    reported = key
    callbacks().onSelect(selected && mode ? { id: selected.id, tag: selected.tag, mode } : null)
  }
  const choose = (sheep: Sheep | null) => {
    selected = sheep
    report()
  }
  const here = () => flock.filter((sheep) => !sheep.leaving).length

  const create = (tag: SheepTag, x: number, z: number, arrive: "there" | "drop" | "grow") => {
    if (flock.length >= MAX_SHEEP) return null
    const sheep: Sheep = {
      id: nextId,
      tag,
      x,
      z,
      size: 0.92 + Math.random() * 0.22,
      heading: Math.random() * Math.PI * 2,
      aim: 0,
      speed: 0,
      mode: Math.random() < 0.45 ? "walk" : Math.random() < 0.7 ? "graze" : "idle",
      left: 1 + Math.random() * 5,
      stride: Math.random() * 6,
      nod: 0,
      height: arrive === "drop" && !reducedMotion ? 7 : 0,
      rise: 0,
      jumping: false,
      crouch: 0,
      squash: 1,
      squashSpeed: 0,
      age: arrive === "grow" && !reducedMotion ? 0 : 10,
      grows: arrive === "grow",
      leaving: false,
      shrink: 1,
      seed: Math.random() * 100,
      held: false,
    }
    sheep.aim = sheep.heading
    if (arrive !== "there") {
      // Face the visitor, and stay put long enough to be seen.
      sheep.heading = sheep.aim = -0.9 + Math.random() * 1.8
      sheep.mode = "idle"
      sheep.left = 2.4
    }
    settle(sheep)
    nextId += 1
    flock.push(sheep)
    if (arrive !== "there") callbacks().onCount(here())
    return sheep
  }

  // Start spread out: each sheep takes the emptiest of a few random places.
  for (const tag of tags) {
    let best = { x: 0, z: 0 }
    let bestGap = -1
    for (let i = 0; i < 14; i += 1) {
      const spot = { x: (Math.random() - 0.5) * W, z: (Math.random() - 0.5) * D }
      settle(spot)
      const gap = Math.min(99, ...flock.map((other) => Math.hypot(other.x - spot.x, other.z - spot.z)))
      if (gap > bestGap) {
        best = spot
        bestGap = gap
      }
    }
    create(tag, best.x, best.z, "there")
  }

  const jump = (sheep: Sheep) => {
    // Already on its way up: more presses are ignored instead of queued.
    if (sheep.jumping || sheep.height > 0 || reducedMotion) return
    sheep.jumping = true
    sheep.crouch = 0.11
  }

  const think = (sheep: Sheep) => {
    const roll = Math.random()
    if (reducedMotion) sheep.mode = roll < 0.6 ? "graze" : "idle"
    else if (sheep.mode === "walk") sheep.mode = roll < 0.75 ? "graze" : "idle"
    else sheep.mode = roll < 0.75 ? "walk" : sheep.mode === "graze" ? "idle" : "graze"
    sheep.left =
      sheep.mode === "walk" ? 3 + Math.random() * 4 : sheep.mode === "graze" ? 4 + Math.random() * 5 : 1.5 + Math.random() * 2
    if (sheep.mode === "walk") sheep.aim = sheep.heading + (Math.random() - 0.5) * 2.4
  }

  const steer = (sheep: Sheep, delta: number) => {
    sheep.aim += (Math.random() - 0.5) * 3 * delta
    let x = Math.sin(sheep.aim)
    let z = Math.cos(sheep.aim)
    let near = 0
    let middleX = 0
    let middleZ = 0
    for (const other of flock) {
      if (other === sheep || other.leaving) continue
      const dx = sheep.x - other.x
      const dz = sheep.z - other.z
      const far = Math.hypot(dx, dz) || 0.01
      if (far < 3.2) {
        const push = ((3.2 - far) / 3.2) * 1.7
        x += (dx / far) * push
        z += (dz / far) * push
      } else if (far < 8) {
        near += 1
        middleX -= dx
        middleZ -= dz
        if (other.mode === "walk") {
          x += Math.sin(other.heading) * 0.05
          z += Math.cos(other.heading) * 0.05
        }
      }
    }
    if (near) {
      x += (middleX / near) * 0.02
      z += (middleZ / near) * 0.02
    }
    const pushFrom = (gap: number) => clamp((2.6 - gap) / 2.6, 0, 1) * 2.4
    x += pushFrom(sheep.x + W / 2 - EDGE) - pushFrom(W / 2 - EDGE - sheep.x)
    z += pushFrom(sheep.z + D / 2 - EDGE) - pushFrom(D / 2 - EDGE - sheep.z)
    const fromRiver = sheep.x - riverX(land, sheep.z)
    x += Math.sign(fromRiver) * pushFrom(Math.abs(fromRiver) - bank)
    for (const tree of trees) {
      const dx = sheep.x - tree.x
      const dz = sheep.z - tree.z
      const far = Math.hypot(dx, dz) || 0.01
      const push = pushFrom(far - 1.15 * tree.size - 0.9)
      x += (dx / far) * push
      z += (dz / far) * push
    }
    const want = Math.atan2(x, z)
    // Keep going the way it was pushed, so it does not walk back into the edge.
    sheep.aim += turnRange(want - sheep.aim) * Math.min(1, delta * 1.6)
    return want
  }

  const eat = (sheep: Sheep, delta: number) => {
    const mouthX = sheep.x + Math.sin(sheep.heading) * 1.3 * sheep.size
    const mouthZ = sheep.z + Math.cos(sheep.heading) * 1.3 * sheep.size
    const reach = 1.15
    const col = (mouthX / W + 0.5) * cols
    const row = (mouthZ / D + 0.5) * rows
    const r = reach * CELLS
    for (let j = Math.max(0, Math.floor(row - r)); j <= Math.min(rows - 1, row + r); j += 1) {
      for (let i = Math.max(0, Math.floor(col - r)); i <= Math.min(cols - 1, col + r); i += 1) {
        const far = Math.hypot(i + 0.5 - col, j + 0.5 - row) / r
        if (far >= 1) continue
        const k = j * cols + i
        bare[k] = Math.min(1, bare[k] + (1 - far * far) * delta * 0.5)
      }
    }
  }

  // --- Frame by frame ------------------------------------------------------------------
  let clock = 0
  let regrowing = 0
  let hidden = 0
  const wiggle = new THREE.Object3D()
  const piece = new THREE.Object3D()
  const joined = new THREE.Matrix4()
  const ease = (t: number) => {
    const x = clamp(t, 0, 1) - 1
    return 1 + 2.4 * x * x * x + 1.4 * x * x
  }

  const move = (sheep: Sheep, delta: number, quick: number) => {
    sheep.age += delta
    if (sheep.leaving) sheep.shrink = reducedMotion ? 0 : Math.max(0, sheep.shrink - delta * 5)

    const grounded = sheep.height === 0 && sheep.crouch === 0 && !sheep.held
    const grown = sheep.age > 0.85
    if (grounded && grown && !sheep.leaving) {
      sheep.left -= quick
      if (sheep.left <= 0) think(sheep)
    }
    const walking = sheep.mode === "walk" && grounded && grown && !reducedMotion
    const want = walking ? steer(sheep, quick) : sheep.aim
    const gap = turnRange(want - sheep.heading)
    const rate = walking ? quick * 2.2 : delta * 7
    sheep.heading = turnRange(sheep.heading + (reducedMotion ? gap : gap * Math.min(1, rate)))
    sheep.speed = damp(sheep.speed, walking ? 1.35 * (1 - Math.min(0.7, Math.abs(gap) * 0.4)) : 0, 6, delta)
    sheep.x += Math.sin(sheep.heading) * sheep.speed * quick
    sheep.z += Math.cos(sheep.heading) * sheep.speed * quick
    sheep.stride += sheep.speed * quick * 5.2

    const eating = sheep.mode === "graze" && grounded && grown && !sheep.leaving
    sheep.nod = reducedMotion ? Number(eating) : damp(sheep.nod, Number(eating), 6, delta)
    if (eating && sheep.nod > 0.8) eat(sheep, quick)

    // Jumping, falling and landing
    if (sheep.crouch > 0) {
      sheep.crouch = Math.max(0, sheep.crouch - delta)
      sheep.squashSpeed -= delta * 60
      if (sheep.crouch === 0) sheep.rise = 9.2
    }
    if (sheep.held) {
      sheep.height = reducedMotion ? 0.6 : damp(sheep.height, 1.1, 12, delta)
      sheep.rise = 0
    } else if (sheep.rise !== 0 || sheep.height > 0) {
      sheep.rise -= GRAVITY * delta
      sheep.height += sheep.rise * delta
      if (sheep.height <= 0) {
        const hit = -sheep.rise
        sheep.height = 0
        sheep.jumping = false
        if (reducedMotion) sheep.rise = 0
        else {
          sheep.squashSpeed -= hit * 0.62
          sheep.rise = hit > 5 ? hit * 0.26 : 0
        }
      }
    }
    if (reducedMotion) sheep.squash = 1
    else {
      const stretch = 1 + Math.min(0.22, Math.abs(sheep.rise) * 0.016)
      sheep.squashSpeed += ((stretch - sheep.squash) * 300 - sheep.squashSpeed * 15) * delta
      sheep.squash = clamp(sheep.squash + sheep.squashSpeed * delta, 0.55, 1.4)
    }
  }

  /** Sheep never overlap, whatever they are doing. */
  const unpile = (delta: number) => {
    for (let i = 0; i < flock.length; i += 1) {
      for (let j = i + 1; j < flock.length; j += 1) {
        const a = flock[i]
        const b = flock[j]
        if (a.held || b.held || a.leaving || b.leaving) continue
        const dx = b.x - a.x || 0.01
        const dz = b.z - a.z
        const far = Math.hypot(dx, dz) || 0.01
        const gap = 1.05 * (a.size + b.size)
        if (far >= gap) continue
        const push = (gap - far) * (reducedMotion ? 0.5 : Math.min(0.5, delta * 4))
        a.x -= (dx / far) * push
        a.z -= (dz / far) * push
        b.x += (dx / far) * push
        b.z += (dz / far) * push
      }
    }
    flock.forEach((sheep) => sheep.held || settle(sheep))
  }

  const draw = (sheep: Sheep, slot: number) => {
    const breathe = reducedMotion ? 0 : Math.sin(clock * 2.2 + sheep.seed) * 0.008
    const step = reducedMotion ? 0 : Math.min(1, sheep.speed)
    const s = sheep.size * sheep.shrink
    const tall = sheep.squash + breathe
    const wide = 1 / Math.sqrt(sheep.squash)
    wiggle.position.set(sheep.x, sheep.height + Math.abs(Math.sin(sheep.stride)) * 0.07 * step, sheep.z)
    wiggle.rotation.set(0, sheep.heading, Math.sin(sheep.stride) * 0.045 * step, "YXZ")
    wiggle.scale.set(s * wide, s * tall, s * wide)
    wiggle.updateMatrix()

    const chew = reducedMotion ? 0 : Math.sin(clock * 7 + sheep.seed) * sheep.nod
    const glance = reducedMotion ? 0 : Math.sin(clock * 0.7 + sheep.seed) * 0.12 * (1 - sheep.nod)
    const headX = glance
    const headY = lerp(1.16, 0.4, sheep.nod) + chew * 0.05
    const headZ = lerp(1.02, 1.16, sheep.nod)
    const grow = (order: number) => (sheep.grows && sheep.age < 2 ? ease((sheep.age - order * 0.5) / 0.28) : 1)
    const place = (mesh: THREE.InstancedMesh, i: number, x: number, y: number, z: number, scale: THREE.Vector3, g: number, tilt = 0, roll = 0) => {
      piece.position.set(x, y, z)
      piece.rotation.set(tilt, 0, roll)
      piece.scale.copy(scale).multiplyScalar(Math.max(0.0001, g))
      piece.updateMatrix()
      mesh.setMatrixAt(i, joined.multiplyMatrices(wiggle.matrix, piece.matrix))
    }

    WOOL_PARTS.forEach((p, i) => {
      const onHead = i >= WOOL - 2
      place(
        wool,
        slot * WOOL + i,
        p.at.x + (onHead ? headX : 0),
        p.at.y + (onHead ? headY : 0),
        p.at.z + (onHead ? headZ : 0),
        p.size,
        grow(onHead ? 0.95 : p.order)
      )
    })
    const first = slot * (DARK + 2)
    LEGS.forEach(([x, z], i) => {
      const swing = Math.sin(sheep.stride + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.2 * step
      place(dark, first + i, x, 0.28, z + swing, size.set(0.085, 0.34, 0.085), grow((z + 1) / 2.1), -swing * 1.2)
    })
    const tilt = lerp(0.5, 1.05, sheep.nod)
    place(dark, first + 4, headX, headY, headZ + 0.14, size.set(0.2, 0.22, 0.35), grow(1), tilt)
    for (const side of [0, 1]) {
      const k = side ? 1 : -1
      place(dark, first + 5 + side, headX + k * 0.27, headY + 0.1, headZ - 0.04, size.set(0.16, 0.06, 0.09), grow(1), 0, -k * 0.35)
    }

    const lift = 1 / (1 + sheep.height * 0.35)
    const seen = sheep.grows ? clamp(sheep.age / 0.8, 0, 1) : 1
    shade(
      trees.length + clouds.length + slot,
      sheep.x + (0.5 + sheep.height * 0.3) * s,
      sheep.z + 0.1 * s,
      1.4 * s * (1 + sheep.height * 0.08),
      1.05 * s * (1 + sheep.height * 0.08),
      0.55 * lift * seen * sheep.shrink
    )
  }

  const corner = new THREE.Vector3()
  let fittedTo = ""
  /** Backs the camera off until the whole map, its trees and the cloud are in view. */
  const fit = () => {
    const key = `${canvas.clientWidth}x${canvas.clientHeight}`
    if (key === fittedTo || !canvas.clientHeight) return
    fittedTo = key
    lens.aspect = canvas.clientWidth / canvas.clientHeight
    lens.fov = FOV
    lens.updateProjectionMatrix()
    for (let far = 24; far < 160; far += 0.5) {
      lens.position.set(0, Math.sin(PITCH) * far, Math.cos(PITCH) * far + 0.6)
      lens.lookAt(0, 0.6, 0)
      lens.updateMatrixWorld()
      const fits = [-1, 1].every((x) =>
        [
          [0, D / 2 + 0.9],
          [3.6, -D / 2 - 1],
        ].every(([y, z]) => {
          corner.set(x * (W / 2 + 0.7), y, z).project(lens)
          return Math.abs(corner.x) < 0.99 && Math.abs(corner.y) < 0.99
        })
      )
      if (fits) break
    }
  }

  const toStage = (x: number, y: number, z: number) => {
    corner.set(x, y, z).project(lens)
    return { x: ((corner.x + 1) / 2) * canvas.clientWidth, y: ((1 - corner.y) / 2) * canvas.clientHeight }
  }

  let uploadIn = 0
  const refreshGrass = (delta: number) => {
    uploadIn -= delta
    if (uploadIn > 0) return
    const passed = 0.07 - uploadIn
    uploadIn = 0.07
    if (reducedMotion && regrowing) {
      bare.fill(0)
      regrowing = 0
    }
    const fade = regrowing > 0 ? Math.exp(-passed * 6) : 1
    const grow = passed / REGROW
    for (let i = 0; i < bare.length; i += 1) {
      if (bare[i] > 0) bare[i] = Math.max(0, bare[i] * fade - grow)
      bytes[i] = bare[i] * 255
    }
    regrowing = Math.max(0, regrowing - passed)
    eaten.needsUpdate = true
  }

  const step = (delta: number) => {
    const { speed, onBox } = callbacks()
    fit()
    const quick = delta * speed
    clock += quick
    look(delta)
    flock.forEach((sheep) => move(sheep, delta, quick))
    unpile(delta)
    for (let i = flock.length - 1; i >= 0; i -= 1) if (flock[i].shrink <= 0) flock.splice(i, 1)
    flock.forEach(draw)
    // Park the slots that were used last frame and are not now.
    for (let slot = flock.length; slot < hidden; slot += 1) {
      joined.makeScale(0, 0, 0)
      for (let i = 0; i < WOOL; i += 1) wool.setMatrixAt(slot * WOOL + i, joined)
      for (let i = 0; i < DARK + 2; i += 1) dark.setMatrixAt(slot * (DARK + 2) + i, joined)
      shade(trees.length + clouds.length + slot, 0, 0, 0, 0, 0)
    }
    hidden = flock.length
    wool.count = flock.length * WOOL
    dark.count = flock.length * (DARK + 2)

    clouds.forEach((cloud, c) => {
      const x = cloud.x + (reducedMotion ? 0 : Math.sin(clock * 0.07 + cloud.sway) * W * 0.06)
      puffs.forEach((puff, i) => {
        at.copy(puff.at).multiplyScalar(cloud.size)
        at.x += x
        at.y += cloud.y
        at.z += cloud.z
        put(cloudMesh, c * CLOUD + i, at, size.setScalar(puff.size * cloud.size))
      })
      shade(trees.length + c, x + 2.2 * cloud.size, cloud.z + 2.1, 3.4 * cloud.size, 1 * cloud.size, 0.34)
    })
    cloudMesh.instanceMatrix.needsUpdate = true
    wool.instanceMatrix.needsUpdate = true
    dark.instanceMatrix.needsUpdate = true
    shadows.instanceMatrix.needsUpdate = true
    strengths.needsUpdate = true
    ;(ground.material.uniforms.time as { value: number }).value = reducedMotion ? 0 : clock
    refreshGrass(delta)

    report()
    if (selected) {
      const s = selected.size
      const middle = toStage(selected.x, 0.95 * s + selected.height, selected.z)
      const top = toStage(selected.x, 0.95 * s + selected.height + 1.35 * s, selected.z)
      onBox({ ...middle, size: (Math.abs(middle.y - top.y) / Math.cos(PITCH)) * 2 })
    }
  }

  // --- Pointer ---------------------------------------------------------------------------
  const pointer = new THREE.Vector2()
  const ray = new THREE.Raycaster()
  const floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
  let over = false
  let overSheep: Sheep | null = null
  let dwell = 0
  let press: {
    id: number
    sheep: Sheep | null
    moved: number
    x: number
    y: number
    touch: boolean
    points: [number, number][]
  } | null = null

  const aimAt = (x: number, y: number) => {
    pointer.set((x / canvas.clientWidth) * 2 - 1, 1 - (y / canvas.clientHeight) * 2)
    ray.setFromCamera(pointer, lens)
  }
  const floorAt = () => ray.ray.intersectPlane(floor, corner)
  const sheepAt = () => {
    let best: Sheep | null = null
    let nearest = Infinity
    for (const sheep of flock) {
      if (sheep.leaving) continue
      at.set(sheep.x, 0.95 * sheep.size + sheep.height, sheep.z)
      if (ray.ray.distanceToPoint(at) > 1.1 * sheep.size) continue
      const far = at.distanceToSquared(ray.ray.origin)
      if (far < nearest) {
        best = sheep
        nearest = far
      }
    }
    return best
  }
  /** Sheep walk under a still mouse too, so this runs every frame rather than on move. */
  function look(delta: number) {
    if (!over || press) return
    ray.setFromCamera(pointer, lens)
    const found = sheepAt()
    canvas.style.cursor = found ? "grab" : floorAt() && onLand(corner.x, corner.z) ? "crosshair" : "default"
    dwell = found && found === overSheep ? dwell + delta : 0
    overSheep = found
    // A short rest first, so crossing the flock to reach the toolbar changes nothing.
    if (found && found !== selected && dwell > DWELL) choose(found)
  }

  const stagePoint = (event: PointerEvent): [number, number] => {
    const r = canvas.getBoundingClientRect()
    return [event.clientX - r.left, event.clientY - r.top]
  }
  const onDown = (event: PointerEvent) => {
    if (press || event.button !== 0) return
    const [x, y] = stagePoint(event)
    aimAt(x, y)
    const touch = event.pointerType !== "mouse"
    press = { id: event.pointerId, sheep: sheepAt(), moved: 0, x, y, touch, points: [[x, y]] }
    // On touch screens a swipe belongs to the page; only taps are ours.
    if (!touch) canvas.setPointerCapture(event.pointerId)
    if (press.sheep && !touch) {
      choose(press.sheep)
      canvas.style.cursor = "grabbing"
    }
  }
  const onMove = (event: PointerEvent) => {
    const [x, y] = stagePoint(event)
    if (event.pointerType === "mouse") {
      over = true
      aimAt(x, y)
    }
    if (!press || press.id !== event.pointerId) return
    press.moved += Math.hypot(x - press.x, y - press.y)
    press.x = x
    press.y = y
    if (press.touch || press.moved < 5) return
    if (press.sheep) {
      const spot = floorAt()
      if (!spot || press.sheep.leaving) return
      press.sheep.held = true
      press.sheep.jumping = false
      press.sheep.crouch = 0
      press.sheep.x = clamp(spot.x, -W / 2 + EDGE, W / 2 - EDGE)
      press.sheep.z = clamp(spot.z + 0.6, -D / 2 + EDGE, D / 2 - EDGE)
    } else {
      press.points.push([x, y])
      callbacks().onDraw(press.points)
    }
  }
  const onUp = (event: PointerEvent) => {
    if (!press || press.id !== event.pointerId) return
    const { sheep, moved, touch, points } = press
    press = null
    if (sheep?.held) {
      sheep.held = false
      sheep.mode = "idle"
      sheep.left = 1.5
      settle(sheep)
      return
    }
    if (event.type === "pointercancel") {
      callbacks().onDraw(null)
      return
    }
    if (touch ? moved < 12 : moved < 5) {
      choose(sheep)
      return
    }
    if (touch || sheep) return
    callbacks().onDraw(null)
    const xs = points.map((p) => p[0])
    const ys = points.map((p) => p[1])
    const [left, right] = [Math.min(...xs), Math.max(...xs)]
    const [top, bottom] = [Math.min(...ys), Math.max(...ys)]
    if (Math.max(right - left, bottom - top) > 12) handle.addAt((left + right) / 2, (top + bottom) / 2)
  }
  const onLeave = () => {
    over = false
    overSheep = null
  }
  canvas.style.touchAction = "pan-y"
  canvas.addEventListener("pointerdown", onDown)
  canvas.addEventListener("pointermove", onMove)
  canvas.addEventListener("pointerup", onUp)
  canvas.addEventListener("pointercancel", onUp)
  canvas.addEventListener("pointerleave", onLeave)

  // --- What the buttons do -----------------------------------------------------------------
  const handle: FarmHandle = {
    add() {
      // Near the middle, on whichever of a few places is emptiest.
      const spots = Array.from({ length: 10 }, () => ({
        x: (Math.random() - 0.35) * W * 0.55,
        z: (Math.random() - 0.5) * D * 0.6,
      }))
      const room = (spot: { x: number; z: number }) =>
        Math.min(99, ...flock.map((other) => Math.hypot(other.x - spot.x, other.z - spot.z)))
      spots.sort((a, b) => room(b) - room(a))
      const sheep = create(newTag, spots[0].x, spots[0].z, "drop")
      if (sheep) choose(sheep)
    },
    addAt(x, y) {
      aimAt(x, y)
      const spot = floorAt()
      if (!spot || !onLand(spot.x, spot.z)) return false
      const sheep = create(newTag, spot.x, spot.z, "grow")
      if (sheep) choose(sheep)
      return Boolean(sheep)
    },
    act(mode) {
      if (!selected || selected.leaving) return
      if (mode === "jump") jump(selected)
      else {
        selected.mode = mode
        selected.left = OBEY
        selected.aim = selected.heading
      }
      report()
    },
    turn(direction) {
      if (!selected) return
      if (selected.mode === "walk") {
        selected.mode = "idle"
        selected.left = 3
        selected.aim = selected.heading
      }
      selected.aim += (direction * Math.PI) / 4
    },
    copy() {
      if (!selected) return
      const sheep = create(selected.tag, selected.x + 2.2, selected.z + 0.4, "drop")
      if (!sheep) return
      sheep.heading = sheep.aim = selected.heading
      choose(sheep)
    },
    remove() {
      if (!selected) return
      selected.leaving = true
      choose(null)
      callbacks().onCount(here())
    },
    select(id) {
      choose(flock.find((sheep) => sheep.id === id && !sheep.leaving) ?? null)
    },
    regrow() {
      regrowing = 1
    },
  }

  // Patches already nibbled when the visitor arrives.
  flock.forEach((sheep) => sheep.mode === "graze" && eat(sheep, 1.6))
  callbacks().onCount(here())

  const dispose = () => {
    canvas.removeEventListener("pointerdown", onDown)
    canvas.removeEventListener("pointermove", onMove)
    canvas.removeEventListener("pointerup", onUp)
    canvas.removeEventListener("pointercancel", onUp)
    canvas.removeEventListener("pointerleave", onLeave)
    root.clear()
    trash.forEach((item) => item.dispose())
  }

  return { step, handle, dispose }
}

function Farm({ tags, newTag, land, speed, reducedMotion, light, onLost, handleRef, onSelect, onCount, onBox, onDraw }: SceneProps) {
  const rootRef = React.useRef<THREE.Group | null>(null)
  const engineRef = React.useRef<ReturnType<typeof createFarm> | null>(null)
  const callbacks = React.useRef({ speed, onSelect, onCount, onBox, onDraw })
  const gl = useThree((state) => state.gl)
  const camera = useThree((state) => state.camera)

  React.useLayoutEffect(() => {
    callbacks.current = { speed, onSelect, onCount, onBox, onDraw }
  }, [speed, onSelect, onCount, onBox, onDraw])

  React.useEffect(() => {
    const engine = createFarm({
      root: rootRef.current!,
      lens: camera as THREE.PerspectiveCamera,
      gl,
      land,
      tags,
      newTag,
      reducedMotion,
      light,
      callbacks: () => callbacks.current,
    })
    engineRef.current = engine
    handleRef.current = engine.handle
    return () => {
      engineRef.current = null
      handleRef.current = null
      callbacks.current.onSelect(null)
      engine.dispose()
    }
  }, [tags, newTag, land, reducedMotion, light, gl, camera, handleRef])

  React.useEffect(() => {
    const canvas = gl.domElement
    canvas.addEventListener("webglcontextlost", onLost)
    return () => canvas.removeEventListener("webglcontextlost", onLost)
  }, [gl, onLost])

  useFrame((_, delta) => engineRef.current?.step(Math.min(delta, 0.05)))

  return <group ref={rootRef} />
}

export default function SheepMapScene({ running, ...scene }: SceneProps & { running: boolean }) {
  return (
    <Canvas
      flat
      dpr={[1, scene.light ? 1.5 : 1.75]}
      frameloop={running ? "always" : "never"}
      camera={{ fov: FOV, near: 1, far: 220, position: [0, 45, 36] }}
    >
      <Farm {...scene} />
    </Canvas>
  )
}
