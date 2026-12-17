import * as THREE from "three"
import { createWeather, weathered } from "@/components/trip/weather"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"

type Vec3 = [number, number, number]
/** Shape, colour, place, size, turn. */
export type Part = [THREE.BufferGeometry, string, Vec3, Vec3?, Vec3?]

/** Shared shapes and paints, and a list of everything to free at the end. */
export function createKit(light: boolean) {
  const trash: { dispose: () => void }[] = []
  /** Counts what is still on its way. */
  const loads = new THREE.LoadingManager()
  /** The city comes up out of the ground behind a ring of light: how far the ring has got, and from where. */
  const wave = { front: { value: 1e4 }, centre: { value: new THREE.Vector2() } }
  const weather = createWeather()
  trash.push(weather)
  const conjure = (shader: THREE.WebGLProgramParametersWithUniforms) => {
    weathered(shader, weather)
    shader.uniforms.waveFront = wave.front
    shader.uniforms.waveCentre = wave.centre
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float waveFront;\nuniform vec2 waveCentre;\nvarying float waveAway;\nvarying float waveHigh;")
      .replace(
        "#include <project_vertex>",
        /* glsl */ `#include <project_vertex>
        vec4 risen = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          risen = instanceMatrix * risen;
        #endif
        risen = modelMatrix * risen;
        waveAway = max(0.0, distance(risen.xz, waveCentre) - 2.2);
        waveHigh = risen.y;
        if (waveFront < 1000.0 && risen.y > 0.12) {
          float grown = clamp((waveFront - waveAway) / 9.0, 0.0, 1.0) - 1.0;
          risen.y = 0.12 + (risen.y - 0.12) * (1.0 + 3.0 * grown * grown * grown + 2.0 * grown * grown);
          mvPosition = viewMatrix * risen;
          gl_Position = projectionMatrix * mvPosition;
        }`
      )
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float waveFront;\nvarying float waveAway;\nvarying float waveHigh;")
      .replace(
        "#include <opaque_fragment>",
        /* glsl */ `if (waveFront < 1000.0) {
          // Like an old drawing, until the light has passed.
          float past = waveFront - waveAway;
          vec3 drawn = dot(outgoingLight, vec3(0.3, 0.59, 0.11)) * vec3(0.92, 0.66, 0.42);
          outgoingLight = mix(drawn, outgoingLight, smoothstep(1.0, 6.0, past));
          // It runs along the ground, and only brushes what stands on it.
          outgoingLight += vec3(1.0, 0.62, 0.16) * (exp(-pow((past - 2.5) / 1.5, 2.0)) * mix(1.1, 0.12, smoothstep(0.3, 2.0, waveHigh)));
        }
        #include <opaque_fragment>`
      )
  }
  const keep = <T extends { dispose: () => void }>(item: T) => {
    if (item instanceof THREE.MeshLambertMaterial || item instanceof THREE.MeshPhongMaterial || item instanceof THREE.MeshStandardMaterial) item.onBeforeCompile = conjure
    trash.push(item)
    return item
  }
  const picture = (source: HTMLCanvasElement) => {
    const texture = keep(new THREE.CanvasTexture(source))
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = light ? 2 : 8
    return texture
  }
  const paints = new Map<string, THREE.MeshLambertMaterial>()
  const paint = (color: string) => {
    let material = paints.get(color)
    if (!material) {
      material = keep(new THREE.MeshLambertMaterial({ color }))
      paints.set(color, material)
    }
    return material
  }
  const art = (source: HTMLCanvasElement) => keep(new THREE.MeshLambertMaterial({ map: picture(source) }))
  const cube = keep(new THREE.BoxGeometry(1, 1, 1))
  const ball = keep(new THREE.SphereGeometry(1, 16, 12))
  const tube = keep(new THREE.CylinderGeometry(1, 1, 1, 16))
  const cone = keep(new THREE.ConeGeometry(1, 1, 7))
  const colored = keep(new THREE.MeshLambertMaterial({ vertexColors: true }))
  /** Lit from inside: windows and lamps. */
  const add = (
    parent: THREE.Object3D,
    shape: THREE.BufferGeometry,
    material: THREE.Material | THREE.Material[],
    at: Vec3,
    size: Vec3 = [1, 1, 1],
    shadow = true
  ) => {
    const mesh = new THREE.Mesh(shape, material)
    mesh.position.set(...at)
    mesh.scale.set(...size)
    mesh.castShadow = shadow
    mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }

  /**
   * Joins many coloured parts into one shape, so a whole building is drawn in one go.
   * `grounded` darkens the foot of it, where less light reaches.
   */
  const join = (parts: Part[], grounded = true) => {
    const tint = new THREE.Color()
    const helper = new THREE.Object3D()
    const pieces = parts.map(([shape, color, at, size = [1, 1, 1], turn = [0, 0, 0]]) => {
      const piece = shape.index ? shape.toNonIndexed() : shape.clone()
      piece.deleteAttribute("uv")
      piece.clearGroups()
      helper.position.set(...at)
      helper.scale.set(...size)
      helper.rotation.set(...turn)
      helper.updateMatrix()
      piece.applyMatrix4(helper.matrix)
      tint.set(color)
      const { position } = piece.attributes
      const colors = new Float32Array(position.count * 3)
      for (let i = 0; i < position.count; i += 1) {
        const dark = grounded ? 1 - THREE.MathUtils.clamp(position.getY(i) / 2.6, 0, 1) : 0
        colors[i * 3] = tint.r * (1 - dark * 0.36)
        colors[i * 3 + 1] = tint.g * (1 - dark * 0.5)
        colors[i * 3 + 2] = tint.b * (1 - dark * 0.24)
      }
      piece.setAttribute("color", new THREE.BufferAttribute(colors, 3))
      return piece
    })
    const whole = keep(mergeGeometries(pieces))
    pieces.forEach((piece) => piece.dispose())
    return whole
  }
  const mesh = (shape: THREE.BufferGeometry) => {
    const item = new THREE.Mesh(shape, colored)
    item.castShadow = item.receiveShadow = true
    return item
  }
  const model = (parts: Part[]) => mesh(join(parts))

  return { loads, wave, weather, conjure, keep, picture, paint, art, cube, ball, tube, cone, colored, add, join, mesh, model, dispose: () => trash.forEach((item) => item.dispose()) }
}

export type Kit = ReturnType<typeof createKit>
