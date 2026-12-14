import * as THREE from "three"
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js"

const VERTEX = `
attribute vec3 tint; attribute vec2 puff; uniform float time, tall; varying vec3 vTint; varying float vAlpha;
void main() {
  vec3 p = position;
  float t = time * 0.7 + puff.y * 6.283;
  float loose = 0.006 + puff.x * 0.1;
  p += vec3(sin(t), sin(t * 0.8 + p.x * 4.0) * 0.8, cos(t * 0.9)) * loose;
  vec3 turn = 0.5 + 0.5 * cos(6.283 * (vec3(0.0, 0.33, 0.62) + p.y * 0.55 + time * 0.06));
  vTint = mix(tint, mix(vec3(0.6, 0.75, 1.0), vec3(1.0, 0.62, 0.72), turn.x) + turn * 0.12, 0.2);
  vAlpha = mix(0.62, 0.1, puff.x);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = mix(0.075, 0.3, puff.x) * projectionMatrix[1][1] * tall * 0.5 / gl_Position.w;
}`
const FRAGMENT = `
varying vec3 vTint; varying float vAlpha;
void main() {
  float a = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5));
  gl_FragColor = vec4(vTint, a * a * vAlpha * 1.6);
  #include <colorspace_fragment>
}`

const BODY_VERTEX = `
attribute vec3 tint; varying vec3 vTint, vNormal2, vEye, vAt;
void main() {
  vTint = tint; vAt = position;
  vec4 eye = modelViewMatrix * vec4(position, 1.0);
  vEye = isOrthographic ? vec3(0.0, 0.0, 1.0) : -eye.xyz;
  vNormal2 = normalMatrix * normal;
  gl_Position = projectionMatrix * eye;
}`
const BODY_FRAGMENT = `
uniform float time; varying vec3 vTint, vNormal2, vEye, vAt;
void main() {
  vec3 n = normalize(vNormal2);
  float facing = abs(dot(n, normalize(vEye)));
  // Slow bands of colour, like oil on water or smoke in the light.
  vec3 q = vAt * 7.0;
  float flow = sin(q.x + sin(q.y * 1.3 + time * 0.5) * 1.4) + sin(q.y * 0.9 - time * 0.4 + sin(q.z * 1.7) * 1.2);
  vec3 swirl = mix(vec3(0.42, 0.62, 1.0), vec3(1.0, 0.5, 0.72), 0.5 + 0.5 * sin(flow * 1.4 + vAt.y * 4.0));
  vec3 color = mix(vTint, swirl, 0.46) * (0.55 + 0.42 * (n.y * 0.5 + 0.5));
  color = mix(color, vec3(1.0, 0.96, 0.98), pow(1.0 - facing, 2.6) * 0.6);
  gl_FragColor = vec4(color, mix(0.35, 0.96, smoothstep(0.05, 0.5, facing)));
  #include <colorspace_fragment>
}`

/** An old folk mystic made of light and mist, in a turban and a shawl, with both hands on the handlebar. Faces +x. */
export function createMistDriver({ keep }: { keep: <T extends { dispose: () => void }>(item: T) => T }, light: boolean) {
  const at: number[] = []
  const tints: number[] = []
  const puffs: number[] = []
  const color = new THREE.Color()
  /** Puffs inside a rounded shape between two points. */
  const fill = (many: number, from: number[], to: number[], size: number[], hex: string, loose = 0.12) => {
    color.set(hex)
    for (let i = 0; i < many * (light ? 1.6 : 2.6); i += 1) {
      const along = Math.random()
      const [u, v] = [Math.random() * Math.PI * 2, Math.acos(2 * Math.random() - 1)]
      const far = Math.cbrt(Math.random())
      const round = [Math.sin(v) * Math.cos(u), Math.cos(v), Math.sin(v) * Math.sin(u)]
      for (let k = 0; k < 3; k += 1) at.push(from[k] + (to[k] - from[k]) * along + round[k] * far * size[k])
      tints.push(color.r, color.g, color.b)
      puffs.push(Math.random() * loose, Math.random())
    }
  }
  // Mist that drifts off the shoulders, the hem and the turban.
  fill(50, [0.14, 1.45, -0.15], [-0.1, 1.5, 0.15], [0.12, 0.16, 0.16], "#a9b8ff", 1)
  fill(50, [0.2, 0.98, -0.2], [0.5, 0.95, 0.2], [0.14, 0.1, 0.14], "#8fe0d6", 1)
  fill(22, [0.22, 1.9, 0], [0.05, 1.95, 0], [0.1, 0.07, 0.1], "#ffc1a0", 1)

  const solids: THREE.BufferGeometry[] = []
  const paint = (geometry: THREE.BufferGeometry, hex: string) => {
    color.set(hex)
    const many = geometry.attributes.position.count
    geometry.setAttribute("tint", new THREE.Float32BufferAttribute(Array.from({ length: many * 3 }, (_, k) => [color.r, color.g, color.b][k % 3]), 3))
    solids.push(geometry)
  }
  const ball = (x: number, y: number, z: number, size: number[], hex: string, tilt = 0) => paint(new THREE.SphereGeometry(1, 24, 18).scale(size[0], size[1], size[2]).rotateZ(tilt).translate(x, y, z), hex)
  const limb = (points: number[][], size: number, hex: string) => {
    const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)))
    paint(new THREE.TubeGeometry(curve, 18, size, 12), hex)
    for (const [x, y, z] of [points[0], points[points.length - 1]]) ball(x, y, z, [size, size, size], hex)
  }
  const [SHIRT, SHAWL, SKIN, CLOTH, BEARD] = ["#d9c9f2", "#1f7f90", "#b9774f", "#e2533a", "#f6f3ee"]
  ball(0.24, 1.22, 0, [0.14, 0.3, 0.2], SHIRT)
  ball(0.24, 1.42, 0, [0.125, 0.11, 0.235], SHAWL)
  for (const z of [-1, 1]) {
    limb([[0.25, 1.43, z * 0.2], [0.4, 1.25, z * 0.27], [0.56, 1.25, z * 0.25]], 0.058, SHIRT)
    limb([[0.56, 1.25, z * 0.25], [0.7, 1.28, z * 0.23]], 0.038, SKIN)
    limb([[0.26, 1.02, z * 0.1], [0.52, 1.0, z * 0.14], [0.62, 0.8, z * 0.14], [0.6, 0.5, z * 0.14]], 0.08, SHIRT)
  }
  // The shawl's end over one shoulder.
  limb([[0.16, 1.48, 0.12], [0.1, 1.3, 0.14], [0.08, 1.05, 0.15]], 0.055, SHAWL)
  ball(0.28, 1.56, 0, [0.055, 0.08, 0.055], SKIN)
  ball(0.3, 1.68, 0, [0.092, 0.115, 0.085], SKIN)
  ball(0.395, 1.685, 0, [0.026, 0.03, 0.018], SKIN)
  ball(0.36, 1.585, 0, [0.06, 0.12, 0.066], BEARD, 0.25)
  for (let k = 0; k < 4; k += 1) paint(new THREE.TorusGeometry(0.088 - k * 0.012, 0.037, 10, 28).rotateX(Math.PI / 2 + (k % 2 ? 0.16 : -0.16)).rotateZ(0.16).translate(0.29 - k * 0.006, 1.765 + k * 0.034, 0), k % 2 ? "#f2a53a" : CLOTH)
  ball(0.27, 1.89, 0, [0.06, 0.035, 0.06], CLOTH)
  limb([[0.19, 1.77, 0.04], [0.13, 1.66, 0.07], [0.12, 1.5, 0.08]], 0.028, CLOTH)

  const shape = keep(new THREE.BufferGeometry())
  shape.setAttribute("position", new THREE.Float32BufferAttribute(at, 3))
  shape.setAttribute("tint", new THREE.Float32BufferAttribute(tints, 3))
  shape.setAttribute("puff", new THREE.Float32BufferAttribute(puffs, 2))
  const uniforms = { time: { value: 0 }, tall: { value: 800 } }
  const driver = new THREE.Points(shape, keep(new THREE.ShaderMaterial({ uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false })))
  const body = new THREE.Mesh(
    keep(mergeGeometries(solids)!),
    keep(new THREE.ShaderMaterial({ uniforms, vertexShader: BODY_VERTEX, fragmentShader: BODY_FRAGMENT, transparent: true }))
  )
  for (const solid of solids) solid.dispose()
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const size = new THREE.Vector2()
  driver.onBeforeRender = (renderer) => {
    uniforms.tall.value = renderer.getDrawingBufferSize(size).y
    if (!still) uniforms.time.value = performance.now() / 1000
  }
  driver.raycast = () => {}
  const figure = new THREE.Group()
  // Drawn before the glass and the mist.
  body.renderOrder = -1
  figure.add(body, driver)
  return figure
}
