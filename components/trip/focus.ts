import * as THREE from "three"

/** What stays sharp: everything within `radius` of `centre`. `amount` is 0 for no blur at all, 1 for all of it. */
export interface FocusSpot {
  amount: number
  centre: THREE.Vector3
  radius: number
}

/** What gets a blue line round it, and how strong the line is: 0 for none. */
export interface Outlined {
  object: THREE.Object3D | null
  strength: number
}

const VERTEX = /* glsl */ `
  varying vec2 at;
  void main() { at = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`

const BLUR = /* glsl */ `
  uniform sampler2D map;
  uniform vec2 by;
  varying vec2 at;
  void main() {
    vec4 sum = texture2D(map, at) * 0.196;
    sum += (texture2D(map, at + by * 1.41) + texture2D(map, at - by * 1.41)) * 0.297;
    sum += (texture2D(map, at + by * 3.29) + texture2D(map, at - by * 3.29)) * 0.094;
    sum += (texture2D(map, at + by * 5.2) + texture2D(map, at - by * 5.2)) * 0.011;
    gl_FragColor = sum;
  }
`

const MIX = /* glsl */ `
  uniform sampler2D sharp;
  uniform sampler2D soft;
  uniform sampler2D depth;
  uniform mat4 unproject;
  uniform mat4 toWorld;
  uniform vec3 centre;
  uniform float radius;
  uniform float amount;
  varying vec2 at;
  void main() {
    vec4 view = unproject * vec4(vec3(at, texture2D(depth, at).r) * 2.0 - 1.0, 1.0);
    vec4 place = toWorld * vec4(view.xyz / view.w, 1.0);
    float far = smoothstep(radius, radius + 5.0, distance(place.xz, centre.xz)) * amount;
    gl_FragColor = vec4(mix(texture2D(sharp, at).rgb, texture2D(soft, at).rgb, far), 1.0);
    #include <colorspace_fragment>
  }
`

/** A blue line, #0038FF, just outside the shape in the mask. */
const LINE = /* glsl */ `
  uniform sampler2D map;
  uniform vec2 by;
  uniform float strength;
  varying vec2 at;
  void main() {
    float around = 0.0;
    for (int i = 0; i < 16; i += 1) {
      float turn = float(i) * 0.392699;
      vec2 way = vec2(cos(turn), sin(turn)) * by;
      around = max(around, max(texture2D(map, at + way).r, texture2D(map, at + way * 0.5).r));
    }
    gl_FragColor = vec4(0.0, 0.22, 1.0, around * (1.0 - texture2D(map, at).r) * strength);
  }
`

/** Only what is on this layer goes into the mask. */
const MASKED = 5

/** Draws the scene with everything away from one spot out of focus, like a photograph. */
export function createFocus(light: boolean) {
  const options = { type: THREE.HalfFloatType, depthBuffer: false }
  const whole = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: light ? 2 : 4, depthTexture: new THREE.DepthTexture(1, 1) })
  const halves = [new THREE.WebGLRenderTarget(1, 1, options), new THREE.WebGLRenderTarget(1, 1, options)]
  const blur = new THREE.ShaderMaterial({ vertexShader: VERTEX, fragmentShader: BLUR, uniforms: { map: { value: null }, by: { value: new THREE.Vector2() } }, depthTest: false, depthWrite: false })
  const mix = new THREE.ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: MIX,
    uniforms: {
      sharp: { value: whole.texture },
      soft: { value: halves[0].texture },
      depth: { value: whole.depthTexture },
      unproject: { value: new THREE.Matrix4() },
      toWorld: { value: new THREE.Matrix4() },
      centre: { value: new THREE.Vector3() },
      radius: { value: 1 },
      amount: { value: 0 },
    },
    depthTest: false,
    depthWrite: false,
  })
  const mask = new THREE.WebGLRenderTarget(1, 1, { samples: 4 })
  const white = new THREE.MeshBasicMaterial({ color: "#ffffff", fog: false, side: THREE.DoubleSide })
  const line = new THREE.ShaderMaterial({ vertexShader: VERTEX, fragmentShader: LINE, uniforms: { map: { value: mask.texture }, by: { value: new THREE.Vector2() }, strength: { value: 0 } }, transparent: true, depthTest: false, depthWrite: false })
  const old = new THREE.Color()
  const page = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), blur)
  page.frustumCulled = false
  const stage = new THREE.Scene()
  stage.add(page)
  const eye = new THREE.Camera()
  const size = new THREE.Vector2()

  const outline = (gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, { object, strength }: Outlined) => {
    if (!object || strength < 0.01) return
    gl.getDrawingBufferSize(size)
    const [w, h] = [Math.ceil(size.x / 2), Math.ceil(size.y / 2)]
    if (mask.width !== w || mask.height !== h) mask.setSize(w, h)
    // Every time, since its models may still be arriving.
    object.traverse((part) => part.layers.enable(MASKED))
    // The lights come along, though nothing here is lit: without them every paint of the city is set up again, twice in every frame.
    for (const item of scene.children) if (item instanceof THREE.Light) item.layers.enable(MASKED)
    const { background, overrideMaterial } = scene
    const shadows = gl.shadowMap.autoUpdate
    gl.getClearColor(old)
    const oldAlpha = gl.getClearAlpha()
    const seen = camera.layers.mask
    scene.background = null
    scene.overrideMaterial = white
    gl.shadowMap.autoUpdate = false
    camera.layers.set(MASKED)
    gl.setClearColor("#000000", 1)
    gl.setRenderTarget(mask)
    gl.clear()
    gl.render(scene, camera)
    gl.setRenderTarget(null)
    gl.setClearColor(old, oldAlpha)
    camera.layers.mask = seen
    gl.shadowMap.autoUpdate = shadows
    // So the next shop is alone in it.
    object.traverse((part) => part.layers.disable(MASKED))
    scene.overrideMaterial = overrideMaterial
    scene.background = background
    page.material = line
    const thick = (5 * gl.getPixelRatio()) / 2
    line.uniforms.by.value.set(thick / w, thick / h)
    line.uniforms.strength.value = strength
    const clears = gl.autoClear
    gl.autoClear = false
    gl.render(stage, eye)
    gl.autoClear = clears
  }

  const draw = (gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, spot: FocusSpot) => {
    if (spot.amount <= 0.001) {
      gl.render(scene, camera)
      return
    }
    gl.getDrawingBufferSize(size)
    if (whole.width !== size.x || whole.height !== size.y) {
      whole.setSize(size.x, size.y)
      for (const half of halves) half.setSize(Math.ceil(size.x / 3), Math.ceil(size.y / 3))
    }
    gl.setRenderTarget(whole)
    gl.render(scene, camera)
    page.material = blur
    let from = whole.texture
    const [w, h] = [halves[0].width, halves[0].height]
    // Wider each time, for a soft round blur.
    for (const reach of [h / 420, h / 190]) {
      for (const [k, x, y] of [[1, reach / w, 0], [0, 0, reach / h]]) {
        blur.uniforms.map.value = from
        blur.uniforms.by.value.set(x, y)
        gl.setRenderTarget(halves[k])
        gl.render(stage, eye)
        from = halves[k].texture
      }
    }
    page.material = mix
    const { uniforms } = mix
    uniforms.unproject.value.copy(camera.projectionMatrixInverse)
    uniforms.toWorld.value.copy(camera.matrixWorld)
    uniforms.centre.value.copy(spot.centre)
    uniforms.radius.value = spot.radius
    uniforms.amount.value = spot.amount
    gl.setRenderTarget(null)
    gl.render(stage, eye)
  }
  const render = (gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, spot: FocusSpot, outlined: Outlined) => {
    draw(gl, scene, camera, spot)
    outline(gl, scene, camera, outlined)
  }
  const dispose = () => {
    whole.depthTexture?.dispose()
    for (const item of [whole, ...halves, mask, blur, mix, line, white, page.geometry]) item.dispose()
  }
  return { render, dispose }
}
