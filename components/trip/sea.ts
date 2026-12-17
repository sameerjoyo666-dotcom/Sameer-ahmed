import * as THREE from "three"
import type { Kit } from "@/components/trip/kit"

/** One wave pattern covers this many metres, then mirrors, so the edges always meet. */
const TILE = 30
/** How far the waves rise, from the lowest to the highest. */
const HEIGHT = 1.5
/** The wave picture: 32 moments of the model's movement, 8 in a row, each 64 points wide. */
const MOMENTS = 32
const SECONDS = 30

/**
 * The sea, with the movement and the surface of the "Free Ocean wave animation" model.
 * `coast` is GLSL: the distance from the land at a place `p`, above 0 on the water.
 */
export function createSea(kit: Kit, light: boolean, level: number, coast: string) {
  const { keep } = kit
  const loader = new THREE.TextureLoader(kit.loads)
  const load = (file: string, color: boolean) => {
    const texture = keep(loader.load(`/trip/${file}.webp`))
    texture.wrapS = texture.wrapT = THREE.MirroredRepeatWrapping
    texture.anisotropy = light ? 2 : 8
    if (color) texture.colorSpace = THREE.SRGBColorSpace
    return texture
  }
  /** The wave picture as numbers, for what swims in it. */
  let heights: Uint8ClampedArray | null = null
  const waves = keep(
    loader.load("/trip/waves.webp", ({ image }) => {
      const canvas = document.createElement("canvas")
      canvas.width = image.width
      canvas.height = image.height
      const pen = canvas.getContext("2d", { willReadFrequently: true })
      pen?.drawImage(image, 0, 0)
      heights = pen?.getImageData(0, 0, image.width, image.height).data ?? null
    })
  )
  waves.flipY = false
  waves.generateMipmaps = false
  waves.minFilter = THREE.LinearFilter

  const material = keep(
    new THREE.MeshPhongMaterial({
      map: load("water", true),
      normalMap: load("water-normal", false),
      normalScale: new THREE.Vector2(0.9, 0.9),
      specular: "#8fb4b8",
      shininess: 55,
    })
  )
  const uniforms = { waves: { value: waves }, moment: { value: 0 }, clock: { value: 0 }, frozen: kit.weather.uniforms.wxSnow }
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        /* glsl */ `#include <common>
        uniform sampler2D waves;
        uniform float moment;
        uniform float frozen;
        varying float offshore;
        varying vec2 onSea;
        float fromLand(vec2 p) { ${coast} }
        float frameAt(vec2 cell, float n) {
          vec2 corner = vec2(mod(n, 8.0), floor(n / 8.0));
          return texture2D(waves, (corner + (cell * 63.0 + 0.5) / 64.0) / vec2(8.0, 4.0)).r;
        }
        float seaAt(vec2 p) {
          vec2 cell = 1.0 - abs(mod(p / ${TILE.toFixed(1)}, 2.0) - 1.0);
          float n = floor(moment);
          float high = mix(frameAt(cell, n), frameAt(cell, mod(n + 1.0, ${MOMENTS.toFixed(1)})), moment - n);
          return (high - 0.55) * ${HEIGHT.toFixed(2)} * smoothstep(0.5, 9.0, fromLand(p)) * (1.0 - 0.4 * frozen);
        }`
      )
      .replace(
        "#include <beginnormal_vertex>",
        /* glsl */ `vec2 place = (modelMatrix * vec4(position, 1.0)).xz;
        float reach = 0.9;
        vec3 objectNormal = normalize(vec3(
          seaAt(place - vec2(reach, 0.0)) - seaAt(place + vec2(reach, 0.0)),
          2.0 * reach,
          seaAt(place - vec2(0.0, reach)) - seaAt(place + vec2(0.0, reach))));`
      )
      .replace(
        "#include <begin_vertex>",
        /* glsl */ `vec3 transformed = position;
        transformed.y += seaAt(place);
        offshore = fromLand(place);
        onSea = place;
        vMapUv = place / 17.0;
        vNormalMapUv = place / 17.0;`
      )
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float clock;\nvarying float offshore;\nvarying vec2 onSea;")
      .replace(
        "#include <map_fragment>",
        /* glsl */ `#include <map_fragment>
        // Shallow and lighter near the land, with foam running up and back.
        float grain = diffuseColor.g;
        diffuseColor.rgb = mix(diffuseColor.rgb + vec3(0.10, 0.22, 0.20), diffuseColor.rgb, smoothstep(0.0, 6.0, offshore));
        float line = offshore + sin(clock * 0.8 + onSea.y * 0.22) * 0.35 + sin(onSea.y * 1.3 + onSea.x * 0.9) * 0.18 - grain * 1.3;
        float foam = (1.0 - smoothstep(0.25, 0.8, line)) + 0.55 * (1.0 - smoothstep(0.0, 0.22, abs(line - 1.5)));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.96, 0.94), clamp(foam, 0.0, 0.92));
        // Winter: pieces of ice with snow on them float by.
        if (wxSnow > 0.002) {
          vec4 ice = iceAt(onSea);
          diffuseColor.rgb = mix(diffuseColor.rgb, ice.rgb, ice.a * wxSnow);
        }`
      )
    kit.conjure(shader)
  }

  const [WIDE, LONG] = [230, 180]
  const [across, along] = light ? [96, 76] : [184, 144]
  const step = LONG / along
  const mesh = new THREE.Mesh(keep(new THREE.PlaneGeometry(WIDE, LONG, across, along).rotateX(-Math.PI / 2)), material)
  mesh.position.y = level
  mesh.receiveShadow = true
  mesh.frustumCulled = false

  let tide = 0
  let last = 0
  /** Follows the rickshaw, so only the water near it has to move. */
  const move = (z: number, clock: number) => {
    mesh.position.z = Math.round((z - 40) / step) * step
    const still = kit.weather.now.snow
    // Cold water is slower.
    tide += (clock - last) * (1 - still * 0.4)
    last = clock
    uniforms.clock.value = tide
    uniforms.moment.value = ((tide / SECONDS) * MOMENTS) % MOMENTS
    material.normalScale.setScalar(0.9 * (1 - still * 0.35))
    material.shininess = 55
  }
  /** How high the water is at a place, well away from the land. The same sum as `seaAt` above. */
  const surface = (x: number, z: number) => {
    if (!heights) return level
    const cell = (v: number) => (1 - Math.abs(THREE.MathUtils.euclideanModulo(v / TILE, 2) - 1)) * 63
    const [cx, cz] = [cell(x), cell(z)]
    const [x0, z0] = [Math.min(62, Math.floor(cx)), Math.min(62, Math.floor(cz))]
    const n = Math.floor(uniforms.moment.value)
    const frame = (which: number) => {
      const read = (i: number, j: number) => heights![(((which >> 3) * 64 + z0 + j) * 512 + (which % 8) * 64 + x0 + i) * 4] / 255
      return THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(read(0, 0), read(1, 0), cx - x0),
        THREE.MathUtils.lerp(read(0, 1), read(1, 1), cx - x0),
        cz - z0
      )
    }
    return level + (THREE.MathUtils.lerp(frame(n), frame((n + 1) % MOMENTS), uniforms.moment.value - n) - 0.55) * HEIGHT * (1 - 0.4 * kit.weather.now.snow)
  }
  return { mesh, move, surface }
}
