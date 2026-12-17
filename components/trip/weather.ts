import * as THREE from "three"

/** In the order of the menu. */
export const WEATHERS = ["sunny", "morning", "rainy", "summer", "autumn", "winter"] as const
export type Weather = (typeof WEATHERS)[number]

/** What a weather does to the city. A `Mix` of 0 leaves the colours of the place as they are. */
interface Look {
  sun: string
  sunMix: number
  sunPower: number
  /** How high the sun stands, 1 being the usual. */
  sunHigh: number
  shade: string
  shadeMix: number
  shadePower: number
  fog: string
  fogMix: number
  /** How far one can see, 1 being the usual. */
  clear: number
  lamps: number
  /** The picture of the sky behind a shop: its tint, and how much of it shows. */
  sky: string
  skyPower: number
  snow: number
  wet: number
  land: string
  landMix: number
  leafA: string
  leafB: string
  leafMix: number
  /** What lies on the ground: leaves or flowers. */
  litter: number
  litterA: string
  litterB: string
  /** How hard the trees move. */
  wind: number
  /** How much is falling, 0 to 1. */
  rain: number
  flakes: number
  leaves: number
  petals: number
}

const SUNNY: Look = {
  sun: "#ffffff", sunMix: 0, sunPower: 1, sunHigh: 1,
  shade: "#ffffff", shadeMix: 0, shadePower: 1,
  fog: "#ffffff", fogMix: 0, clear: 1, lamps: 1,
  sky: "#ffffff", skyPower: 1,
  snow: 0, wet: 0, land: "#8fae55", landMix: 0,
  leafA: "#7fa348", leafB: "#8fb54c", leafMix: 0,
  litter: 0, litterA: "#ffffff", litterB: "#ffffff", wind: 0.6,
  rain: 0, flakes: 0, leaves: 0, petals: 0,
}

const LOOKS: Record<Weather, Look> = {
  sunny: SUNNY,
  morning: { ...SUNNY, sun: "#ffb27a", sunMix: 0.7, sunPower: 0.92, sunHigh: 0.5, shade: "#e3c4d6", shadeMix: 0.5, shadePower: 0.95, fog: "#ffd9bd", fogMix: 0.7, clear: 0.82, lamps: 1.25, sky: "#ffdcc4" },
  rainy: { ...SUNNY, sun: "#c3d0e2", sunMix: 0.9, sunPower: 0.36, shade: "#93a4ba", shadeMix: 0.85, shadePower: 1.1, fog: "#7f8c9d", fogMix: 0.85, clear: 0.72, lamps: 1.9, sky: "#8996a6", skyPower: 0.55, wet: 1, wind: 1.7, rain: 1 },
  summer: { ...SUNNY, sun: "#fff4cf", sunMix: 0.6, sunPower: 1.06, shade: "#c4dcf2", shadeMix: 0.5, shadePower: 1.05, fog: "#cfe3cf", fogMix: 0.5, lamps: 0.6, land: "#7ea244", landMix: 0.92, leafA: "#6f9f3a", leafB: "#8dbb48", leafMix: 0.75, litter: 0.1, litterA: "#fff6e0", litterB: "#ff9fc0", petals: 1 },
  autumn: { ...SUNNY, sun: "#ffc98c", sunMix: 0.6, sunPower: 0.98, sunHigh: 0.75, fog: "#e8bd91", fogMix: 0.5, lamps: 1.3, sky: "#ffe2c2", land: "#b9814a", landMix: 0.6, leafA: "#e0711f", leafB: "#e8a827", leafMix: 0.95, litter: 1, wind: 1.5, litterA: "#d9601c", litterB: "#e9ad2c", leaves: 1 },
  winter: { ...SUNNY, sun: "#fbfcff", sunMix: 0.8, sunPower: 0.8, sunHigh: 0.8, shade: "#d5e2f6", shadeMix: 0.85, shadePower: 1, fog: "#e9f0f8", fogMix: 0.9, clear: 0.85, lamps: 1.5, sky: "#dfe9f7", skyPower: 0.7, snow: 1, wind: 0.9, leafA: "#8c9488", leafB: "#a39a86", leafMix: 0.6, flakes: 1 },
}

const brightness = ({ r, g, b }: THREE.Color) => 0.2126 * r + 0.7152 * g + 0.0722 * b

/** The weather as it is at this moment, on its way from one to the next. */
const TILE = 64
/** Chance, in a picture: two numbers for every dot. */
const createTile = () => {
  let seed = 4711
  const data = Uint8Array.from({ length: TILE * TILE * 4 }, () => (seed = (seed * 16807) % 2147483647) % 256)
  const tile = new THREE.DataTexture(data, TILE, TILE)
  tile.wrapS = tile.wrapT = THREE.RepeatWrapping
  tile.minFilter = tile.magFilter = THREE.LinearFilter
  tile.needsUpdate = true
  return tile
}

export function createWeather() {
  const tile = createTile()
  const uniforms = {
    wxTile: { value: tile },
    wxOn: { value: 0 },
    wxSnow: { value: 0 },
    wxWet: { value: 0 },
    wxLand: { value: new THREE.Color() },
    wxLandMix: { value: 0 },
    wxLeafA: { value: new THREE.Color() },
    wxLeafB: { value: new THREE.Color() },
    wxLeafMix: { value: 0 },
    wxLitter: { value: 0 },
    wxLitterA: { value: new THREE.Color() },
    wxLitterB: { value: new THREE.Color() },
    wxWind: { value: 0 },
    wxClock: { value: 0 },
  }
  type Colors = "sun" | "shade" | "fog" | "sky" | "land" | "leafA" | "leafB" | "litterA" | "litterB"
  type Now = { [K in keyof Look]: K extends Colors ? THREE.Color : number }
  const parse = (look: Look) => Object.fromEntries(Object.entries(look).map(([key, value]) => [key, typeof value === "string" ? new THREE.Color(value) : value])) as unknown as Now
  const looks = Object.fromEntries(WEATHERS.map((kind) => [kind, parse(LOOKS[kind])])) as Record<Weather, Now>
  const now = parse(SUNNY)
  let wanted: Weather = "sunny"
  const tend = (part: number) => {
    const goal = looks[wanted]
    for (const key of Object.keys(now) as (keyof Look)[]) {
      const [from, to] = [now[key], goal[key]]
      if (from instanceof THREE.Color) from.lerp(to as THREE.Color, part)
      else {
        const next = THREE.MathUtils.lerp(from, to as number, part)
        ;(now as Record<string, unknown>)[key] = Math.abs((to as number) - next) < 0.002 ? to : next
      }
    }
    uniforms.wxSnow.value = now.snow
    uniforms.wxWet.value = now.wet
    uniforms.wxLand.value.copy(now.land)
    uniforms.wxLandMix.value = now.landMix
    // Only the hue: how dark a leaf is stays its own.
    uniforms.wxLeafA.value.copy(now.leafA).multiplyScalar(1 / brightness(now.leafA))
    uniforms.wxLeafB.value.copy(now.leafB).multiplyScalar(1 / brightness(now.leafB))
    uniforms.wxLeafMix.value = now.leafMix
    uniforms.wxLitter.value = now.litter
    uniforms.wxWind.value = now.wind
    uniforms.wxLitterA.value.copy(now.litterA)
    uniforms.wxLitterB.value.copy(now.litterB)
    uniforms.wxOn.value = now.snow + now.wet + now.landMix + now.leafMix + now.litter
  }
  return {
    now,
    uniforms,
    dispose: () => tile.dispose(),
    set: (next: Weather, atOnce: boolean) => {
      wanted = next
      if (atOnce) tend(1)
    },
    /** The one that was asked for, however far it has come. */
    wanted: () => wanted,
    step: (delta: number, clock: number) => {
      uniforms.wxClock.value = clock
      tend(1 - Math.exp(-2.2 * delta))
    },
  }
}

export type WeatherNow = ReturnType<typeof createWeather>

const NOISE = /* glsl */ `
  uniform highp sampler2D wxTile;
  uniform float wxOn;
  uniform float wxSnow;
  uniform float wxWet;
  uniform vec3 wxLand;
  uniform float wxLandMix;
  uniform vec3 wxLeafA;
  uniform vec3 wxLeafB;
  uniform float wxLeafMix;
  uniform float wxLitter;
  uniform vec3 wxLitterA;
  uniform vec3 wxLitterB;
  uniform float wxClock;
  varying vec3 wxAt;
  float wxHash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  // Soft noise, read from a small picture: far cheaper than working it out for every dot on the screen.
  float wxNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    return textureLod(wxTile, (i + f * f * (3.0 - 2.0 * f) + 0.5) / 64.0, 0.0).r;
  }
`

const PLACE = /* glsl */ `#include <project_vertex>
  vec4 wxWorld = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    wxWorld = instanceMatrix * wxWorld;
  #endif
  wxAt = (modelMatrix * wxWorld).xyz;
  #ifdef LEAF
    if (LEAF != 3) {
      // The wind goes through it, most at the top.
      float bent = LEAF == 2 ? wxAt.y * 0.22 : max(0.0, wxAt.y - 0.7) * 0.035;
      float gust = sin(wxClock * 1.5 + wxAt.x * 0.35 + wxAt.z * 0.25) + 0.45 * sin(wxClock * 3.7 + wxAt.x * 1.3 + wxAt.y);
      vec4 pushed = viewMatrix * vec4(gust * bent * wxWind, 0.0, gust * bent * wxWind * 0.45, 0.0);
      mvPosition += pushed;
      gl_Position = projectionMatrix * mvPosition;
    }
  #endif
`

/** On the city, where the ground lies at 0 and the road just above it. Works on the paint, before the light. */
const CITY = /* glsl */ `#include <normal_fragment_maps>
  #ifndef SEASON
  if (wxOn > 0.002) {
    vec3 paint = diffuseColor.rgb;
    float facing = dot(normalize(normal), normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
    float level = step(0.85, facing);
    // Only the ground and the road get the fine work. Everything else has a plain coat, which is quick to draw.
    #ifdef GROUND
    float grain = wxNoise(wxAt.xz * 0.55) * 0.6 + wxNoise(wxAt.xz * 2.3) * 0.4;
    float land = level * step(-0.08, wxAt.y) * (1.0 - step(0.022, wxAt.y));
    float road = level * step(0.022, wxAt.y) * (1.0 - step(0.075, wxAt.y));
    #else
    float grain = 0.5;
    float land = 0.0;
    float road = 0.0;
    #endif
    #ifdef LEAF
      facing = abs(facing);
      // 1 is a plant with a trunk, 2 is all grass, 3 is a building with plants, where only the strongest green is a leaf.
      float green = (paint.g - max(paint.r * (LEAF == 3 ? 1.0 : 0.94), paint.b)) / max(paint.g, 0.001);
      green = LEAF == 2 ? 1.0 : LEAF == 3 ? smoothstep(0.5, 0.72, green) : smoothstep(0.0, 0.16, green);
      vec3 hue = mix(wxLeafA, wxLeafB, smoothstep(0.3, 0.7, wxNoise(wxAt.xz * 0.3 + 4.0)));
      paint = mix(paint, hue * dot(paint, vec3(0.2126, 0.7152, 0.0722)), wxLeafMix * green);
    #endif
    paint = mix(paint, wxLand * (0.8 + 0.4 * grain), wxLandMix * land * (0.7 + 0.3 * grain));
    #ifdef GROUND
    if (wxLitter > 0.002 && land + road > 0.5) {
      // Leaves or flowers, one now and then in a small square. Two layers, the lower one darker.
      for (int layer = 0; layer < 2; layer += 1) {
      vec2 square = layer == 0 ? wxAt.zx * 4.3 + 31.0 : wxAt.xz * 3.1;
      vec2 cell = floor(square);
      float luck = wxHash(cell);
      vec2 off = fract(square) - vec2(0.3 + 0.4 * wxHash(cell + 17.0), 0.3 + 0.4 * wxHash(cell + 41.0));
      float turn = luck * 90.0;
      off = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * off;
      float lying = 1.0 - smoothstep(0.16, 0.22, length(off * vec2(1.0, 1.7)));
      paint = mix(paint, mix(wxLitterA, wxLitterB, wxHash(cell + 7.0)) * (layer == 0 ? 0.62 : 1.0), lying * step(luck, wxLitter * (land + road * 0.6) * (0.45 + grain)));
      }
    }
    #endif
    float low = max(land, road);
    paint *= 1.0 - wxWet * mix(0.14, 0.42, low);
    #ifdef GROUND
    paint = mix(paint, vec3(0.33, 0.42, 0.52), wxWet < 0.002 ? 0.0 : wxWet * low * 0.5 * smoothstep(0.66, 0.84, wxNoise(wxAt.xz * vec2(0.75, 1.05) + 9.0) * 0.8 + wxNoise(wxAt.xz * 2.6) * 0.2));
    if (wxWet > 0.01 && low > 0.5) {
      // Every drop makes a ring.
      vec2 pool = wxAt.xz * 1.7;
      vec2 drop = floor(pool);
      float born = wxHash(drop) + wxClock * (0.9 + wxHash(drop + 5.0) * 0.6);
      float age = fract(born);
      vec2 hit = fract(pool) - 0.5 - 0.22 * (vec2(wxHash(drop + floor(born)), wxHash(drop + floor(born) + 9.0)) - 0.5);
      float rim = 1.0 - smoothstep(0.0, 0.05, abs(length(hit) - age * 0.38));
      paint += vec3(0.16, 0.19, 0.22) * rim * (1.0 - age) * wxWet;
    }
    #endif
    float cover = smoothstep(0.15, 0.6, facing + (grain - 0.5) * 0.5) * smoothstep(-0.5, -0.2, wxAt.y);
    // Cars have been here.
    float track = 0.0;
    #ifdef PAVED
      float across = abs(vMapUv.x - 0.5);
      track = (smoothstep(0.1, 0.14, across) - smoothstep(0.2, 0.25, across)) * (0.45 + 0.75 * grain);
      road = 1.0;
    #endif
    cover *= 1.0 - road * clamp(0.5 + track * 0.5 + grain * 0.2, 0.0, 0.96);
    #ifdef GROUND
    // It lies in patches, and the ground shows between them.
    float drift = wxNoise(wxAt.xz * 0.2 + 17.0) * 0.72 + wxNoise(wxAt.xz * 0.9) * 0.28;
    cover *= low > 0.5 ? mix(0.16, 1.0, smoothstep(0.36, 0.56, drift)) : 0.72;
    if (wxSnow * cover > 0.004) {
    // Deep snow is never flat: light on one side of every wave, blue on the other.
    float wave = wxNoise(wxAt.xz * 0.8 + 3.0) - wxNoise(wxAt.xz * 0.8 + vec2(3.3, 2.75));
    vec3 white = mix(vec3(0.97, 0.985, 1.0), vec3(0.66, 0.78, 0.95), clamp(wave * 1.8 * level, 0.0, 0.75));
    white += step(0.988, wxHash(floor(wxAt.xz * 24.0))) * 0.25 * level * (0.5 + 0.5 * sin(wxClock * 3.0 + wxAt.x * 9.0));
    paint = mix(paint, white, wxSnow * cover * 0.97);
    }
    #else
    paint = mix(paint, vec3(0.93, 0.96, 1.0), wxSnow * cover * 0.7);
    #endif
    diffuseColor.rgb = paint;
  }
  #endif
`

/** On a scene with the sunlight painted in: works on what is drawn. */
const PAINTED = /* glsl */ `
  if (wxOn > 0.002) {
    vec3 across = normalize(cross(dFdx(wxAt), dFdy(wxAt)));
    float grain = wxNoise(wxAt.xz * 0.4) * 0.6 + wxNoise(wxAt.xz * 1.7) * 0.4;
    float cover = smoothstep(0.35, 0.8, abs(across.y) + (grain - 0.5) * 0.4);
    float shine = dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722));
    outgoingLight = mix(outgoingLight, vec3(0.82, 0.88, 0.97) * clamp(0.55 + shine * 0.8, 0.0, 1.0), wxSnow * cover * 0.9);
    outgoingLight *= 1.0 - wxWet * 0.22 * cover;
  }
  #include <opaque_fragment>
`

/** Pieces of ice with snow on them, floating on open water: the colour, and how much there is. Needs NOISE. */
export const ICE = /* glsl */ `
  vec4 iceAt(vec2 p) {
    // Only here and there.
    float where = wxNoise(p * 0.075 + 5.0) * 0.75 + wxNoise(p * 0.21 + 2.0) * 0.25;
    if (where < 0.5) return vec4(0.0);
    p += 0.35 * vec2(sin(wxClock * 0.5 + p.y * 0.12), cos(wxClock * 0.4 + p.x * 0.1));
    vec2 bent = p * 0.42 + 0.3 * vec2(wxNoise(p * 0.9), wxNoise(p * 0.9 + 8.0));
    vec2 cell = floor(bent);
    vec2 f = fract(bent);
    float near = 9.0;
    float next = 9.0;
    vec2 mine = vec2(0.0);
    for (int i = -1; i <= 1; i += 1) for (int j = -1; j <= 1; j += 1) {
      vec2 g = vec2(float(i), float(j));
      vec2 chance = textureLod(wxTile, (cell + g + 0.5) / 64.0, 0.0).rg;
      float d = length(g + chance - f);
      if (d < near) { next = near; near = d; mine = chance; } else if (d < next) next = d;
    }
    // Every piece ends in water, and some are missing.
    float gap = next - near;
    float size = 0.1 + 0.16 * mine.x + 0.5 * (1.0 - smoothstep(0.5, 0.64, where));
    float piece = smoothstep(size, size + 0.05, gap) * step(0.22, mine.y);
    vec3 ice = mix(vec3(0.60, 0.80, 0.90), vec3(0.95, 0.975, 1.0), smoothstep(size + 0.03, size + 0.17, gap));
    return vec4(ice, piece * 0.94);
  }
`

/** Teaches a paint about the weather: as part of the city, with the sunlight painted in, or as water with it painted in. */
export function weathered(shader: THREE.WebGLProgramParametersWithUniforms, { uniforms }: WeatherNow, kind: "city" | "painted" | "water" = "city") {
  Object.assign(shader.uniforms, uniforms)
  shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 wxAt;\nuniform float wxWind;\nuniform float wxClock;").replace("#include <project_vertex>", PLACE)
  shader.fragmentShader = shader.fragmentShader.replace("#include <common>", `#include <common>\n${NOISE}\n${ICE}`)
  shader.fragmentShader =
    kind === "city"
      ? shader.fragmentShader.replace("#include <normal_fragment_maps>", CITY)
      : shader.fragmentShader.replace("#include <opaque_fragment>", kind === "painted" ? PAINTED : "if (wxSnow > 0.002) { vec4 ice = iceAt(wxAt.xz); outgoingLight = mix(outgoingLight, ice.rgb * 0.86, ice.a * wxSnow); }\n#include <opaque_fragment>")
}

const FALL = /* glsl */ `
  attribute vec4 seed;
  uniform float clock;
  uniform float amount;
  uniform float size;
  uniform vec3 centre;
  uniform vec3 room;
  varying vec2 at;
  varying float own;
  varying float faint;
  void main() {
    at = position.xy * 2.0;
    own = fract(seed.w * 37.0);
    vec3 speed = SPEED;
    float pace = 0.75 + 0.5 * seed.w;
    vec3 p = seed.xyz * room + speed * clock * pace;
    float phase = clock * (0.8 + own) + seed.w * 40.0;
    p.xz += SWAY * vec2(sin(phase), cos(phase * 0.8));
    // Always round the viewer: what leaves on one side comes in at the other.
    p = mod(p - centre + room * 0.5, room) - room * 0.5 + centre;
    vec3 edge = abs(p - centre) / (room * 0.5);
    faint = 1.0 - smoothstep(0.8, 1.0, max(edge.x, max(edge.y, edge.z)));
    float big = size * (0.7 + 0.6 * own) * step(seed.w, amount);
    vec4 seen;
    #if KIND == 0
      vec2 way = normalize((viewMatrix * vec4(speed, 0.0)).xy + vec2(0.0001));
      seen = viewMatrix * vec4(p, 1.0);
      seen.xy += (way * position.y * 0.95 + vec2(way.y, -way.x) * position.x * 0.03) * big;
    #elif KIND == 1
      seen = viewMatrix * vec4(p, 1.0);
      seen.xy += position.xy * 0.24 * big;
    #else
      // Tumbling down.
      vec3 a = vec3(phase * 1.7, phase * 1.1, seed.w * 20.0);
      vec3 q = vec3(position.xy * vec2(0.36, 0.22) * big, 0.0);
      q.yz = mat2(cos(a.x), sin(a.x), -sin(a.x), cos(a.x)) * q.yz;
      q.xz = mat2(cos(a.y), sin(a.y), -sin(a.y), cos(a.y)) * q.xz;
      q.xy = mat2(cos(a.z), sin(a.z), -sin(a.z), cos(a.z)) * q.xy;
      seen = viewMatrix * vec4(p + q, 1.0);
    #endif
    // Not in front of the eye.
    faint *= smoothstep(1.5, 5.0, -seen.z);
    gl_Position = projectionMatrix * seen;
  }
`

const SHAPE = /* glsl */ `
  varying vec2 at;
  varying float own;
  varying float faint;
  uniform vec3 colorA;
  uniform vec3 colorB;
  void main() {
    #if KIND == 0
      float shape = (1.0 - abs(at.x)) * (1.0 - at.y * at.y) * 0.5;
    #elif KIND == 1
      float shape = 1.0 - smoothstep(0.35, 1.0, length(at));
    #else
      // Pointed at both ends.
      float shape = 1.0 - smoothstep(0.85, 1.0, abs(at.y) / max(0.001, 1.0 - at.x * at.x));
    #endif
    if (shape * faint < 0.02) discard;
    gl_FragColor = vec4(mix(colorA, colorB, own), shape * faint);
    #include <colorspace_fragment>
  }
`

const KINDS = {
  rain: { shape: 0, speed: [-3.5, -27, 1.5], sway: 0, count: 1500, colors: ["#dbe8f7", "#b6c9de"] },
  flakes: { shape: 1, speed: [-1.3, -3, 0.7], sway: 0.9, count: 850, colors: ["#ffffff", "#eef5ff"] },
  leaves: { shape: 2, speed: [-3.8, -2, 1.4], sway: 1.6, count: 1000, colors: ["#d4561a", "#f0b32c"] },
  petals: { shape: 2, speed: [-1.5, -0.8, 0.5], sway: 1.3, count: 110, colors: ["#ffd3e2", "#fff3cf"] },
} as const

interface FallOptions {
  light: boolean
  reducedMotion: boolean
  /** The space it falls in, round what is looked at. */
  room: [number, number, number]
  size: number
}

/** Everything in the air. The graphics card moves it, so it costs little. */
export function createFall({ now }: WeatherNow, { light, reducedMotion, room, size }: FallOptions) {
  const group = new THREE.Group()
  const plane = new THREE.PlaneGeometry(1, 1)
  const centre = { value: new THREE.Vector3() }
  const clock = { value: 0 }
  const falls = (Object.keys(KINDS) as (keyof typeof KINDS)[]).map((kind) => {
    const { shape, speed, sway, count, colors } = KINDS[kind]
    const many = Math.round(count * (light ? 0.45 : 1))
    const geometry = new THREE.InstancedBufferGeometry()
    geometry.index = plane.index
    geometry.setAttribute("position", plane.attributes.position)
    geometry.setAttribute("seed", new THREE.InstancedBufferAttribute(Float32Array.from({ length: many * 4 }, () => Math.random()), 4))
    geometry.instanceCount = many
    const amount = { value: 0 }
    const material = new THREE.ShaderMaterial({
      vertexShader: FALL,
      fragmentShader: SHAPE,
      defines: { KIND: shape, SPEED: `vec3(${speed.map((value) => value.toFixed(2)).join(", ")})`, SWAY: sway.toFixed(2) },
      uniforms: { clock, centre, amount, size: { value: size }, room: { value: new THREE.Vector3(...room) }, colorA: { value: new THREE.Color(colors[0]) }, colorB: { value: new THREE.Color(colors[1]) } },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
    const mesh = new THREE.Mesh(geometry, material)
    mesh.frustumCulled = false
    mesh.visible = false
    mesh.renderOrder = 10
    // Never in the way of the pointer.
    mesh.raycast = () => {}
    group.add(mesh)
    return { kind, mesh, amount, geometry, material }
  })
  return {
    group,
    step: (delta: number, middle: THREE.Vector3) => {
      clock.value += delta
      centre.value.copy(middle)
      for (const { kind, mesh, amount } of falls) {
        amount.value = now[kind]
        mesh.visible = !reducedMotion && now[kind] > 0.01
      }
    },
    dispose: () => {
      plane.dispose()
      for (const { geometry, material } of falls) {
        geometry.dispose()
        material.dispose()
      }
    },
  }
}

/** Sea View is drawn over a plain sky, with its own light painted in. */
export const BEACH_LOOK: Record<Weather, { sky: string; filter: string }> = {
  sunny: { sky: "linear-gradient(#3f7fb5,#8fb9d4 34%,#c3d5dc 52%,#c9d8dc)", filter: "none" },
  morning: { sky: "linear-gradient(#7d86b8,#e5a68f 34%,#ffd3a6 52%,#ffe0bd)", filter: "sepia(0.28) saturate(1.15) hue-rotate(-8deg)" },
  rainy: { sky: "linear-gradient(#56626f,#7e8a96 34%,#98a3ac 52%,#a0aab2)", filter: "brightness(0.74) saturate(0.6)" },
  summer: { sky: "linear-gradient(#1f78c8,#6fb7e6 34%,#c4e3ee 52%,#d3e9ee)", filter: "brightness(1.04) saturate(1.25)" },
  autumn: { sky: "linear-gradient(#6d8bab,#d0b394 34%,#ecc79b 52%,#eed0aa)", filter: "sepia(0.35) saturate(1.2)" },
  winter: { sky: "linear-gradient(#93a9c2,#bccbdb 34%,#dde6ee 52%,#e3eaf0)", filter: "saturate(0.7) brightness(1.02)" },
}
