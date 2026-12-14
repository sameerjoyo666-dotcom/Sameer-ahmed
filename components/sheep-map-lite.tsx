"use client"

/* eslint-disable @next/next/no-img-element -- fixed, already sized pictures */

/**
 * The sheep map for phones and tablets. Live 3D crashed some phones here, so this version
 * moves ready-made pictures of the same land and sheep around on one small canvas.
 * The pictures in public/images/sheep were taken from sheep-map-scene.tsx.
 */

import * as React from "react"
import { RIVER_WIDTH, TREES, riverX, type Land } from "@/components/sheep-map-land"
import type { FarmHandle, SceneProps, SheepMode, SheepTag } from "@/components/sheep-map-scene"

/** The camera the pictures were taken with: metres on the land to places on the stage. */
const CAMERA = {
  tall: [5.081666, 0, 0, 0, 0, 2.665899, -0.77537, -0.768353, 0, -3.200423, -0.645871, -0.640026, 0, -1.599539, 59.929561, 61.378162],
  wide: [2.570295, 0, 0, 0, 0, 2.671651, -0.774208, -0.767201, 0, -3.195623, -0.647264, -0.641407, 0, -1.60299, 52.865702, 54.37823],
}

const MAX_SHEEP = 24
const CELL = 112
/** Width of one cell of the flock picture, in metres. */
const CELL_METRES = 3.6
const DIRECTIONS = 24
const POSE = { stand: 0, nodding: 1, graze: 2, left: 3, right: 4 }
const GRAVITY = 30
const REGROW = 50
const OBEY = 9
const EDGE = 1.5
const COS_PITCH = Math.cos((51 * Math.PI) / 180)

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
const damp = (from: number, to: number, rate: number, delta: number) =>
  to + (from - to) * Math.exp(-rate * delta)
const turnRange = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle))

interface Sheep {
  id: number
  tag: SheepTag
  x: number
  z: number
  size: number
  heading: number
  aim: number
  speed: number
  mode: Exclude<SheepMode, "jump">
  left: number
  stride: number
  nod: number
  height: number
  rise: number
  jumping: boolean
  crouch: number
  squash: number
  squashSpeed: number
  leaving: boolean
  shrink: number
}

type LiteProps = Omit<SceneProps, "onDraw" | "onLost">
type Callbacks = Pick<LiteProps, "speed" | "onSelect" | "onCount" | "onBox">

interface Pictures {
  flock: HTMLImageElement
  trees: HTMLImageElement
  clouds: HTMLImageElement
}

/** A soft round mark, used for shadows and for eaten grass. */
function softMark(draw: (g: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 64
  draw(canvas.getContext("2d")!)
  return canvas
}

function createFlock(
  canvas: HTMLCanvasElement,
  pictures: Pictures,
  land: Land,
  tags: SheepTag[],
  newTag: SheepTag,
  reducedMotion: boolean,
  callbacks: () => Callbacks
) {
  const g = canvas.getContext("2d")!
  const { width: W, depth: D } = land
  const m = W < D ? CAMERA.tall : CAMERA.wide
  const treeScale = 0.75 + 0.25 * Math.min(1, W / 30)
  const trees = TREES.map((tree) => ({
    x: (tree.u - 0.5) * W,
    z: (tree.v - 0.5) * D,
    size: tree.size * treeScale,
  }))

  let stageW = 1
  let stageH = 1
  let dots = 1
  const resize = () => {
    stageW = canvas.clientWidth || 1
    stageH = canvas.clientHeight || 1
    dots = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.round(stageW * dots)
    canvas.height = Math.round(stageH * dots)
  }
  resize()

  /** Place on the stage in pixels, and how many pixels a metre takes up there. */
  const toStage = (x: number, y: number, z: number) => {
    const w = m[7] * y + m[11] * z + m[15]
    return {
      x: (((m[0] * x) / w + 1) / 2) * stageW,
      y: ((1 - (m[5] * y + m[9] * z + m[13]) / w) / 2) * stageH,
      metre: (stageW / 2) * (m[0] / w),
    }
  }

  const shadow = softMark((s) => {
    const fade = s.createRadialGradient(32, 32, 10, 32, 32, 32)
    fade.addColorStop(0, "rgb(10 26 8 / 1)")
    fade.addColorStop(1, "rgb(10 26 8 / 0)")
    s.fillStyle = fade
    s.fillRect(0, 0, 64, 64)
  })
  const soil = softMark((s) => {
    for (let i = 0; i < 260; i += 1) {
      const far = Math.sqrt(Math.random()) * 27
      const turn = Math.random() * 7
      s.globalAlpha = 0.5 * (1 - far / 32)
      s.fillStyle = i % 3 ? "#8f6a35" : "#a98749"
      s.beginPath()
      s.arc(32 + Math.cos(turn) * far, 32 + Math.sin(turn) * far, 1.5 + Math.random() * 3, 0, 7)
      s.fill()
    }
  })

  // --- The flock ----------------------------------------------------------------
  const flock: Sheep[] = []
  let patches: { x: number; z: number; bare: number }[] = []
  let nextId = 0
  let selected: Sheep | null = null
  let reported = ""
  let clock = 0
  let regrowing = false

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

  const bank = RIVER_WIDTH / 2 + 1.05
  const settle = (sheep: { x: number; z: number }) => {
    sheep.z = clamp(sheep.z, -D / 2 + EDGE, D / 2 - EDGE)
    const river = riverX(land, sheep.z)
    const goLeft = sheep.x < river && river - bank > -W / 2 + EDGE
    sheep.x = goLeft
      ? clamp(sheep.x, -W / 2 + EDGE, river - bank)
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
  const roomAt = (spot: { x: number; z: number }) =>
    Math.min(99, ...flock.map((other) => Math.hypot(other.x - spot.x, other.z - spot.z)))

  const create = (tag: SheepTag, x: number, z: number, drop: boolean) => {
    if (flock.length >= MAX_SHEEP) return null
    const heading = drop ? -0.9 + Math.random() * 1.8 : Math.random() * Math.PI * 2
    const sheep: Sheep = {
      id: nextId,
      tag,
      x,
      z,
      size: 0.92 + Math.random() * 0.22,
      heading,
      aim: heading,
      speed: 0,
      mode: drop ? "idle" : Math.random() < 0.45 ? "walk" : Math.random() < 0.7 ? "graze" : "idle",
      left: drop ? 2.4 : 1 + Math.random() * 5,
      stride: Math.random() * 6,
      nod: 0,
      height: drop && !reducedMotion ? 7 : 0,
      rise: 0,
      jumping: false,
      crouch: 0,
      squash: 1,
      squashSpeed: 0,
      leaving: false,
      shrink: 1,
    }
    settle(sheep)
    nextId += 1
    flock.push(sheep)
    if (drop) callbacks().onCount(here())
    return sheep
  }

  /** The emptiest of a few random places. */
  const emptySpot = (wide: number, deep: number, tries: number) => {
    const spots = Array.from({ length: tries }, () => {
      const spot = { x: (Math.random() - 0.5) * W * wide, z: (Math.random() - 0.5) * D * deep }
      settle(spot)
      return spot
    })
    return spots.sort((a, b) => roomAt(b) - roomAt(a))[0]
  }
  for (const tag of tags) {
    const spot = emptySpot(1, 1, 14)
    create(tag, spot.x, spot.z, false)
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
    const away = (dx: number, dz: number, push: number) => {
      const far = Math.hypot(dx, dz) || 0.01
      x += (dx / far) * push
      z += (dz / far) * push
    }
    for (const other of flock) {
      if (other === sheep || other.leaving) continue
      const far = Math.hypot(sheep.x - other.x, sheep.z - other.z)
      if (far < 3.2) away(sheep.x - other.x, sheep.z - other.z, ((3.2 - far) / 3.2) * 1.7)
    }
    const pushFrom = (gap: number) => clamp((2.6 - gap) / 2.6, 0, 1) * 2.4
    x += pushFrom(sheep.x + W / 2 - EDGE) - pushFrom(W / 2 - EDGE - sheep.x)
    z += pushFrom(sheep.z + D / 2 - EDGE) - pushFrom(D / 2 - EDGE - sheep.z)
    const fromRiver = sheep.x - riverX(land, sheep.z)
    x += Math.sign(fromRiver) * pushFrom(Math.abs(fromRiver) - bank)
    for (const tree of trees) {
      const far = Math.hypot(sheep.x - tree.x, sheep.z - tree.z)
      away(sheep.x - tree.x, sheep.z - tree.z, pushFrom(far - 1.15 * tree.size - 0.9))
    }
    const want = Math.atan2(x, z)
    sheep.aim += turnRange(want - sheep.aim) * Math.min(1, delta * 1.6)
    return want
  }

  const eat = (sheep: Sheep, amount: number) => {
    const x = sheep.x + Math.sin(sheep.heading) * 1.3 * sheep.size
    const z = sheep.z + Math.cos(sheep.heading) * 1.3 * sheep.size
    if (Math.abs(x) > W / 2 - 0.8 || Math.abs(z) > D / 2 - 0.8) return
    const patch = patches.find((p) => Math.hypot(p.x - x, p.z - z) < 0.7)
    if (patch) patch.bare = Math.min(1, patch.bare + amount * 0.5)
    else if (patches.length < 60) patches.push({ x, z, bare: amount * 0.5 })
  }

  const move = (sheep: Sheep, delta: number, quick: number) => {
    if (sheep.leaving) sheep.shrink = reducedMotion ? 0 : Math.max(0, sheep.shrink - delta * 5)
    const grounded = sheep.height === 0 && sheep.crouch === 0
    if (grounded && !sheep.leaving) {
      sheep.left -= quick
      if (sheep.left <= 0) think(sheep)
    }
    const walking = sheep.mode === "walk" && grounded && !reducedMotion
    const gap = turnRange((walking ? steer(sheep, quick) : sheep.aim) - sheep.heading)
    const rate = walking ? quick * 2.2 : delta * 7
    sheep.heading = turnRange(sheep.heading + (reducedMotion ? gap : gap * Math.min(1, rate)))
    sheep.speed = damp(sheep.speed, walking ? 1.35 * (1 - Math.min(0.7, Math.abs(gap) * 0.4)) : 0, 6, delta)
    sheep.x += Math.sin(sheep.heading) * sheep.speed * quick
    sheep.z += Math.cos(sheep.heading) * sheep.speed * quick
    sheep.stride += sheep.speed * quick * 5.2

    const eating = sheep.mode === "graze" && grounded && !sheep.leaving
    sheep.nod = reducedMotion ? Number(eating) : damp(sheep.nod, Number(eating), 6, delta)
    if (eating && sheep.nod > 0.8) eat(sheep, quick)

    if (sheep.crouch > 0) {
      sheep.crouch = Math.max(0, sheep.crouch - delta)
      sheep.squashSpeed -= delta * 60
      if (sheep.crouch === 0) sheep.rise = 9.2
    }
    if (sheep.rise !== 0 || sheep.height > 0) {
      sheep.rise -= GRAVITY * delta
      sheep.height += sheep.rise * delta
      if (sheep.height <= 0) {
        const hit = -sheep.rise
        sheep.height = 0
        sheep.jumping = false
        sheep.squashSpeed -= hit * 0.62
        sheep.rise = hit > 5 ? hit * 0.26 : 0
      }
    }
    if (reducedMotion) return
    const stretch = 1 + Math.min(0.22, Math.abs(sheep.rise) * 0.016)
    sheep.squashSpeed += ((stretch - sheep.squash) * 300 - sheep.squashSpeed * 15) * delta
    sheep.squash = clamp(sheep.squash + sheep.squashSpeed * delta, 0.55, 1.4)
  }

  const unpile = (delta: number) => {
    flock.forEach((a, i) => {
      for (const b of flock.slice(i + 1)) {
        if (a.leaving || b.leaving) continue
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
    })
    flock.forEach(settle)
  }

  // --- Drawing --------------------------------------------------------------------
  const drawSheep = (sheep: Sheep) => {
    const s = sheep.size * sheep.shrink
    const bob = Math.abs(Math.sin(sheep.stride)) * 0.07 * Math.min(1, sheep.speed)
    const feet = toStage(sheep.x, sheep.height + bob, sheep.z)
    const middle = toStage(sheep.x, sheep.height + bob + 0.95 * s, sheep.z)
    const swing = Math.sin(sheep.stride)
    const pose =
      sheep.speed > 0.3 && Math.abs(swing) > 0.5
        ? swing > 0
          ? POSE.left
          : POSE.right
        : sheep.nod > 0.72
          ? POSE.graze
          : sheep.nod > 0.28
            ? POSE.nodding
            : POSE.stand
    const turn = Math.round((sheep.heading / (Math.PI * 2)) * DIRECTIONS)
    const direction = ((turn % DIRECTIONS) + DIRECTIONS) % DIRECTIONS
    const side = CELL_METRES * s * middle.metre
    const wide = side / Math.sqrt(sheep.squash)
    const tall = side * sheep.squash
    const y = feet.y - (feet.y - middle.y) * sheep.squash
    g.drawImage(pictures.flock, direction * CELL, pose * CELL, CELL, CELL, middle.x - wide / 2, y - tall / 2, wide, tall)
  }
  const flatMark = (mark: HTMLCanvasElement, x: number, z: number, wide: number, deep: number, alpha: number) => {
    const at = toStage(x, 0, z)
    const w = wide * at.metre * 2
    const h = deep * at.metre * 2 * 0.78
    g.globalAlpha = alpha
    g.drawImage(mark, at.x - w / 2, at.y - h / 2, w, h)
    g.globalAlpha = 1
  }

  const draw = () => {
    g.setTransform(dots, 0, 0, dots, 0, 0)
    g.clearRect(0, 0, stageW, stageH)
    for (const patch of patches) flatMark(soil, patch.x, patch.z, 1.25, 1.25, Math.min(1, patch.bare * 1.3) * 0.9)
    for (const sheep of flock) {
      const s = sheep.size * sheep.shrink
      const lift = 1 / (1 + sheep.height * 0.35)
      flatMark(shadow, sheep.x + (0.5 + sheep.height * 0.3) * s, sheep.z + 0.1 * s, 1.4 * s, 1.05 * s, 0.5 * lift)
    }
    // Far things first, so a near tree covers the sheep behind it.
    const things = [
      ...flock.map((sheep) => ({ z: sheep.z, paint: () => drawSheep(sheep) })),
      ...trees.map((tree) => ({
        z: tree.z,
        paint: () => {
          const at = toStage(tree.x, 1.5 * tree.size, tree.z)
          const r = 1.75 * tree.size * at.metre
          const left = Math.max(0, at.x - r)
          const top = Math.max(0, at.y - r)
          const w = Math.min(stageW, at.x + r) - left
          const h = Math.min(stageH, at.y + r) - top
          const k = pictures.trees.naturalWidth / stageW
          const q = pictures.trees.naturalHeight / stageH
          g.drawImage(pictures.trees, left * k, top * q, w * k, h * q, left, top, w, h)
        },
      })),
    ]
    things.sort((a, b) => a.z - b.z).forEach((thing) => thing.paint())
    const drift = reducedMotion ? 0 : Math.sin(clock * 0.07) * stageW * 0.03
    g.drawImage(pictures.clouds, drift, 0, stageW, stageH)
  }

  const step = (delta: number) => {
    const { speed, onBox } = callbacks()
    const quick = delta * speed
    clock += quick
    flock.forEach((sheep) => move(sheep, delta, quick))
    unpile(delta)
    for (let i = flock.length - 1; i >= 0; i -= 1) if (flock[i].shrink <= 0) flock.splice(i, 1)
    for (const patch of patches) patch.bare -= regrowing ? delta * 3 : delta / REGROW
    patches = patches.filter((patch) => patch.bare > 0)
    if (!patches.length) regrowing = false
    draw()
    report()
    if (selected) {
      const s = selected.size
      const at = toStage(selected.x, 0.95 * s + selected.height, selected.z)
      const top = toStage(selected.x, 2.3 * s + selected.height, selected.z)
      onBox({ x: at.x, y: at.y, size: (Math.abs(at.y - top.y) / COS_PITCH) * 2 })
    }
  }

  // --- Taps -------------------------------------------------------------------------
  const onClick = (event: MouseEvent) => {
    const r = canvas.getBoundingClientRect()
    const x = event.clientX - r.left
    const y = event.clientY - r.top
    let best: Sheep | null = null
    for (const sheep of flock) {
      if (sheep.leaving) continue
      const at = toStage(sheep.x, 0.95 * sheep.size + sheep.height, sheep.z)
      // At least a fingertip wide. The nearest sheep is the one in front.
      const reach = Math.max(22, 1.1 * sheep.size * at.metre)
      if (Math.hypot(at.x - x, at.y - y) < reach && (!best || sheep.z > best.z)) best = sheep
    }
    choose(best)
  }
  canvas.addEventListener("click", onClick)

  const handle: FarmHandle = {
    add() {
      const spot = emptySpot(0.55, 0.6, 10)
      const sheep = create(newTag, spot.x, spot.z, true)
      if (sheep) choose(sheep)
    },
    addAt: () => false,
    act(mode) {
      if (!selected || selected.leaving) return
      if (mode === "jump") {
        if (!selected.jumping && selected.height === 0 && !reducedMotion) {
          selected.jumping = true
          selected.crouch = 0.11
        }
      } else {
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
      const sheep = create(selected.tag, selected.x + 2.2, selected.z + 0.4, true)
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
      regrowing = true
    },
  }

  flock.forEach((sheep) => sheep.mode === "graze" && eat(sheep, 1.6))
  callbacks().onCount(here())
  return { step, draw, resize, handle, dispose: () => canvas.removeEventListener("click", onClick) }
}

const load = async (src: string) => {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}

export default function SheepMapLite({
  running,
  tags,
  newTag,
  land,
  speed,
  reducedMotion,
  handleRef,
  onSelect,
  onCount,
  onBox,
}: LiteProps & { running: boolean }) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const callbacks = React.useRef<Callbacks>({ speed, onSelect, onCount, onBox })
  const [engine, setEngine] = React.useState<ReturnType<typeof createFlock> | null>(null)
  const [failed, setFailed] = React.useState(false)
  const folder = `/images/sheep/${land.width < land.depth ? "tall" : "wide"}`

  React.useLayoutEffect(() => {
    callbacks.current = { speed, onSelect, onCount, onBox }
  }, [speed, onSelect, onCount, onBox])

  React.useEffect(() => {
    let made: ReturnType<typeof createFlock> | null = null
    let alive = true
    Promise.all([load("/images/sheep/flock.webp"), load(`${folder}-trees.webp`), load(`${folder}-clouds.webp`)]).then(
      ([flock, trees, clouds]) => {
        if (!alive || !canvasRef.current) return
        made = createFlock(canvasRef.current, { flock, trees, clouds }, land, tags, newTag, reducedMotion, () => callbacks.current)
        handleRef.current = made.handle
        made.draw()
        setEngine(made)
      },
      () => alive && setFailed(true)
    )
    return () => {
      alive = false
      made?.dispose()
      handleRef.current = null
      callbacks.current.onSelect(null)
    }
  }, [folder, land, tags, newTag, reducedMotion, handleRef])

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!engine || !canvas) return
    const observer = new ResizeObserver(() => {
      engine.resize()
      engine.draw()
    })
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [engine])

  React.useEffect(() => {
    if (!engine || !running) return
    let frame = 0
    let last = performance.now()
    const loop = (now: number) => {
      engine.step(clamp((now - last) / 1000, 0, 0.05))
      last = now
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [engine, running])

  // The section shows the names as a list instead.
  if (failed) throw new Error("The sheep pictures did not load")

  return (
    <>
      <img src={`${folder}-land.webp`} alt="" draggable={false} className="absolute inset-0 h-full w-full" />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full touch-pan-y" />
    </>
  )
}
