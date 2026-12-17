import type * as THREE from "three"

/** Part of the full sharpness, from fast computers to slow ones. */
const PACES = [1, 0.85, 0.72, 0.6]

/** Watches how well this computer keeps up. Each step down draws fewer dots, and the shadows every other time. */
export function createPace(gl: THREE.WebGLRenderer, setDpr: (dpr: number) => void) {
  const full = gl.getPixelRatio()
  let [level, frames, time, odd] = [0, 0, 0, false]
  // Not while it starts.
  let rest = 1.5
  return (delta: number) => {
    odd = !odd
    gl.shadowMap.autoUpdate = level === 0
    if (level > 0 && odd) gl.shadowMap.needsUpdate = true
    rest -= delta
    // One long wait says nothing.
    if (rest > 0 || delta > 0.25) return
    frames += 1
    time += delta
    if (frames < 40) return
    const rate = frames / time
    frames = time = 0
    const last = PACES.length - 1
    if (rate > 45 || level === last) return
    level = Math.min(last, level + (rate < 26 ? 2 : 1))
    rest = 0.8
    setDpr(Math.max(Math.min(full, 1) * 0.72, full * PACES[level]))
  }
}

/** The places of things are worked out by `placeSeen`, not by the renderer. */
export const leavePlaces = (scene: THREE.Scene) => {
  scene.matrixWorldAutoUpdate = false
}

/** Works out where everything is, but skips what is hidden: most of the city, most of the time. */
export const placeSeen = (object: THREE.Object3D, force = false) => {
  if (!object.visible) return
  if (object.matrixAutoUpdate) object.updateMatrix()
  if (object.matrixWorldNeedsUpdate || force) {
    if (object.parent) object.matrixWorld.multiplyMatrices(object.parent.matrixWorld, object.matrix)
    else object.matrixWorld.copy(object.matrix)
    object.matrixWorldNeedsUpdate = false
    force = true
  }
  for (const child of object.children) placeSeen(child, force)
}

/** Gets every paint ready before the first picture, side by side and without holding up the page. */
export const mixPaints = async (gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) => {
  // Looking for mistakes makes the page wait for each one.
  gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production"
  await gl.compileAsync(scene, camera).catch(() => {})
}
