import * as THREE from "three"
import type { Kit, Part } from "@/components/trip/kit"
import { WEATHERS, type Weather } from "@/components/trip/weather"

type Vec3 = [number, number, number]

/** Something that belongs to one weather, and what it does all day. */
interface Thing {
  weather: Weather
  holder: THREE.Group
  scale: number
  /** Where it stands, so it can be driven round. */
  solid?: { x: number; z: number; r: number; far: number }
  live: (clock: number, delta: number) => void
  /** Jumping, after it was pressed or bumped into. */
  hop: number
  speed: number
}

interface SeasonOptions {
  kit: Kit
  root: THREE.Object3D
  light: boolean
  reducedMotion: boolean
  /** Free places near the road: big ones and small ones, for every stop. */
  spots: { big: { x: number; z: number }[]; small: { x: number; z: number }[] }[]
  /** Places for heaps of snow or leaves, and how big each may be. */
  heaps: { x: number; z: number; r: number }[]
  /** Along both edges of the road. */
  edges: { x: number; z: number; turn: number }[]
  solids: { x: number; z: number; r: number }[]
}

/** What each weather brings along: snowmen and trees with lights, pumpkins and heaps of leaves, a rainbow and kites, mist. */
export function createSeasons({ kit, root, light, reducedMotion, spots, heaps, edges, solids }: SeasonOptions) {
  const { keep, ball, tube, cone, cube, join, weather } = kit
  let seed = 77
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const { sin, cos, PI, abs, max, min } = Math
  const ring = keep(new THREE.TorusGeometry(1, 0.28, 6, 18))
  const dome = keep(new THREE.SphereGeometry(1, 18, 8, 0, PI * 2, 0, PI / 2))
  const leaf = keep(new THREE.CircleGeometry(1, 5))
  const roof = (n: number, i: number) => keep(new THREE.ConeGeometry(1, 1, 2, 1, true, (i / n) * PI * 2, (PI * 2) / n))
  // Their own paint: snow does not settle on these.
  const colored = keep(new THREE.MeshLambertMaterial({ vertexColors: true }))
  const both = keep(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }))

  const shapes = new Map<string, THREE.BufferGeometry>()
  /** The same thing is built once, however many there are. */
  const shape = (name: string, parts: () => Part[], grounded = false) => {
    let built = shapes.get(name)
    if (!built) shapes.set(name, (built = join(parts(), grounded)))
    return built
  }
  const solid = (geometry: THREE.BufferGeometry, at: Vec3 = [0, 0, 0], material: THREE.Material = colored) => {
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.set(...at)
    mesh.castShadow = mesh.receiveShadow = true
    return mesh
  }

  for (const paint of [colored, both]) paint.defines = { ...paint.defines, SEASON: 1 }

  // --- Winter --------------------------------------------------------------------------------------
  const snowman = (look: number) => {
    const group = new THREE.Group()
    const scarf = ["#d23b3b", "#1f6fd0", "#e59a1c"][look % 3]
    const top = solid(
      shape(`snowman-top-${look % 3}`, () => [
        [ball, "#ffffff", [0, 0.28, 0], [0.34, 0.32, 0.33]],
        [cone, "#f0802a", [0, 0.27, 0.46], [0.07, 0.36, 0.07], [PI / 2, 0, 0]],
        ...[-0.12, 0.12].map((x): Part => [ball, "#1c1d22", [x, 0.37, 0.29], [0.042, 0.05, 0.03]]),
        ...[-0.14, -0.07, 0, 0.07, 0.14].map((x): Part => [ball, "#1c1d22", [x, 0.13 + x * x * 2.2, 0.3], [0.022, 0.022, 0.02]]),
        [tube, "#23252d", [0, 0.56, 0], [0.4, 0.04, 0.4]],
        [tube, "#23252d", [0, 0.76, 0], [0.25, 0.38, 0.25]],
        [tube, scarf, [0, 0.62, 0], [0.26, 0.08, 0.26]],
        [ring, scarf, [0, 0.01, 0], [0.29, 0.29, 0.34], [PI / 2, 0, 0]],
        [cube, scarf, [0.16, -0.2, 0.34], [0.13, 0.42, 0.05], [-0.2, 0, 0.12]],
      ]),
      [0, 1.55, 0]
    )
    const arm = () => shape("snowman-arm", () => [[tube, "#5b4030", [0.32, 0, 0], [0.03, 0.66, 0.03], [0, 0, PI / 2]], [tube, "#5b4030", [0.6, 0.07, 0], [0.018, 0.2, 0.018], [0, 0, -0.7]], [tube, "#5b4030", [0.6, -0.06, 0.02], [0.018, 0.18, 0.018], [0, 0, 0.7]]])
    const waving = solid(arm(), [0.38, 1.25, 0])
    const still = solid(arm(), [-0.38, 1.22, 0])
    still.rotation.set(0, PI, -0.35)
    group.add(
      solid(
        shape("snowman", () => [
          [ball, "#ffffff", [0, 0.5, 0], [0.68, 0.6, 0.68]],
          [ball, "#fbfdff", [0, 1.22, 0], [0.48, 0.45, 0.47]],
          ...[1.08, 1.24, 1.4].map((y): Part => [ball, "#1c1d22", [0, y, 0.455 - abs(y - 1.2) * 0.12], [0.045, 0.045, 0.03]]),
          [ball, "#ffffff", [0.1, 0.02, 0.1], [1, 0.16, 0.95]],
        ])
      ),
      top,
      waving,
      still
    )
    const live = (clock: number) => {
      waving.rotation.z = 0.75 + sin(clock * 5 + look) * 0.42 * max(0, sin(clock * 0.7 + look))
      top.rotation.set(0, sin(clock * 0.8 + look) * 0.4, sin(clock * 1.6 + look) * 0.07)
    }
    return { group, live }
  }

  const igloo = () => {
    const group = new THREE.Group()
    group.add(
      solid(
        shape("igloo", () => {
          const parts: Part[] = [[dome, "#9fb9d6", [0, 0, 0], [1.46, 1.32, 1.46]]]
          for (let row = 0; row < 5; row += 1) {
            const [low, high] = [(row / 5) * 1.45, ((row + 1) / 5) * 1.45]
            const tilt = (low + high) / 2
            const n = [12, 11, 9, 6, 3][row]
            for (let i = 0; i < n; i += 1) {
              const a = ((i + (row % 2) / 2) / n) * PI * 2
              if (row < 2 && abs(Math.atan2(sin(a - PI / 2), cos(a - PI / 2))) < 0.5) continue
              const r = cos(tilt) * 1.48
              parts.push([cube, i % 2 ? "#f6faff" : "#e6f0fb", [cos(a) * r, sin(tilt) * 1.36, sin(a) * r], [((PI * 2 * r) / n) * 0.93, 0.36, 0.16], [0, PI / 2 - a, 0]])
            }
          }
          parts.push([tube, "#eef5fd", [0, 0.24, 1.5], [0.64, 0.8, 0.64], [PI / 2, 0, 0]], [tube, "#27364d", [0, 0.22, 1.87], [0.46, 0.08, 0.46], [PI / 2, 0, 0]])
          return parts
        })
      )
    )
    return { group, live: () => {} }
  }

  const bulb = keep(new THREE.MeshBasicMaterial({ color: "#ffe28a" }))
  const bulb2 = keep(new THREE.MeshBasicMaterial({ color: "#ff6b6b" }))
  const firTree = (late: number) => {
    const group = new THREE.Group()
    group.add(
      solid(
        shape("fir", () => [
          [tube, "#5f4433", [0, 0.25, 0], [0.16, 0.5, 0.16]],
          ...[[0.95, 0.95, 1.3], [1.5, 0.76, 1.15], [2.05, 0.55, 1], [2.55, 0.34, 0.8]].flatMap(([y, r, h]): Part[] => [
            [cone, "#1f6b45", [0, y, 0], [r, h, r]],
            [cone, "#f7fbff", [0, y + h * 0.17, 0], [r * 0.72, h * 0.72, r * 0.72]],
          ]),
        ])
      )
    )
    const lamps = [bulb, bulb2].map((paint, k) => {
      const mesh = solid(
        shape(`fir-lamps-${k}`, () =>
          Array.from({ length: 11 }, (_, i): Part => {
            const t = (i * 2 + k) / 22
            const a = t * PI * 8
            const r = 0.92 * (1 - t) + 0.08
            return [ball, "#ffffff", [cos(a) * r, 0.62 + t * 2.2, sin(a) * r], [0.065, 0.065, 0.065]]
          })
        ),
        [0, 0, 0],
        paint
      )
      mesh.castShadow = false
      return mesh
    })
    const star = solid(shape("star", () => [[cone, "#ffffff", [0, 0.12, 0], [0.12, 0.3, 0.06]], ...[1, 2, 3, 4].map((i): Part => [cone, "#ffffff", [sin(i * 1.2566) * 0.12, cos(i * 1.2566) * 0.12, 0], [0.12, 0.3, 0.06], [0, 0, -i * 1.2566]])]), [0, 3.02, 0], bulb)
    group.add(...lamps, star)
    const live = (clock: number) => {
      lamps[0].visible = sin(clock * 3 + late) > -0.4
      lamps[1].visible = sin(clock * 3 + late) < 0.4
      star.rotation.y = clock * 1.2
    }
    return { group, live }
  }

  // --- Autumn ---------------------------------------------------------------------------------------
  const DEAD = ["#c8511b", "#e08a1e", "#8f3d17", "#e2b02f", "#a65f22", "#b93a1c", "#7a4a22"]
  const leafHeap = () =>
    shape("leaf-heap", () => {
      const parts: Part[] = [[dome, "#8a4a1e", [0, -0.03, 0], [0.92, 0.92, 0.92]]]
      for (let i = 0; i < (light ? 70 : 130); i += 1) {
        const a = random() * PI * 2
        const up = Math.sqrt(random()) * 1.5
        const out = i % 5 === 0 ? 1 + random() * 0.4 : 0.95
        const low = i % 5 === 0
        const at: Vec3 = low ? [cos(a) * out, 0.06, sin(a) * out] : [cos(a) * sin(up) * out, cos(up) * out, sin(a) * sin(up) * out]
        parts.push([leaf, DEAD[i % DEAD.length], at, [0.17, 0.11, 1], low ? [-PI / 2, 0, a] : [-PI / 2 + sin(a) * up * 0.8 + (random() - 0.5) * 0.7, cos(a) * up * 0.8, random() * 6]])
      }
      return parts
    })

  const whirl = (late: number) => {
    const group = new THREE.Group()
    const rings = [0, 1, 2].map((k) =>
      solid(
        shape(`whirl-${k}`, () =>
          Array.from({ length: 13 }, (_, i): Part => {
            const a = (i / 13) * PI * 2
            const r = 0.45 + k * 0.28 + random() * 0.2
            return [leaf, DEAD[(i + k) % DEAD.length], [cos(a) * r, 0.2 + k * 0.6 + random() * 0.5, sin(a) * r], [0.16, 0.1, 1], [random() * 6, random() * 6, random() * 6]]
          })
        ),
        [0, 0, 0],
        both
      )
    )
    const heap = solid(leafHeap(), [0, 0, 0], both)
    heap.scale.set(0.85, 0.42, 0.85)
    group.add(heap, ...rings)
    const live = (clock: number) => {
      const gust = 0.5 + 0.5 * sin(clock * 0.6 + late)
      rings.forEach((one, k) => {
        one.rotation.y = -clock * (2.6 - k * 0.5) - k
        one.position.y = gust * (0.2 + k * 0.35) + sin(clock * 2 + k) * 0.08
        one.scale.setScalar(0.75 + gust * 0.45)
      })
    }
    return { group, live }
  }

  const pumpkins = (late: number) => {
    const group = new THREE.Group()
    const glow = keep(new THREE.MeshBasicMaterial({ color: "#ffd257" }))
    const pumpkin = shape("pumpkin", () => [
      ...Array.from({ length: 8 }, (_, i): Part => [ball, i % 2 ? "#e8751a" : "#f08a26", [cos((i / 8) * PI * 2) * 0.22, 0.36, sin((i / 8) * PI * 2) * 0.22], [0.28, 0.36, 0.28]]),
      [tube, "#5f7a35", [0.02, 0.76, 0], [0.05, 0.2, 0.05], [0, 0, 0.25]],
    ])
    const face = shape("pumpkin-face", () => [
      ...[-0.17, 0.17].map((x): Part => [cone, "#ffffff", [x, 0.46, 0.45], [0.09, 0.13, 0.05]]),
      ...[-0.18, -0.06, 0.06, 0.18].map((x, i): Part => [cube, "#ffffff", [x, 0.25 + (i % 2) * 0.05 + x * x, 0.475 - abs(x) * 0.22], [0.12, 0.07, 0.05]]),
    ])
    const all = ([[0, 0, 1.15, 0], [0.85, 0.2, 0.72, -0.4], [-0.75, 0.35, 0.58, 0.5]] as const).map(([x, z, size, turn], i) => {
      const one = new THREE.Group()
      one.add(solid(pumpkin))
      if (i < 2) one.add(solid(face, [0, 0, 0], glow))
      one.position.set(x, 0, z)
      one.scale.setScalar(size)
      one.rotation.y = turn
      group.add(one)
      return { one, turn }
    })
    const live = (clock: number) => {
      all.forEach(({ one, turn }, i) => {
        one.rotation.set(0, turn + sin(clock * 1.2 + late + i) * 0.22, sin(clock * 2.4 + i * 2 + late) * 0.07)
      })
      glow.color.setRGB(1, 0.62 + 0.14 * sin(clock * 9 + late) * sin(clock * 5.3), 0.16)
    }
    return { group, live }
  }

  // --- Summer ---------------------------------------------------------------------------------------
  const sunflowers = (late: number) => {
    const group = new THREE.Group()
    const flower = shape("sunflower", () => [
      [tube, "#4d8a35", [0, 0.6, 0], [0.035, 1.2, 0.035]],
      ...[-1, 1].map((s): Part => [ball, "#5a9c3c", [s * 0.17, 0.45 + s * 0.1, 0], [0.18, 0.025, 0.09], [0, 0, s * 0.5]]),
      ...Array.from({ length: 12 }, (_, i): Part => [ball, i % 2 ? "#ffc928" : "#ffb51a", [cos((i / 12) * PI * 2) * 0.25, 1.28 + sin((i / 12) * PI * 2) * 0.25, 0.04], [0.13, 0.055, 0.025], [0, 0, (i / 12) * PI * 2]]),
      [ball, "#6b3d1c", [0, 1.28, 0.06], [0.17, 0.17, 0.06]],
    ])
    const all = Array.from({ length: 6 }, (_, i) => {
      const one = solid(flower, [cos(i * 2.4) * (0.2 + i * 0.12), 0, sin(i * 2.4) * (0.2 + i * 0.1)])
      one.scale.setScalar(0.9 + ((i * 7) % 5) * 0.12)
      group.add(one)
      return one
    })
    const live = (clock: number) => all.forEach((one, i) => one.rotation.set(sin(clock * 1.1 + i) * 0.05, sin(clock * 0.4 + late) * 0.5, sin(clock * 1.5 + i * 0.5 + late) * 0.1))
    return { group, live }
  }

  const butterflies = (late: number) => {
    const group = new THREE.Group()
    const bed = solid(
      shape("flowers", () =>
        Array.from({ length: 26 }, (_, i): Part[] => {
          const [a, r] = [i * 2.4, Math.sqrt(i / 26) * 1.05]
          const high = 0.22 + random() * 0.22
          return [
            [tube, "#4d8a35", [cos(a) * r, high / 2, sin(a) * r], [0.015, high, 0.015]],
            [ball, ["#ff6f91", "#ffffff", "#ffd23f", "#b57bff"][i % 4], [cos(a) * r, high, sin(a) * r], [0.1, 0.045, 0.1]],
            [ball, i % 4 === 2 ? "#e07b1e" : "#ffd23f", [cos(a) * r, high + 0.03, sin(a) * r], [0.04, 0.035, 0.04]],
          ]
        }).flat()
      )
    )
    group.add(bed)
    const flies = ["#ff8a3d", "#4aa8ff", "#ffd23f"].map((color) => {
      const fly = new THREE.Group()
      const wing = shape(`wing-${color}`, () => [[leaf, color, [0.13, 0, -0.05], [0.15, 0.12, 1], [-PI / 2, 0, 0.4]], [leaf, color, [0.1, 0, 0.09], [0.1, 0.09, 1], [-PI / 2, 0, -0.4]]])
      const wings = [1, -1].map((s) => {
        const one = solid(wing, [0, 0, 0], both)
        one.scale.x = s
        fly.add(one)
        return one
      })
      fly.add(solid(shape("fly", () => [[ball, "#2c2420", [0, 0, 0], [0.02, 0.02, 0.13]]])))
      fly.scale.setScalar(1.5)
      group.add(fly)
      return { fly, wings }
    })
    const live = (clock: number) =>
      flies.forEach(({ fly, wings }, i) => {
        const a = clock * (0.7 + i * 0.16) * (i % 2 ? -1 : 1) + i * 2 + late
        fly.position.set(cos(a) * (0.7 + i * 0.2), 0.85 + i * 0.22 + sin(clock * 2.3 + i) * 0.2, sin(a * 1.3) * 0.75)
        fly.rotation.y = -a + (i % 2 ? PI : 0)
        const flap = 0.25 + abs(sin(clock * 11 + i)) * 1.1
        wings[0].rotation.z = flap
        wings[1].rotation.z = -flap
      })
    return { group, live }
  }

  const picnic = () => {
    const group = new THREE.Group()
    group.add(
      solid(
        shape("picnic", () => {
          const parts: Part[] = []
          for (let i = 0; i < 6; i += 1) for (let k = 0; k < 5; k += 1) parts.push([cube, (i + k) % 2 ? "#ffffff" : "#e5484d", [(i - 2.5) * 0.36, 0.09, (k - 2) * 0.36], [0.36, 0.03, 0.36]])
          parts.push([cube, "#b07a3f", [-0.5, 0.28, -0.3], [0.56, 0.34, 0.38]], [ring, "#8f5f2c", [-0.5, 0.46, -0.3], [0.2, 0.22, 0.1]])
          for (const [x, z, turn] of [[0.3, -0.2, 0.3], [0.55, 0.3, 1.2]]) parts.push([dome, "#2f8f4a", [x, 0.14, z], [0.25, 0.27, 0.09], [0, turn, 0]], [dome, "#ff5a5f", [x, 0.15, z], [0.22, 0.23, 0.1], [0, turn, 0]])
          parts.push([tube, "#ffb93b", [-0.1, 0.24, 0.42], [0.07, 0.26, 0.07]], [tube, "#ffb93b", [0.1, 0.24, 0.5], [0.07, 0.26, 0.07]])
          return parts
        })
      )
    )
    return { group, live: () => {} }
  }

  // --- Sunny ----------------------------------------------------------------------------------------
  const parasol = (name: string, colors: string[], high: number, wide: number) =>
    shape(name, () => [[tube, "#f2ead9", [0, high / 2, 0], [0.04, high, 0.04]], ...Array.from({ length: 8 }, (_, i): Part => [roof(8, i), colors[i % colors.length], [0, high, 0], [wide, 0.5, wide]]), [ball, "#f2ead9", [0, high + 0.27, 0], [0.07, 0.07, 0.07]]])

  const iceCream = (late: number) => {
    const group = new THREE.Group()
    const shadeOf = solid(parasol("parasol-cart", ["#ff6f91", "#ffffff"], 2.1, 0.95), [0, 0, -0.1], both)
    const big = solid(
      shape("ice-cream", () => [
        [cone, "#dca04f", [0, 0.2, 0], [0.16, 0.42, 0.16], [PI, 0, 0]],
        [ball, "#ff9fc0", [-0.08, 0.48, 0], [0.16, 0.15, 0.15]],
        [ball, "#fff4d6", [0.09, 0.5, 0.02], [0.15, 0.15, 0.15]],
        [ball, "#8a5a3a", [0, 0.64, 0], [0.15, 0.14, 0.15]],
        [ball, "#e5343d", [0.02, 0.79, 0], [0.05, 0.05, 0.05]],
      ]),
      [0.5, 1.06, 0.1]
    )
    group.add(
      solid(
        shape("ice-cart", () => [
          [cube, "#ffffff", [0, 0.68, 0], [1.5, 0.62, 0.72]],
          [cube, "#49b8d6", [0, 0.6, 0], [1.52, 0.16, 0.74]],
          [cube, "#ff6f91", [0, 1.02, 0], [1.6, 0.08, 0.82]],
          ...[-0.5, 0.5].flatMap((x): Part[] => [
            [tube, "#3a3f4b", [x, 0.27, 0.38], [0.27, 0.06, 0.27], [PI / 2, 0, 0]],
            [tube, "#ffd23f", [x, 0.27, 0.42], [0.1, 0.05, 0.1], [PI / 2, 0, 0]],
            [tube, "#3a3f4b", [x, 0.27, -0.38], [0.27, 0.06, 0.27], [PI / 2, 0, 0]],
          ]),
        ])
      ),
      shadeOf,
      big
    )
    const live = (clock: number) => {
      shadeOf.rotation.y = clock * 0.35 + late
      big.rotation.set(0, clock * 1.1, sin(clock * 2) * 0.09)
      big.position.y = 1.1 + abs(sin(clock * 2)) * 0.07
    }
    return { group, live }
  }

  const sunbathing = (late: number) => {
    const group = new THREE.Group()
    const shadeOf = solid(parasol("parasol-beach", ["#2f8cff", "#ffd23f"], 1.9, 1.15), [-0.2, 0, -0.2], both)
    group.add(shadeOf, solid(shape("towel", () => [0, 1, 2, 3, 4].map((i): Part => [cube, i % 2 ? "#ffffff" : "#ff7a59", [0.35, 0.07, -0.64 + i * 0.32], [0.75, 0.04, 0.32]]))))
    const live = (clock: number) => {
      shadeOf.rotation.set(sin(clock * 1.2 + late) * 0.05, 0, 0.1 + sin(clock * 0.9 + late) * 0.05)
    }
    return { group, live }
  }

  const KITES = [["#ff4f4f", "#ffd23f"], ["#2f8cff", "#ffffff"], ["#23a566", "#ffd23f"], ["#b455e0", "#ffb3d4"]]
  /** Basant over the roofs. */
  const kite = (look: number) => {
    const group = new THREE.Group()
    const [a, b] = KITES[look % KITES.length]
    const sail = new THREE.Group()
    const tri = keep(new THREE.CircleGeometry(1, 4))
    sail.add(
      solid(
        shape(`kite-${look % KITES.length}`, () => [
          [tri, a, [0, 0, 0], [0.72, 0.82, 1]],
          [tri, b, [0, 0.02, 0.012], [0.4, 0.46, 1]],
          [tri, a, [0, 0.03, 0.02], [0.16, 0.18, 1]],
          [tube, "#6d4c33", [0, 0, -0.01], [0.012, 1.6, 0.012]],
        ]),
        [0, 0, 0],
        both
      )
    )
    const tail = Array.from({ length: 5 }, (_, i) => {
      const bow = solid(shape(`bow-${look % KITES.length}`, () => [[tri, b, [0.09, 0, 0], [0.1, 0.08, 1]], [tri, a, [-0.09, 0, 0], [0.1, 0.08, 1]]]), [0, -1.05 - i * 0.28, 0], both)
      sail.add(bow)
      return bow
    })
    group.add(sail)
    const live = (clock: number) => {
      const t = clock * 0.8 + look * 1.9
      sail.position.set(sin(t) * 1.5, 5.4 + (look % 3) * 0.8 + sin(t * 1.7) * 0.5, cos(t * 0.6) * 0.8)
      sail.rotation.set(-0.55, sin(t * 0.7) * 0.4, -0.2 + cos(t) * 0.4)
      tail.forEach((bow, i) => {
        bow.position.x = sin(clock * 4 - i * 0.9) * 0.07 * (i + 1)
        bow.rotation.z = sin(clock * 4 - i) * 0.5
      })
    }
    return { group, live }
  }

  // --- Rain ------------------------------------------------------------------------------------------
  const frogs = (late: number) => {
    const group = new THREE.Group()
    const frog = shape("frog", () => [
      [ball, "#4fa83a", [0, 0.17, 0], [0.22, 0.16, 0.25]],
      [ball, "#d9ecae", [0, 0.13, 0.08], [0.17, 0.11, 0.18]],
      ...[-1, 1].flatMap((s): Part[] => [
        [ball, "#4fa83a", [s * 0.11, 0.33, 0.1], [0.075, 0.075, 0.075]],
        [ball, "#ffffff", [s * 0.12, 0.35, 0.155], [0.045, 0.045, 0.03]],
        [ball, "#15181a", [s * 0.12, 0.35, 0.18], [0.022, 0.028, 0.016]],
        [ball, "#3d8a2d", [s * 0.23, 0.1, -0.08], [0.09, 0.09, 0.17]],
        [ball, "#3d8a2d", [s * 0.17, 0.03, 0.2], [0.07, 0.03, 0.09]],
      ]),
    ])
    const lily = solid(shape("lily", () => [[tube, "#4f9a4a", [0, 0.03, 0], [0.45, 0.03, 0.45]], [tube, "#5aad52", [0.85, 0.03, 0.35], [0.36, 0.03, 0.36]], [ball, "#ff9fc0", [0.95, 0.1, 0.4], [0.12, 0.08, 0.12]], [ball, "#ffd23f", [0.95, 0.15, 0.4], [0.05, 0.05, 0.05]]]))
    const all = [0, 1].map((i) => {
      const one = solid(frog)
      one.scale.setScalar(i ? 0.95 : 1.35)
      group.add(one)
      return one
    })
    group.add(lily)
    const live = (clock: number) =>
      all.forEach((one, i) => {
        // Sits, then jumps to the other side.
        const t = (clock * 0.45 + late + i * 0.55) % 2
        const leap = min(1, (t % 1) / 0.3)
        const side = t < 1 ? leap : 1 - leap
        one.position.set(-0.4 + side * 1.1, 0.05 + 4 * leap * (1 - leap) * 0.75, (i ? -0.5 : 0.3) + side * 0.25)
        one.rotation.set(leap < 1 ? -0.4 * sin(leap * PI * 2) : 0, t < 1 ? 1.1 : -1.1, 0)
        const breath = leap === 1 ? sin(clock * 7) * 0.025 : 0
        one.scale.setScalar((i ? 0.95 : 1.35) * (1 + breath))
      })
    return { group, live }
  }

  const boats = (late: number) => {
    const group = new THREE.Group()
    const puddle = solid(shape("puddle", () => [[tube, "#6d8aa5", [0, 0.07, 0], [1.35, 0.02, 0.95]], [tube, "#7d9ab3", [0.5, 0.072, 0.45], [0.8, 0.02, 0.7]]]))
    puddle.castShadow = false
    const square = keep(new THREE.ConeGeometry(1, 1, 4))
    const sails = ["#ffffff", "#ffd9a0"].map((color, i) => {
      const boat = solid(
        shape(`boat-${i}`, () => [
          [square, color, [0, 0.12, 0], [0.5, 0.24, 0.2], [PI, 0, 0]],
          [square, color, [0, 0.36, 0], [0.22, 0.42, 0.07]],
        ])
      )
      group.add(boat)
      return boat
    })
    group.add(puddle)
    const live = (clock: number) =>
      sails.forEach((boat, i) => {
        const a = clock * 0.5 * (i ? -1 : 1) + i * 3 + late
        boat.position.set(cos(a) * 0.65, 0.07 + sin(clock * 3 + i) * 0.025, sin(a) * 0.35 + i * 0.25)
        boat.rotation.set(sin(clock * 2.6 + i) * 0.1, -a + PI / 2, sin(clock * 2.1 + i) * 0.1)
      })
    return { group, live }
  }

  // --- Morning ----------------------------------------------------------------------------------------
  const haze = keep(
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { clock: { value: 0 }, tile: weather.uniforms.wxTile },
      vertexShader: "varying vec2 at; varying vec2 place; void main() { at = uv * 2.0 - 1.0; vec4 world = modelMatrix * vec4(position, 1.0); place = world.xz; gl_Position = projectionMatrix * viewMatrix * world; }",
      fragmentShader: /* glsl */ `
        uniform float clock;
        uniform sampler2D tile;
        varying vec2 at;
        varying vec2 place;
        float soft(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); return texture2D(tile, (i + f * f * (3.0 - 2.0 * f) + 0.5) / 64.0).r; }
        void main() {
          vec2 p = place * 0.34 + vec2(clock * 0.16, clock * 0.05);
          float thick = soft(p) * 0.6 + soft(p * 2.3 + 9.0) * 0.28 + soft(p * 4.9) * 0.12;
          float fade = 1.0 - smoothstep(0.25, 1.0, length(at));
          gl_FragColor = vec4(1.0, 0.93, 0.85, smoothstep(0.3, 0.75, thick) * fade * 0.62);
        }`,
    })
  )
  const sheet = keep(new THREE.PlaneGeometry(1, 1))
  /** Mist over the ground, before the sun is high. */
  const mist = () => {
    const group = new THREE.Group()
    for (const [y, wide, long] of [[0.35, 13, 8], [0.95, 9, 6]]) {
      const layer = new THREE.Mesh(sheet, haze)
      layer.position.y = y
      layer.rotation.x = -PI / 2
      layer.scale.set(wide, long, 1)
      layer.renderOrder = 6
      // Never in the way of the pointer.
      layer.raycast = () => {}
      group.add(layer)
    }
    const live = (clock: number) => void (haze.uniforms.clock.value = clock)
    return { group, live }
  }

  // --- Where they go --------------------------------------------------------------------------------------
  const things: Thing[] = []
  /** Nothing of a season is made before somebody picks it. */
  const later = Object.fromEntries(WEATHERS.map((kind) => [kind, []])) as unknown as Record<Weather, (() => void)[]>
  type Made = { group: THREE.Group; live: Thing["live"] }
  const put = (kind: Weather, make: () => Made, at: { x: number; z: number }, r: number, turn = 0, scale = 1) => {
    later[kind].push(() => stand(kind, make(), at, r, turn, scale))
  }
  const stand = (kind: Weather, { group, live }: Made, at: { x: number; z: number }, r: number, turn: number, scale: number) => {
    const holder = new THREE.Group()
    holder.position.set(at.x, 0, at.z)
    holder.rotation.y = turn
    holder.add(group)
    holder.visible = false
    holder.userData.season = things.length
    root.add(holder)
    const thing: Thing = { weather: kind, holder, scale, live, hop: 0, speed: 0 }
    if (r) {
      const stone = { x: 1e5, z: at.z, r }
      solids.push(stone)
      thing.solid = Object.assign(stone, { far: at.x })
    }
    things.push(thing)
  }
  spots.forEach(({ big, small }, stop) => {
    big.forEach((at, i) => {
      const n = stop * 2 + i
      const turn = (random() - 0.5) * 0.7
      put("winter", () => n % 2 ? igloo() : firTree(n), at, 1.5, turn)
      put("autumn", () => n % 2 ? whirl(n) : pumpkins(n), at, 0.9, turn, 1.15)
      put("summer", () => n % 2 ? picnic() : butterflies(n), at, 0, turn, 1.15)
      put("sunny", () => n % 2 ? sunbathing(random()) : iceCream(n), at, 0.9, turn)
      put("rainy", () => n % 2 ? frogs(random()) : boats(n), at, 0, turn, 1.15)
      put("morning", mist, at, 0)
    })
    small.forEach((at, i) => {
      const n = stop * 3 + i
      const turn = (random() - 0.5) * 0.8
      put("winter", () => [snowman, firTree][n % 2](n), at, 0.7, turn, 1.05 + random() * 0.2)
      put("autumn", () => [pumpkins, whirl][n % 2](n), at, 0.7, turn)
      put("summer", () => [sunflowers, butterflies, picnic][n % 3](n), at, 0.4, turn)
      if (n % 2) put("sunny", () => kite(n), at, 0)
      else put("sunny", () => [iceCream, sunbathing][(n / 2) % 2](n), at, 0.8, turn, 0.95)
      put("rainy", () => [boats, frogs][n % 2](n), at, 0, turn)
      put("morning", mist, at, 0)
    })
  })

  // Heaps of snow, and of dead leaves, split by depth like everything else.
  const white = keep(new THREE.MeshLambertMaterial({ color: "#ffffff" }))
  const litter = keep(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }))
  litter.defines = { ...litter.defines, SEASON: 1 }
  const bulk: { mesh: THREE.InstancedMesh; weather: Weather; from: number; to: number }[] = []
  const dummy = new THREE.Object3D()
  const LONG = 20
  const heapUp = (geometry: THREE.BufferGeometry, material: THREE.Material, kind: Weather, list: { x: number; z: number; turn: number; size: Vec3 }[]) => {
    const rows = new Map<number, typeof list>()
    for (const one of list) {
      const key = Math.floor(one.z / LONG)
      rows.set(key, [...(rows.get(key) ?? []), one])
    }
    for (const [key, row] of rows) {
      const mesh = new THREE.InstancedMesh(geometry, material, row.length)
      row.forEach(({ x, z, turn, size }, i) => {
        dummy.position.set(x, 0, z)
        dummy.rotation.set(0, turn, 0)
        dummy.scale.set(...size)
        dummy.updateMatrix()
        mesh.setMatrixAt(i, dummy.matrix)
      })
      mesh.castShadow = kind === "autumn" && !light
      mesh.receiveShadow = true
      mesh.frustumCulled = false
      mesh.visible = false
      root.add(keep(mesh))
      bulk.push({ mesh, weather: kind, from: key * LONG, to: key * LONG + LONG })
    }
  }
  later.winter.push(() => heapUp(dome, white, "winter", [
    ...heaps.filter((_, i) => i % 4 === 0).map(({ x, z, r }) => ({ x, z, turn: random() * 6, size: [r * (0.9 + random() * 0.4), 0.12 + r * (0.12 + random() * 0.14), r * (0.7 + random() * 0.4)] as Vec3 })),
    ...edges.filter((_, i) => i % 7 < 2).map(({ x, z, turn }) => ({ x, z, turn, size: [0.7 + random() * 0.5, 0.12 + random() * 0.14, 0.32 + random() * 0.14] as Vec3 })),
  ]))
  later.autumn.push(() => heapUp(leafHeap(), litter, "autumn", [
    ...heaps.filter((_, i) => i % 2 === 0).map(({ x, z, r }) => ({ x, z, turn: random() * 6, size: [r * 0.75, 0.2 + r * 0.22, r * 0.7] as Vec3 })),
    ...edges.filter((_, i) => i % 3 === 0).map(({ x, z, turn }) => ({ x, z, turn, size: [0.55 + random() * 0.4, 0.14 + random() * 0.16, 0.34 + random() * 0.14] as Vec3 })),
  ]))

  // --- The rainbow ---------------------------------------------------------------------------------------
  const bow = new THREE.Mesh(
    keep(new THREE.RingGeometry(0.78, 1, 72, 1, 0, PI)),
    keep(
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: { strength: { value: 0 }, clock: { value: 0 } },
        vertexShader: "varying vec2 at; void main() { at = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader: /* glsl */ `
          uniform float strength;
          uniform float clock;
          varying vec2 at;
          void main() {
            float t = (length(at) - 0.78) / 0.22;
            vec3 c = clamp(abs(mod(0.80 * (1.0 - t) * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
            c = mix(c, vec3(1.0), 0.12);
            float edge = smoothstep(0.0, 0.16, t) * (1.0 - smoothstep(0.84, 1.0, t));
            float feet = smoothstep(0.0, 0.32, at.y);
            float shine = 0.9 + 0.1 * sin(at.x * 5.0 - clock * 0.9);
            gl_FragColor = vec4(c, edge * feet * shine * strength);
          }`,
      })
    )
  )
  bow.frustumCulled = false
  bow.raycast = () => {}
  bow.renderOrder = 8
  root.add(bow)

  const amounts = Object.fromEntries(WEATHERS.map((kind) => [kind, 0])) as Record<Weather, number>

  /** `there` is how far the camera has come down to a shop, where the far sky shows. */
  const step = (delta: number, clock: number, at: { x: number; z: number }, back: number, ahead: number, eye: THREE.Vector3, there: number) => {
    const wanted = weather.wanted()
    for (const kind of WEATHERS) {
      const goal = +(kind === wanted)
      amounts[kind] = reducedMotion || abs(goal - amounts[kind]) < 0.004 ? goal : THREE.MathUtils.damp(amounts[kind], goal, goal ? 2.4 : 5, delta)
    }
    const time = reducedMotion ? 1 : clock
    for (const thing of things) {
      const { holder, solid: stone, scale } = thing
      const amount = amounts[thing.weather]
      holder.visible = amount > 0.02 && holder.position.z > back && holder.position.z < ahead + 4
      if (stone) stone.x = amount > 0.5 ? stone.far : 1e5
      if (!holder.visible) continue
      const gap = Math.hypot(holder.position.x - at.x, holder.position.z - at.z)
      // A little jump when the rickshaw comes past.
      if (!reducedMotion && gap < 3.4 && thing.hop === 0 && thing.speed === 0 && sin(clock * 2.1 + holder.position.x) > 0.96) thing.speed = 2
      if (thing.speed || thing.hop) {
        thing.speed -= 16 * delta
        thing.hop += thing.speed * delta
        if (thing.hop <= 0) thing.hop = thing.speed = 0
      }
      holder.position.y = thing.hop
      const squash = thing.hop ? 1 + clampTo(thing.speed * 0.03, -0.1, 0.12) : 1
      // It springs up a little too far.
      const grown = amount * (1 + 0.7 * sin(amount * PI) * (wanted === thing.weather ? 1 : 0) * amount)
      holder.scale.set(scale * grown, scale * grown * squash, scale * grown)
      thing.live(time, delta)
    }
    for (const { mesh, weather: kind, from, to } of bulk) {
      const amount = amounts[kind]
      mesh.visible = amount > 0.02 && to > back && from < ahead
      // Up out of the ground.
      mesh.position.y = (amount - 1) * 1.3
    }
    const paint = bow.material as THREE.ShaderMaterial
    const shown = amounts.sunny
    bow.visible = shown > 0.02
    if (bow.visible) {
      paint.uniforms.strength.value = shown * THREE.MathUtils.lerp(0.5, 0.75, there)
      paint.uniforms.clock.value = time
      const wide = THREE.MathUtils.lerp(light ? 8.5 : 13.5, 46, there)
      bow.position.set(eye.x * 0.6 + (light ? 0 : 1.5), THREE.MathUtils.lerp(-0.3, -6, there), eye.z - THREE.MathUtils.lerp(8, 58, there))
      bow.scale.set(wide, THREE.MathUtils.lerp(light ? 8 : 7.2, 34, there), 1)
    }
  }
  const clampTo = (value: number, low: number, high: number) => min(high, max(low, value))

  return {
    step,
    /** Makes what belongs to this weather, if it is not there yet. */
    prepare: (kind: Weather) => {
      for (const make of later[kind].splice(0)) make()
    },
    /** What can be pressed now. */
    targets: () => things.filter(({ holder }) => holder.visible).map(({ holder }) => holder),
    tap: (index: number) => {
      const thing = things[index]
      if (thing && !reducedMotion) thing.speed = 5.5
    },
  }
}
