import * as THREE from "three"
import type { Kit, Part } from "@/components/trip/kit"
import { BRIGHT, patti, peacock, rosette, scallops, sheet } from "@/components/trip/truck-art"

const BODY = "#12b5ab"
const BODY_DARK = "#0b8f8c"
const HOOD = "#fff3dc"
const CHROME = "#f4eee6"
const FRINGE = [BRIGHT.red, BRIGHT.yellow, BRIGHT.pink, BRIGHT.white, BRIGHT.orange, BRIGHT.blue]

/** A slice through the body: how far along, half its width, its bottom and top, how square its corners are. */
type Slice = [x: number, half: number, low: number, high: number, square: number]

/** Stretches a smooth skin over the slices, like pressed metal. */
function skin(slices: Slice[], detail = 8) {
  const ROUND = 32
  const curve = slices[0].map((_, k) => {
    const line = new THREE.CatmullRomCurve3(slices.map((slice, i) => new THREE.Vector3(i, slice[k], 0)), false, "centripetal")
    return (t: number) => line.getPoint(t).y
  })
  const rows = (slices.length - 1) * detail
  const points: number[] = []
  for (let j = 0; j <= rows; j += 1) {
    const [x, half, low, high, square] = curve.map((value) => value(j / rows))
    for (let i = 0; i < ROUND; i += 1) {
      const turn = (i / ROUND) * Math.PI * 2
      const [c, s] = [Math.cos(turn), Math.sin(turn)]
      const bend = 2 / Math.max(2, square)
      points.push(x, (low + high) / 2 + (Math.sign(s) * Math.abs(s) ** bend * (high - low)) / 2, Math.sign(c) * Math.abs(c) ** bend * half)
    }
  }
  const faces: number[] = []
  for (let j = 0; j < rows; j += 1)
    for (let i = 0; i < ROUND; i += 1) {
      const a = j * ROUND + i
      const b = j * ROUND + ((i + 1) % ROUND)
      faces.push(a, a + ROUND, b, b, a + ROUND, b + ROUND)
    }
  // Close both ends.
  for (const [row, flip] of [[0, false], [rows, true]] as const) {
    const middle = points.length / 3
    const first = row * ROUND
    points.push(points[first * 3], (points[(first + 8) * 3 + 1] + points[(first + 24) * 3 + 1]) / 2, 0)
    for (let i = 0; i < ROUND; i += 1) {
      const a = first + i
      const b = first + ((i + 1) % ROUND)
      faces.push(middle, flip ? b : a, flip ? a : b)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3))
  geometry.setIndex(faces)
  geometry.computeVertexNormals()
  return geometry
}

/** A Karachi rickshaw: pressed-metal nose, canvas hood, painted panels. It points along +x. */
export function createRickshaw({ keep, join, mesh, picture, add, cube, ball, tube, paint }: Kit) {
  const rickshaw = new THREE.Group()
  const cab = new THREE.Group()
  rickshaw.add(cab)

  const tub = keep(
    skin([
      [-1.5, 0.5, 0.52, 1.0, 4],
      [-1.42, 0.68, 0.4, 1.16, 6],
      [-1.0, 0.72, 0.36, 1.2, 8],
      [-0.55, 0.72, 0.36, 1.16, 8],
      [-0.36, 0.71, 0.36, 0.7, 7],
      [0.3, 0.7, 0.36, 0.64, 7],
      [0.5, 0.68, 0.36, 1.0, 6],
      [0.72, 0.63, 0.38, 1.22, 5],
      [1.02, 0.52, 0.5, 1.16, 3.6],
      [1.3, 0.37, 0.6, 1.02, 2.8],
      [1.44, 0.2, 0.7, 0.92, 2.2],
    ])
  )
  const cabin = keep(
    skin([
      [-1.48, 0.52, 1.02, 1.82, 4],
      [-1.4, 0.67, 1.02, 1.98, 5],
      [-1.0, 0.71, 1.02, 2.04, 7],
      [-0.62, 0.71, 1.02, 2.04, 8],
      [-0.56, 0.69, 1.04, 2.02, 8],
    ], 6)
  )
  const hood = keep(
    skin([
      [-1.6, 0.46, 1.78, 1.98, 2.6],
      [-1.5, 0.7, 1.78, 2.14, 3],
      [-0.9, 0.8, 1.84, 2.3, 3.2],
      [0.1, 0.8, 1.88, 2.32, 3.2],
      [0.72, 0.76, 1.9, 2.22, 3],
      [0.94, 0.62, 1.92, 2.08, 2.4],
    ])
  )
  const guard = keep(new THREE.TorusGeometry(0.4, 0.1, 8, 16, Math.PI * 0.95))
  const rim = keep(new THREE.TorusGeometry(1, 0.16, 8, 22))
  const parts: Part[] = [
    [tub, BODY, [0, 0, 0]],
    [cabin, BODY, [0, 0, 0]],
    [hood, HOOD, [0, 0, 0]],
    // Floor and seats.
    [cube, "#5a2346", [0, 0.66, 0], [0.9, 0.06, 1.26]],
    [cube, BRIGHT.red, [-0.46, 0.96, 0], [0.34, 0.2, 1.16]],
    [cube, BRIGHT.red, [-0.02, 0.92, 0], [0.34, 0.16, 0.66]],
    // Windscreen frame.
    [cube, BODY_DARK, [0.74, 1.23, 0], [0.12, 0.08, 1.24]],
    [cube, CHROME, [0.72, 1.56, 0], [0.04, 0.68, 0.04], [0, 0, 0.17]],
    // Bumper, number plate, tail.
    [cube, CHROME, [-1.54, 0.5, 0], [0.1, 0.12, 1.3]],
    [cube, BRIGHT.yellow, [-1.56, 0.74, 0], [0.04, 0.16, 0.5]],
    [guard, BRIGHT.red, [1.12, 0.36, 0], [1, 1, 1.9], [0, 0, 0.1]],
    [tube, "#3b3340", [0.98, 0.72, 0], [0.05, 0.6, 0.05], [0, 0, -0.3]],
    // Headlamp in its ring.
    [tube, CHROME, [1.4, 0.86, 0], [0.17, 0.16, 0.17], [0, 0, Math.PI / 2]],
    [ball, "#fff6cf", [1.47, 0.86, 0], [0.07, 0.14, 0.14]],
    // Handlebar.
    [tube, "#3b3340", [0.44, 1.22, 0], [0.03, 0.62, 0.03], [Math.PI / 2, 0, 0]],
    [tube, "#3b3340", [0.52, 1.04, 0], [0.035, 0.4, 0.035], [0, 0, 0.4]],
    // Roof rack rail.
    [tube, BRIGHT.red, [-0.35, 2.4, 0.45], [0.025, 1.5, 0.025], [0, 0, Math.PI / 2]],
    [tube, BRIGHT.red, [-0.35, 2.4, -0.45], [0.025, 1.5, 0.025], [0, 0, Math.PI / 2]],
  ]
  for (const z of [-1, 1]) {
    parts.push([tube, BODY_DARK, [0.73, 1.56, z * 0.6], [0.04, 0.76, 0.04], [0, 0, 0.17]])
    parts.push([tube, CHROME, [-0.5, 1.4, z * 0.7], [0.025, 0.9, 0.025]])
    parts.push([cube, BRIGHT.yellow, [-0.02, 0.69, z * 0.71], [0.74, 0.07, 0.06]])
    // Side lamps, mirrors, red tail lamps.
    parts.push([ball, "#ffb437", [1.1, 1.08, z * 0.4], [0.07, 0.06, 0.06]])
    parts.push([tube, CHROME, [0.72, 1.42, z * 0.78], [0.015, 0.34, 0.015], [Math.PI / 2.4, 0, 0]])
    parts.push([ball, CHROME, [0.73, 1.5, z * 0.95], [0.04, 0.11, 0.09]])
    parts.push([ball, BRIGHT.red, [-1.5, 0.92, z * 0.46], [0.05, 0.08, 0.08]])
    for (const x of [-1.05, -0.35, 0.35]) parts.push([tube, BRIGHT.red, [x, 2.32, z * 0.45], [0.02, 0.18, 0.02]])
  }
  // The driver: white shalwar kameez, waistcoat and a Sindhi cap.
  parts.push(
    [ball, "#fbf6ea", [0, 1.22, 0], [0.19, 0.32, 0.25]],
    [ball, "#4b2a63", [-0.015, 1.24, 0], [0.195, 0.25, 0.258]],
    [ball, "#c08559", [0.03, 1.62, 0], [0.135, 0.155, 0.135]],
    [ball, "#2b1a18", [0.15, 1.57, 0], [0.04, 0.024, 0.085]],
    [tube, BRIGHT.red, [0.02, 1.74, 0], [0.145, 0.11, 0.145]],
    [tube, BRIGHT.yellow, [0.02, 1.7, 0], [0.15, 0.025, 0.15]]
  )
  for (const z of [-0.24, 0.24]) parts.push([tube, "#fbf6ea", [0.22, 1.26, z], [0.05, 0.46, 0.05], [0, 0, 1.45]])
  cab.add(mesh(join(parts, false)))

  const glass = keep(new THREE.MeshLambertMaterial({ color: "#d5f6ff", transparent: true, opacity: 0.2, depthWrite: false }))
  add(cab, cube, glass, [0.73, 1.56, 0], [0.015, 0.66, 1.16], false).rotation.z = 0.17

  // --- Paintwork, laid on the flat sides -------------------------------------------------
  const square = keep(new THREE.PlaneGeometry(1, 1))
  const decal = (w: number, h: number, draw: Parameters<typeof sheet>[2]) =>
    keep(new THREE.MeshLambertMaterial({ map: picture(sheet(w, h, draw)), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }))
  const rear = decal(384, 288, (g, w, h) => {
    g.fillStyle = BRIGHT.red
    g.beginPath()
    g.roundRect(6, 6, w - 12, h - 12, 30)
    g.fill()
    g.save()
    g.clip()
    scallops(g, 6, 6, w - 12, h - 12, 17, BRIGHT.yellow, BRIGHT.red)
    g.restore()
    peacock(g, w / 2, h * 0.64, 100)
    rosette(g, 62, h - 66, 30, [BRIGHT.pink, BRIGHT.white, BRIGHT.yellow])
    rosette(g, w - 62, h - 66, 30, [BRIGHT.pink, BRIGHT.white, BRIGHT.yellow])
  })
  const window = decal(256, 160, (g, w, h) => {
    g.fillStyle = HOOD
    g.beginPath()
    g.roundRect(4, 4, w - 8, h - 8, 46)
    g.fill()
    g.fillStyle = "#4b2a63"
    g.beginPath()
    g.roundRect(20, 20, w - 40, h - 40, 34)
    g.fill()
    g.fillStyle = "rgb(255 255 255 / 0.22)"
    g.beginPath()
    g.moveTo(70, 20)
    g.lineTo(110, 20)
    g.lineTo(70, h - 20)
    g.lineTo(30, h - 20)
    g.fill()
  })
  const band = decal(512, 48, (g, w, h) => patti(g, 0, 0, w, h, [BRIGHT.red, BRIGHT.yellow, BRIGHT.pink, BRIGHT.white]))
  const flower = decal(128, 128, (g, w, h) => rosette(g, w / 2, h / 2, 60, [BRIGHT.pink, BRIGHT.yellow, BRIGHT.white]))
  for (const z of [-1, 1]) {
    const stick = (material: THREE.Material, x: number, y: number, off: number, w: number, h: number, lean = 0) => {
      const item = add(cab, square, material, [x, y, z * off], [w, h, 1], false)
      item.rotation.y = z > 0 ? lean : Math.PI - lean
    }
    stick(rear, -0.98, 0.82, 0.728, 0.78, 0.6)
    stick(window, -0.98, 1.55, 0.718, 0.62, 0.42)
    stick(band, -0.02, 0.5, 0.722, 2.0, 0.12)
    stick(flower, 0.78, 0.9, 0.63, 0.42, 0.42, 0.22)
  }
  const back = add(cab, square, window, [-1.51, 1.5, 0], [0.66, 0.4, 1], false)
  back.rotation.y = -Math.PI / 2

  // A small crown over the windscreen.
  const crownPaint = keep(
    new THREE.MeshLambertMaterial({
      alphaTest: 0.5,
      side: THREE.DoubleSide,
      map: picture(
        sheet(512, 256, (g, w, h) => {
          g.translate(w / 2, h)
          for (const [r, n, color, mark] of [
            [232, 11, BRIGHT.red, BRIGHT.yellow],
            [176, 9, BRIGHT.yellow, BRIGHT.red],
            [118, 7, BRIGHT.blue, BRIGHT.white],
          ] as const) {
            for (let i = 0; i < n; i += 1) {
              const turn = -Math.PI * ((i + 0.5) / n)
              for (const [far, size, fill] of [[r - 24, 26, color], [r - 22, 10, mark]] as const) {
                g.fillStyle = fill
                g.beginPath()
                g.arc(Math.cos(turn) * far, Math.sin(turn) * far, size, 0, 7)
                g.fill()
              }
            }
            g.fillStyle = color
            g.beginPath()
            g.arc(0, 0, r - 30, Math.PI, 0)
            g.fill()
          }
          rosette(g, 0, -42, 46)
        })
      ),
    })
  )
  const crown = add(cab, keep(new THREE.PlaneGeometry(0.92, 0.44)), crownPaint, [0.76, 2.36, 0])
  crown.rotation.y = Math.PI / 2

  // Fringe along the hood, which swings.
  const tint = new THREE.Color()
  const tassels = new THREE.InstancedMesh(keep(new THREE.ConeGeometry(0.035, 0.13, 6)), keep(new THREE.MeshLambertMaterial()), 34)
  for (let i = 0; i < tassels.count; i += 1) tassels.setColorAt(i, tint.set(FRINGE[Math.floor(i / 2) % 6]))
  tassels.frustumCulled = false
  cab.add(keep(tassels))

  const wheelParts: Part[] = [
    [tube, "#2b2430", [0, 0, 0], [0.31, 0.15, 0.31], [Math.PI / 2, 0, 0]],
    [tube, CHROME, [0, 0, 0], [0.19, 0.17, 0.19], [Math.PI / 2, 0, 0]],
    [tube, BRIGHT.red, [0, 0, 0], [0.09, 0.19, 0.09], [Math.PI / 2, 0, 0]],
    [rim, "#2b2430", [0, 0, 0], [0.27, 0.27, 0.46]],
  ]
  for (let i = 0; i < 5; i += 1) wheelParts.push([ball, BRIGHT.yellow, [Math.cos(i * 1.257) * 0.14, Math.sin(i * 1.257) * 0.14, 0], [0.025, 0.025, 0.1]])
  const wheelShape = join(wheelParts, false)
  const wheels = ([[1.12, 0], [-1, -0.6], [-1, 0.6]] as const).map(([x, z]) => {
    const wheel = mesh(wheelShape)
    wheel.position.set(x, 0.32, z)
    rickshaw.add(wheel)
    return wheel
  })
  // Wheel arches.
  for (const z of [-0.7, 0.7]) add(cab, tube, paint("#0a6f70"), [-1, 0.4, z], [0.39, 0.05, 0.39], false).rotation.x = Math.PI / 2

  return { rickshaw, cab, wheels, tassels, crownPaint }
}
