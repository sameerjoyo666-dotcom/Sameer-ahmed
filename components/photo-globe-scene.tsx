"use client"

import * as React from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import * as THREE from "three"
import { FRAME, frameAspect } from "@/lib/gallery-types"

export interface GlobePhoto {
  id: string
  title: string
  text: string
  width: number
  height: number
  small: string
  large: string
}

/** Where a tile sits on screen, relative to the middle of the stage. */
export interface TilePose {
  x: number
  y: number
  height: number
  angle: number
  pointer: { x: number; y: number }
}

export interface GlobeHandle {
  /** Hides a tile, freezes the globe and draws what is left onto `blurred`. */
  take: (tile: number, blurred: HTMLCanvasElement) => TilePose
  /** Puts the tile back. `rest` keeps it from reopening until the mouse has left it. */
  release: (rest: boolean) => void
  /** The tile showing a photo that is closest to straight ahead. */
  nearest: (photo: number) => number
}

interface SceneProps {
  photos: GlobePhoto[]
  reducedMotion: boolean
  /** 0 is outside looking at the globe, 1 is inside it. */
  getProgress: () => number
  onInside: (inside: boolean) => void
  /** `byHover` is true when the mouse only rested on the tile, which is enough inside the globe. */
  onPick: (tile: number, photo: number, byHover: boolean) => void
  handleRef: React.RefObject<GlobeHandle | null>
}

const RADIUS = 5
const TILE = 0.72
const FOV = 45
const INSIDE_Z = 3
/** Short rest before a hovered photo opens, so sweeping the mouse across does not flash. */
const HOVER_SECONDS = 0.2

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  }
`

// Tiles read correctly from both sides, so nothing has to turn round as the camera flies in.
const fragmentShader = /* glsl */ `
  uniform sampler2D map;
  uniform float aspect;
  uniform float loaded;
  uniform vec3 frameColor;
  varying vec2 vUv;

  float box(vec2 p, vec2 halfSize, float r) {
    vec2 q = abs(p) - halfSize + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 uv = gl_FrontFacing ? vUv : vec2(1.0 - vUv.x, vUv.y);
    vec2 outer = vec2(aspect, 1.0) * 0.5;
    vec2 p = (uv - 0.5) * 2.0 * outer;
    float edge = box(p, outer, 0.055);
    float alpha = 1.0 - smoothstep(-fwidth(edge), 0.0, edge);
    if (alpha < 0.02) discard;

    vec2 inner = outer - ${FRAME.toFixed(3)};
    float photoEdge = box(p, inner, 0.03);
    vec4 photo = texture2D(map, p / inner * 0.5 + 0.5);
    float inPhoto = (1.0 - smoothstep(-fwidth(photoEdge), 0.0, photoEdge)) * loaded * photo.a;
    gl_FragColor = vec4(mix(frameColor, photo.rgb, inPhoto), alpha);
    #include <colorspace_fragment>
  }
`

/** Repeatable random numbers, so the globe looks the same on every visit. */
function seeded(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

interface Tile {
  photo: number
  /** Index within that photo's instanced mesh. */
  slot: number
  position: THREE.Vector3
  rotation: THREE.Quaternion
  delay: number
  scale: number
}

/** Rows of evenly spaced tiles, as in the reference. Photos repeat until the globe is full. */
function layTiles(count: number): Tile[] {
  const random = seeded(7)
  const step = Math.sqrt((4 * Math.PI) / Math.max(210, count * 1.1))
  const rows = Math.round(Math.PI / step)
  const slots = new Map<number, number>()
  const tiles: Tile[] = []
  let deck: number[] = []
  for (let row = 0; row < rows; row += 1) {
    const latitude = ((row + 0.5) / rows - 0.5) * Math.PI
    const across = Math.max(3, Math.round((2 * Math.PI * Math.cos(latitude)) / step))
    const turn = random() * Math.PI * 2
    for (let i = 0; i < across; i += 1) {
      if (!deck.length) {
        deck = Array.from({ length: count }, (_, n) => n)
        for (let n = deck.length - 1; n > 0; n -= 1) {
          const other = Math.floor(random() * (n + 1))
          ;[deck[n], deck[other]] = [deck[other], deck[n]]
        }
      }
      const photo = deck.pop()!
      const slot = slots.get(photo) ?? 0
      slots.set(photo, slot + 1)
      const longitude = turn + (i / across) * Math.PI * 2
      const out = new THREE.Vector3(
        Math.cos(latitude) * Math.sin(longitude),
        Math.sin(latitude),
        Math.cos(latitude) * Math.cos(longitude)
      )
      const east = new THREE.Vector3(Math.cos(longitude), 0, -Math.sin(longitude))
      const north = new THREE.Vector3().crossVectors(out, east)
      tiles.push({
        photo,
        slot,
        position: out.clone().multiplyScalar(RADIUS),
        rotation: new THREE.Quaternion().setFromRotationMatrix(
          new THREE.Matrix4().makeBasis(east, north, out)
        ),
        delay: random() * 1.15,
        scale: 1,
      })
    }
  }
  return tiles
}

const { damp, clamp, lerp } = THREE.MathUtils

type SceneCallbacks = Pick<SceneProps, "getProgress" | "onInside" | "onPick">

interface EngineOptions {
  group: THREE.Group
  scene: THREE.Scene
  lens: THREE.PerspectiveCamera
  gl: THREE.WebGLRenderer
  photos: GlobePhoto[]
  reducedMotion: boolean
  callbacks: () => SceneCallbacks
}

function createGlobe({ group, scene, lens, gl, photos, reducedMotion, callbacks }: EngineOptions) {
  const canvas = gl.domElement
  const tiles = layTiles(photos.length)
  const geometry = new THREE.PlaneGeometry(1, 1)
  const loader = new THREE.TextureLoader()
  const blank = new THREE.Texture()
  const textures: THREE.Texture[] = []
  let alive = true

  const sizes = photos.map((photo) => {
    const aspect = frameAspect(photo.width, photo.height)
    // Same area for every shape, so wide and tall photos feel equally big.
    const height = Math.min(TILE / Math.sqrt(aspect), 1.06, 1.06 / aspect)
    return { aspect, width: height * aspect, height }
  })

  const meshes = photos.map((photo, i) => {
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      side: THREE.DoubleSide,
      alphaToCoverage: true,
      uniforms: {
        map: { value: blank },
        aspect: { value: sizes[i].aspect },
        loaded: { value: 0 },
        frameColor: { value: new THREE.Color("#dddcd9") },
      },
    })
    loader.load(photo.small, (texture) => {
      if (!alive) return texture.dispose()
      texture.colorSpace = THREE.SRGBColorSpace
      texture.anisotropy = 8
      textures.push(texture)
      material.uniforms.map.value = texture
      material.uniforms.loaded.value = 1
    })
    const count = tiles.filter((tile) => tile.photo === i).length
    const mesh = new THREE.InstancedMesh(geometry, material, count)
    mesh.frustumCulled = false
    mesh.userData.photo = i
    // Every tile stays on the sphere, so the bounds never need recomputing.
    mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(), RADIUS + 2)
    group.add(mesh)
    return mesh
  })
  const tileAt = new Map(tiles.map((tile, i) => [`${tile.photo}:${tile.slot}`, i]))

  // --- Motion -----------------------------------------------------------------
  let age = 0
  let yaw = 0.4
  let tilt = 0.12
  let spinX = 0
  let spinY = 0
  let drift = 1
  let progress = callbacks().getProgress()
  let inside = false
  let hovered = -1
  let taken = -1
  let rested = 0
  /** Just closed: stays closed until the mouse leaves it. */
  let spared = -1
  let mouse = false
  let tapped = -1
  let frozen = false
  let drag: { id: number; x: number; y: number; moved: number; time: number } | null = null
  const pointer = new THREE.Vector2(9, 9)
  const ray = new THREE.Raycaster()
  const matrix = new THREE.Matrix4()
  const size = new THREE.Vector3()

  const placeTiles = (delta: number) => {
    tiles.forEach((tile, i) => {
      const t = reducedMotion ? 1 : clamp((age - tile.delay) / 0.4, 0, 1)
      const intro = 1 - (1 - t) ** 3
      tile.scale = damp(tile.scale, i === hovered ? 1.2 : 1, reducedMotion ? 1000 : 14, delta)
      const s = i === taken ? 0.0001 : Math.max(0.0001, intro * tile.scale)
      const { width, height } = sizes[tile.photo]
      matrix.compose(tile.position, tile.rotation, size.set(width * s, height * s, 1))
      meshes[tile.photo].setMatrixAt(tile.slot, matrix)
    })
    meshes.forEach((mesh) => (mesh.instanceMatrix.needsUpdate = true))
  }

  const placeCamera = () => {
    const half = Math.atan(Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * Math.min(1, lens.aspect))
    const away = RADIUS / Math.sin(half * 0.75)
    const t = progress * progress * (3 - 2 * progress)
    lens.position.set(0, 0, lerp(away, INSIDE_Z, t))
    group.rotation.set(tilt, yaw, 0)
    lens.updateMatrixWorld()
    group.updateMatrixWorld()
  }

  const hit = () => {
    ray.setFromCamera(pointer, lens)
    const found = ray.intersectObjects(meshes, false)[0]
    if (!found || found.instanceId === undefined) return -1
    return tileAt.get(`${found.object.userData.photo}:${found.instanceId}`) ?? -1
  }

  const step = (delta: number) => {
    if (frozen) return
    age += delta
    const goal = callbacks().getProgress()
    progress = reducedMotion ? goal : damp(progress, goal, 7, delta)
    if (!drag) {
      yaw += spinX * delta
      tilt = clamp(tilt + spinY * delta, -1.1, 1.1)
      spinX = damp(spinX, 0, 2.6, delta)
      spinY = damp(spinY, 0, 2.6, delta)
      drift = damp(drift, hovered >= 0 ? 0 : 1, 4, delta)
      if (!reducedMotion) yaw += 0.09 * drift * delta
    }
    placeCamera()
    if (lens.position.z < RADIUS !== inside) {
      inside = !inside
      callbacks().onInside(inside)
    }
    const before = hovered
    hovered = drag || pointer.x > 1 ? -1 : hit()
    if (hovered !== spared && pointer.x <= 1) spared = -1
    const settled = Math.abs(goal - progress) < 0.01 && Math.abs(spinX) + Math.abs(spinY) < 0.6
    const waiting = inside && mouse && settled && hovered >= 0 && hovered !== spared
    rested = waiting && hovered === before ? rested + delta : 0
    canvas.style.cursor = drag ? "grabbing" : hovered >= 0 ? "pointer" : "grab"
    placeTiles(delta)
    if (rested >= HOVER_SECONDS) {
      rested = 0
      callbacks().onPick(hovered, tiles[hovered].photo, true)
    }
  }

  // --- Pointer ------------------------------------------------------------------
  const aim = (event: PointerEvent) => {
    mouse = event.pointerType === "mouse"
    const r = canvas.getBoundingClientRect()
    pointer.set(
      ((event.clientX - r.left) / r.width) * 2 - 1,
      1 - ((event.clientY - r.top) / r.height) * 2
    )
  }
  const onDown = (event: PointerEvent) => {
    if (frozen || drag || event.button !== 0) return
    aim(event)
    spinX = spinY = 0
    drag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      moved: 0,
      time: event.timeStamp,
    }
    canvas.setPointerCapture(event.pointerId)
  }
  const onMove = (event: PointerEvent) => {
    if (event.pointerType === "mouse" || drag) aim(event)
    if (!drag || drag.id !== event.pointerId) return
    const dx = event.clientX - drag.x
    const dy = event.clientY - drag.y
    const seconds = Math.max(0.008, (event.timeStamp - drag.time) / 1000)
    // Inside, the far wall is what you are holding, so it turns the other way.
    const grip = inside ? -0.0022 : 0.005
    // On touch screens, up and down belongs to the page.
    const lift = event.pointerType === "mouse" ? dy * grip : 0
    yaw += dx * grip
    tilt = clamp(tilt + lift, -1.1, 1.1)
    if (!reducedMotion) {
      spinX = lerp(spinX, clamp((dx * grip) / seconds, -7, 7), 0.5)
      spinY = lerp(spinY, clamp(lift / seconds, -5, 5), 0.5)
    }
    drag.x = event.clientX
    drag.y = event.clientY
    drag.moved += Math.hypot(dx, dy)
    drag.time = event.timeStamp
  }
  const onUp = (event: PointerEvent) => {
    if (!drag || drag.id !== event.pointerId) return
    const isTap = event.type === "pointerup" && drag.moved < 7
    // Held still before letting go: no throw.
    if (event.timeStamp - drag.time > 90) spinX = spinY = 0
    drag = null
    tapped = isTap ? hit() : -1
    if (event.pointerType !== "mouse") pointer.set(9, 9)
  }
  // Opens on the click, not on release: on phones the click comes later and would
  // land on the photo that had just opened, closing it again.
  const onClick = () => {
    const tile = tapped
    tapped = -1
    if (tile >= 0) callbacks().onPick(tile, tiles[tile].photo, false)
  }
  const onEnter = (event: PointerEvent) => {
    if (event.pointerType === "mouse") aim(event)
  }
  const onLeave = () => {
    if (!drag) pointer.set(9, 9)
  }
  canvas.style.touchAction = "pan-y"
  canvas.addEventListener("pointerdown", onDown)
  canvas.addEventListener("pointermove", onMove)
  canvas.addEventListener("pointerup", onUp)
  canvas.addEventListener("click", onClick)
  canvas.addEventListener("pointercancel", onUp)
  canvas.addEventListener("pointerenter", onEnter)
  canvas.addEventListener("pointerleave", onLeave)

  // --- Opening a photo ------------------------------------------------------------
  const at = new THREE.Vector3()
  const toScreen = (tile: Tile, lift: number) => {
    at.set(0, lift, 0).applyQuaternion(tile.rotation).add(tile.position)
    group.localToWorld(at).project(lens)
    return { x: (at.x * canvas.clientWidth) / 2, y: (-at.y * canvas.clientHeight) / 2 }
  }
  const handle: GlobeHandle = {
    take(index, blurred) {
      const tile = tiles[index]
      const half = (sizes[tile.photo].height * tile.scale) / 2
      const top = toScreen(tile, half)
      const bottom = toScreen(tile, -half)
      taken = index
      hovered = -1
      frozen = true
      tile.scale = 1
      placeTiles(0)
      gl.render(scene, lens)
      blurred.width = Math.max(1, Math.round(canvas.clientWidth / 3))
      blurred.height = Math.max(1, Math.round(canvas.clientHeight / 3))
      blurred.getContext("2d")?.drawImage(canvas, 0, 0, blurred.width, blurred.height)
      return {
        x: (top.x + bottom.x) / 2,
        y: (top.y + bottom.y) / 2,
        height: Math.hypot(top.x - bottom.x, top.y - bottom.y),
        angle: THREE.MathUtils.radToDeg(Math.atan2(top.x - bottom.x, bottom.y - top.y)),
        pointer: {
          x: (pointer.x * canvas.clientWidth) / 2,
          y: (-pointer.y * canvas.clientHeight) / 2,
        },
      }
    },
    release(rest) {
      spared = rest ? taken : -1
      taken = -1
      frozen = false
      placeTiles(0)
    },
    nearest(photo) {
      // The near wall from outside, the far wall from inside.
      let best = -1
      let bestDepth = -Infinity
      tiles.forEach((tile, i) => {
        if (tile.photo !== photo) return
        const depth = group.localToWorld(at.copy(tile.position)).z * (inside ? -1 : 1)
        if (depth > bestDepth) {
          best = i
          bestDepth = depth
        }
      })
      return best
    },
  }

  placeCamera()
  placeTiles(0)

  const dispose = () => {
    alive = false
    canvas.removeEventListener("pointerdown", onDown)
    canvas.removeEventListener("pointermove", onMove)
    canvas.removeEventListener("pointerup", onUp)
    canvas.removeEventListener("click", onClick)
    canvas.removeEventListener("pointercancel", onUp)
    canvas.removeEventListener("pointerenter", onEnter)
    canvas.removeEventListener("pointerleave", onLeave)
    meshes.forEach((mesh) => {
      group.remove(mesh)
      mesh.material.dispose()
      mesh.dispose()
    })
    textures.forEach((texture) => texture.dispose())
    blank.dispose()
    geometry.dispose()
  }

  return { step, handle, dispose }
}

function Globe({ photos, reducedMotion, getProgress, onInside, onPick, handleRef }: SceneProps) {
  const groupRef = React.useRef<THREE.Group | null>(null)
  const engineRef = React.useRef<ReturnType<typeof createGlobe> | null>(null)
  const callbacks = React.useRef<SceneCallbacks>({ getProgress, onInside, onPick })
  const gl = useThree((state) => state.gl)
  const scene = useThree((state) => state.scene)
  const camera = useThree((state) => state.camera)

  React.useLayoutEffect(() => {
    callbacks.current = { getProgress, onInside, onPick }
  }, [getProgress, onInside, onPick])

  React.useEffect(() => {
    const engine = createGlobe({
      group: groupRef.current!,
      scene,
      lens: camera as THREE.PerspectiveCamera,
      gl,
      photos,
      reducedMotion,
      callbacks: () => callbacks.current,
    })
    engineRef.current = engine
    handleRef.current = engine.handle
    return () => {
      engineRef.current = null
      handleRef.current = null
      engine.dispose()
    }
  }, [photos, reducedMotion, gl, scene, camera, handleRef])

  useFrame((_, delta) => engineRef.current?.step(Math.min(delta, 0.05)))

  return <group ref={groupRef} />
}

export default function PhotoGlobeScene({
  running,
  light,
  ...scene
}: SceneProps & { running: boolean; light: boolean }) {
  return (
    <Canvas
      flat
      dpr={[1, light ? 1.5 : 2]}
      frameloop={running ? "always" : "never"}
      camera={{ fov: FOV, near: 0.05, far: 60, position: [0, 0, 16] }}
    >
      <color attach="background" args={["#f3f3f3"]} />
      <Globe {...scene} />
    </Canvas>
  )
}
