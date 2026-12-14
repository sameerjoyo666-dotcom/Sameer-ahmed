"use client"

import * as React from "react"
import { useReducedMotion } from "@/lib/use-reduced-motion"

/** Dispatch on `window` to send a bright lap round the edge of the site. */
export const GLOW_EVENT = "edge-glow"

const vertexSource = `
  attribute vec2 corner;
  void main() { gl_Position = vec4(corner, 0.0, 1.0); }
`

const fragmentSource = `
  precision highp float;
  uniform vec2 size;     // in CSS pixels
  uniform float density; // canvas pixels per CSS pixel
  uniform float time;
  uniform float reveal;  // 0 is nothing, 1 is all the way round
  uniform float lap;     // 0 to 1 while a bright lap runs
  uniform float spread;

  vec3 palette(float t) {
    vec3 blue = vec3(0.0, 0.22, 1.0);
    vec3 cyan = vec3(0.13, 0.71, 1.0);
    vec3 violet = vec3(0.47, 0.24, 1.0);
    vec3 pale = vec3(0.90, 0.72, 1.0);
    t = fract(t) * 4.0;
    vec3 c = mix(blue, cyan, smoothstep(0.0, 1.0, t));
    c = mix(c, violet, smoothstep(1.0, 2.0, t));
    c = mix(c, pale, smoothstep(2.0, 3.0, t));
    return mix(c, blue, smoothstep(3.0, 4.0, t));
  }

  void main() {
    vec2 p = gl_FragCoord.xy / density - size * 0.5;
    float radius = 20.0;
    vec2 q = abs(p) - size * 0.5 + radius;
    float depth = radius - length(max(q, 0.0)) - min(max(q.x, q.y), 0.0);
    if (depth > spread * 5.0) discard;

    // How far round the edge this is: 0 at the bottom middle, 1 back there again.
    vec2 n = p / size;
    float around = atan(-n.x, -n.y) / 6.2831853 + 0.5;
    around = fract(around + 0.5);
    float fromStart = min(around, 1.0 - around) * 2.0;

    float breathe = 0.86 + 0.14 * sin(time * 1.15);
    float drift = around - time * 0.055 + 0.05 * sin(around * 12.566 + time * 0.4);
    vec3 color = palette(drift);

    float d = max(depth, 0.0);
    float line = exp(-d / 2.2) * 0.95;
    float haze = exp(-d / (spread * (0.8 + 0.25 * breathe))) * 0.5 * breathe;
    float head = exp(-pow((fromStart - lap * 1.15) / 0.13, 2.0)) * step(0.001, lap);
    float alpha = line + haze + head * exp(-d / (spread * 1.5)) * 0.55;
    color = mix(color, vec3(0.80, 0.88, 1.0), head * exp(-d / 4.0) * 0.8);

    alpha *= smoothstep(0.0, 0.16, reveal * 1.16 - fromStart);
    // A little grain keeps the soft fade from showing steps.
    alpha += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 160.0 * step(0.01, alpha);
    alpha = clamp(alpha, 0.0, 1.0);
    gl_FragColor = vec4(color * alpha, alpha);
  }
`

const FALLBACK = "inset 0 0 0 2px rgb(0 56 255 / 0.7), inset 0 0 34px rgb(98 70 255 / 0.4)"
const easeOut = (t: number) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3

function start(canvas: HTMLCanvasElement, still: boolean) {
  const plain = () => {
    canvas.style.boxShadow = FALLBACK
  }
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, depth: false, powerPreference: "low-power" })
  if (!gl) {
    plain()
    return () => undefined
  }
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertexSource],
    [gl.FRAGMENT_SHADER, fragmentSource],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    plain()
    return () => undefined
  }
  gl.useProgram(program)
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const corner = gl.getAttribLocation(program, "corner")
  gl.enableVertexAttribArray(corner)
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)
  const at = (name: string) => gl.getUniformLocation(program, name)
  const uniforms = {
    size: at("size"),
    density: at("density"),
    time: at("time"),
    reveal: at("reveal"),
    lap: at("lap"),
    spread: at("spread"),
  }

  const began = performance.now()
  let lapFrom = -Infinity
  let frame = 0

  const draw = (now: number) => {
    const seconds = (now - began) / 1000
    const lap = (now - lapFrom) / 1100
    gl.uniform1f(uniforms.time, still ? 0 : seconds)
    gl.uniform1f(uniforms.reveal, still ? 1 : easeOut((seconds - 0.25) / 1.5))
    gl.uniform1f(uniforms.lap, still || lap > 1.2 ? 0 : lap)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  // It moves slowly, so half the frames are enough on phones and save battery.
  const gap = window.matchMedia("(pointer: coarse)").matches ? 30 : 0
  let drawn = 0
  const loop = (now: number) => {
    if (now - drawn >= gap) {
      draw(now)
      drawn = now
    }
    frame = requestAnimationFrame(loop)
  }
  const resize = () => {
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    // The glow is soft, so one canvas pixel per CSS pixel is plenty.
    canvas.width = width
    canvas.height = height
    gl.viewport(0, 0, width, height)
    gl.uniform2f(uniforms.size, width, height)
    gl.uniform1f(uniforms.density, 1)
    gl.uniform1f(uniforms.spread, width < 640 ? 9 : 17)
    draw(performance.now())
  }
  const onLap = () => {
    // A lap already under way finishes first, so repeats never jump or pile up.
    if (performance.now() - lapFrom > 1200) lapFrom = performance.now()
  }

  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  canvas.addEventListener("webglcontextlost", plain)
  window.addEventListener(GLOW_EVENT, onLap)
  if (!still) frame = requestAnimationFrame(loop)

  return () => {
    cancelAnimationFrame(frame)
    observer.disconnect()
    canvas.removeEventListener("webglcontextlost", plain)
    window.removeEventListener(GLOW_EVENT, onLap)
    gl.deleteBuffer(buffer)
    gl.deleteProgram(program)
  }
}

/** A neon outline round the whole window. Sits over the page. */
export function EdgeGlow() {
  const still = useReducedMotion()
  const ref = React.useRef<HTMLCanvasElement | null>(null)

  React.useEffect(() => {
    if (ref.current) return start(ref.current, still)
  }, [still])

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[45] h-full w-full" />
}
