import * as THREE from "three"
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js"
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js"
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js"

import { BEACH_LOOK, createFall, createWeather, weathered, type Weather } from "@/components/trip/weather"

const { clamp, smootherstep } = THREE.MathUtils
/** Where the viewer stands at first, and what is looked at. */
const EYE = new THREE.Vector3(-50, 27, 64)
const TARGET = new THREE.Vector3(0, 2, -6)
/** How far along the beach, and between the shops and the water, one can go. */
const ROOM = { x: 78, back: -12, front: 12 }

interface BeachOptions {
  holder: HTMLElement
  weather: Weather
  light: boolean
  reducedMotion: boolean
  onLoad: (done: number) => void
  onReady: () => void
  onFail: () => void
}

/** Sameer's own Sea View, from Blender: a scene to walk round in, with nothing to press. */
export function createBeach({ holder, weather: first, light, reducedMotion, onLoad, onReady, onFail }: BeachOptions) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, light ? 1.4 : 1.75))
  const canvas = renderer.domElement
  canvas.style.display = "block"
  holder.append(canvas)
  const scene = new THREE.Scene()
  const lens = new THREE.PerspectiveCamera(42, 1, 0.5, 700)
  const held: { dispose: () => void }[] = []
  const keep = <T extends { dispose: () => void }>(item: T) => {
    held.push(item)
    return item
  }

  // The sunlight is painted into everything but the water.
  const dome = new THREE.Scene()
  dome.add(
    new THREE.Mesh(
      keep(new THREE.SphereGeometry(50, 32, 16)),
      keep(
        new THREE.ShaderMaterial({
          side: THREE.BackSide,
          vertexShader: "varying vec3 p; void main() { p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
          fragmentShader: "varying vec3 p; void main() { float h = normalize(p).y; vec3 c = mix(vec3(0.62, 0.76, 0.84), vec3(0.1, 0.3, 0.62), smoothstep(0.0, 0.75, h)); gl_FragColor = vec4(h < 0.0 ? vec3(0.1, 0.26, 0.3) : c, 1.0); }",
        })
      )
    )
  )
  const pmrem = keep(new THREE.PMREMGenerator(renderer))
  const around = keep(pmrem.fromScene(dome))
  scene.environment = around.texture
  scene.environmentIntensity = 1.1
  const sun = new THREE.DirectionalLight(0xfff0d8, 2.2)
  sun.position.set(80, 67, 60)
  scene.add(sun)

  const weather = createWeather()
  const fall = keep(createFall(weather, { light, reducedMotion, room: [130, 60, 130], size: 2 }))
  scene.add(fall.group)
  const middle = new THREE.Vector3()
  const setWeather = (next: Weather, atOnce = reducedMotion) => {
    weather.set(next, atOnce)
    canvas.style.transition = atOnce ? "" : "filter 1.2s"
    canvas.style.filter = BEACH_LOOK[next].filter
  }
  setWeather(first, true)

  const controls = new OrbitControls(lens, canvas)
  lens.position.copy(EYE)
  controls.target.copy(TARGET)
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.08, screenSpacePanning: false, rotateSpeed: 0.55, panSpeed: 0.9, zoomSpeed: 0.8, minDistance: 9, maxDistance: 100, minPolarAngle: 0.85, maxPolarAngle: 1.5, minAzimuthAngle: -1.15, maxAzimuthAngle: 1.15 })
  controls.enabled = false
  /** With the hand, dragging goes along the beach; without it, dragging turns the view. The other mouse button does the other. */
  const grab = (hand: boolean) => {
    controls.mouseButtons = { LEFT: hand ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: hand ? THREE.MOUSE.ROTATE : THREE.MOUSE.PAN }
    controls.touches = { ONE: hand ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN }
  }
  grab(false)

  const fit = () => {
    const [wide, tall] = [holder.clientWidth, Math.max(1, holder.clientHeight)]
    renderer.setSize(wide, tall)
    lens.aspect = wide / tall
    lens.fov = wide < tall ? 60 : 42
    lens.updateProjectionMatrix()
  }
  const watch = new ResizeObserver(fit)
  watch.observe(holder)
  fit()

  let nearer = 1
  const walk = new THREE.Vector3()
  const offset = new THREE.Vector3()
  /** Comes closer (below 1) or goes back, softly. */
  const zoom = (by: number) => {
    nearer = clamp(nearer * by, 0.3, 3)
  }
  const go = (right: number, ahead: number) => {
    walk.x += right
    walk.z -= ahead
  }
  /** A short trip of the camera: from where it is, or from a little further off at the start. */
  let trip: { eye: THREE.Vector3; target: THREE.Vector3; t: number; long: number } | null = null
  const reset = () => {
    nearer = 1
    walk.set(0, 0, 0)
    if (reducedMotion) {
      lens.position.copy(EYE)
      controls.target.copy(TARGET)
      return
    }
    trip = { eye: lens.position.clone(), target: controls.target.clone(), t: 0, long: 1.1 }
  }

  let mixer: THREE.AnimationMixer | null = null
  /** These are slower in winter. */
  const waves: THREE.AnimationAction[] = []
  let gone = false
  let last = 0
  const draw = (now: number) => {
    const delta = last ? Math.min(0.05, (now - last) / 1000) : 0.016
    last = now
    if (!reducedMotion) mixer?.update(delta)
    if (trip) {
      trip.t = Math.min(1, trip.t + delta / trip.long)
      const t = smootherstep(trip.t, 0, 1)
      lens.position.lerpVectors(trip.eye, EYE, t)
      controls.target.lerpVectors(trip.target, TARGET, t)
      lens.lookAt(controls.target)
      controls.enabled = trip.t === 1
      if (trip.t === 1) trip = null
    } else if (controls.enabled) {
      const { target } = controls
      if (Math.abs(nearer - 1) > 0.001) {
        const step = reducedMotion ? nearer : Math.pow(nearer, 1 - Math.exp(-7 * delta))
        nearer /= step
        offset.copy(lens.position).sub(target)
        offset.setLength(clamp(offset.length() * step, controls.minDistance, controls.maxDistance))
        lens.position.copy(target).add(offset)
      }
      if (walk.lengthSq() > 0.0001) {
        offset.copy(walk).multiplyScalar(reducedMotion ? 1 : 1 - Math.exp(-6 * delta))
        walk.sub(offset)
        offset.applyAxisAngle(THREE.Object3D.DEFAULT_UP, controls.getAzimuthalAngle())
        target.add(offset)
        lens.position.add(offset)
      }
      // Stays between the shops and the water, and never leaves the beach.
      offset.set(clamp(target.x, -ROOM.x, ROOM.x), clamp(target.y, 1.8, 4), clamp(target.z, ROOM.back, ROOM.front)).sub(target)
      if (offset.lengthSq() > 0) {
        target.add(offset)
        lens.position.add(offset)
      }
      controls.update()
      // Over the sand and the road, never in them.
      lens.position.y = Math.max(lens.position.y, 2.4)
    }
    weather.step(delta, reducedMotion ? 0 : now / 1000)
    for (const wave of waves) wave.timeScale = 1 - weather.now.snow * 0.4
    lens.getWorldDirection(middle).multiplyScalar(52).add(lens.position)
    fall.step(delta, middle)
    renderer.render(scene, lens)
  }

  const clean = (root: THREE.Object3D) =>
    root.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      object.geometry.dispose()
      for (const paint of [object.material].flat() as THREE.MeshStandardMaterial[]) {
        paint.map?.dispose()
        paint.normalMap?.dispose()
        paint.dispose()
      }
      if (object instanceof THREE.InstancedMesh) object.dispose()
    })

  void (async () => {
    try {
      const { scene: beach, animations } = await new GLTFLoader()
        .setMeshoptDecoder(MeshoptDecoder)
        .loadAsync(`/trip/${light ? "seaview-small" : "seaview"}.glb`, ({ loaded, total }) => onLoad(total ? (loaded / total) * 0.9 : 0.4))
      if (gone) return clean(beach)
      beach.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return
        if (object.morphTargetInfluences) object.frustumCulled = false
        const paint = object.material as THREE.MeshStandardMaterial
        if (paint.map) paint.map.anisotropy = light ? 2 : 8
        const water = /^Sea (Water|Foam)/.test(paint.name)
        if (!/glass/i.test(paint.name)) {
          paint.onBeforeCompile = (shader) => weathered(shader, weather, water ? "water" : "painted")
          paint.customProgramCacheKey = () => (water ? "water" : "painted")
        }
        if (paint.name !== "Sea Water Edge") return
        object.renderOrder = -1
        paint.depthWrite = true
      })
      scene.add(beach)
      mixer = new THREE.AnimationMixer(beach)
      for (const clip of animations) {
        const action = mixer.clipAction(clip).play()
        if (/sea|water|wave|ocean|foam/i.test(clip.name + clip.tracks.map((track) => track.name).join())) waves.push(action)
      }
      await renderer.compileAsync(scene, lens)
      if (gone) return
      // Once before the paper goes, so nothing stutters behind the fire.
      draw(performance.now())
      onLoad(1)
      onReady()
    } catch {
      if (!gone) onFail()
    }
  })()

  /** The paper has been lit: come in from a little further off. */
  const open = () => {
    if (reducedMotion) controls.enabled = true
    else {
      lens.position.set(-84, 46, 92)
      trip = { eye: lens.position.clone(), target: controls.target.clone(), t: 0, long: 4 }
    }
    last = 0
    renderer.setAnimationLoop(draw)
  }
  const dispose = () => {
    gone = true
    renderer.setAnimationLoop(null)
    watch.disconnect()
    controls.dispose()
    mixer?.stopAllAction()
    clean(scene)
    for (const item of held) item.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    canvas.remove()
  }
  return { open, setWeather, grab, zoom, go, reset, dispose }
}
