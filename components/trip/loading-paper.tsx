"use client"

import * as React from "react"

const VERTEX = `attribute vec2 at; void main() { gl_Position = vec4(at, 0.0, 1.0); }`

/** The page as paper, burning away from one point. */
const FRAGMENT = /* glsl */ `
precision highp float;
uniform vec2 size;
uniform vec2 origin;
uniform float burnt;
uniform float clock;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float cloud(vec2 p) { return noise(p) * 0.5 + noise(p * 2.1 + 7.0) * 0.25 + noise(p * 4.3 + 3.0) * 0.15 + noise(p * 9.0) * 0.1; }
void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
  float big = max(size.x, size.y);
  float edge = distance(p, origin) / big + (cloud(p / (big * 0.055)) - 0.5) * 0.36 - burnt;
  vec3 paper = vec3(0.965, 0.929, 0.859);
  // Browned by the heat, then black, then glowing at the very edge.
  float heat = 1.0 - smoothstep(0.02, 0.16, edge);
  paper *= mix(vec3(1.0), vec3(0.72, 0.46, 0.24), heat);
  paper = mix(paper, vec3(0.07, 0.035, 0.02), 1.0 - smoothstep(0.008, 0.04, edge));
  float flicker = 0.65 + 0.5 * noise(p / (big * 0.012) + vec2(0.0, clock * 5.0));
  float ember = 1.0 - smoothstep(0.0, 0.013, edge);
  paper = mix(paper, mix(vec3(1.0, 0.3, 0.04), vec3(1.0, 0.86, 0.45), ember * flicker) * (0.7 + flicker), ember);
  float there = step(0.0, edge);
  // The glow of the fire over what is behind, and sparks going up.
  float glow = edge < 0.0 ? exp(edge * 34.0) * 0.55 * flicker : 0.0;
  vec3 light = vec3(1.0, 0.5, 0.14) * glow;
  for (int i = 0; i < 3; i += 1) {
    float layer = float(i);
    float cell = big * (0.028 + layer * 0.016);
    vec2 g = p / cell + vec2(sin(clock * 1.3 + layer) * 0.35, clock * (2.2 + layer));
    vec2 id = floor(g);
    float lucky = step(0.82, hash(id + layer * 17.0));
    vec2 off = fract(g) - 0.5 - (vec2(hash(id + 3.1), hash(id + 8.7)) - 0.5) * 0.7;
    float near = exp(-abs(edge + 0.05) * 13.0);
    light += vec3(1.0, 0.72, 0.28) * lucky * near * smoothstep(0.1, 0.0, length(off)) * (0.5 + 0.5 * sin(clock * 14.0 + hash(id) * 40.0)) * 1.4;
  }
  gl_FragColor = vec4(paper * there + light, there);
}`

/** Sets the fire ready. Gives back what starts it, or null when the browser cannot draw it. */
function layFire(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false })
  if (!gl) return null
  const program = gl.createProgram()
  for (const [kind, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(kind)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(gl.getAttribLocation(program, "at"))
  gl.vertexAttribPointer(gl.getAttribLocation(program, "at"), 2, gl.FLOAT, false, 0, 0)
  const at = (name: string) => gl.getUniformLocation(program, name)

  let frame = 0
  const start = (seconds: number, from: DOMRect, onEnd: () => void) => {
    const ratio = Math.min(window.devicePixelRatio, 1.5)
    const room = canvas.getBoundingClientRect()
    canvas.width = Math.round(room.width * ratio)
    canvas.height = Math.round(room.height * ratio)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(at("size"), canvas.width, canvas.height)
    gl.uniform2f(at("origin"), (from.left + from.width / 2 - room.left) * ratio, (from.top + from.height / 2 - room.top) * ratio)
    const reach = Math.hypot(room.width, room.height) / 2 / Math.max(room.width, room.height)
    const [burnt, clock] = [at("burnt"), at("clock")]
    let time = 0
    let last = 0
    const draw = (now: number) => {
      // A slow frame holds the fire back instead of skipping part of it.
      time += last ? Math.min(0.06, (now - last) / 1000) : 0
      last = now
      const t = time / seconds
      gl.uniform1f(burnt, -0.18 + (reach + 0.4) * Math.pow(t, 1.4))
      gl.uniform1f(clock, time)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      if (t < 1) frame = requestAnimationFrame(draw)
      else {
        gl.getExtension("WEBGL_lose_context")?.loseContext()
        onEnd()
      }
    }
    draw(performance.now())
  }
  const stop = () => cancelAnimationFrame(frame)
  return { start, stop }
}

/** The blocks of the loading bar. */
const BLOCKS = 16

interface LoadingPaperProps {
  label?: string
  /** Something to read while it loads. */
  children?: React.ReactNode
  /** How much has arrived, from 0 to 1. */
  done: number
  /** Everything is here: the paper burns away. */
  burn: boolean
  reducedMotion: boolean
  /** The fire has been lit. */
  onAlight: () => void
  onBurnt: () => void
}

/** A blank page with one soft light on it, breathing while the city loads. */
export function LoadingPaper({ label = "Loading the city", children, done, burn, reducedMotion, onAlight, onBurnt }: LoadingPaperProps) {
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const orbRef = React.useRef<HTMLDivElement | null>(null)
  const doneRef = React.useRef(done)
  const burnRef = React.useRef(burn)
  const [percent, setPercent] = React.useState(0)
  const [alight, setAlight] = React.useState(false)

  React.useEffect(() => {
    doneRef.current = done
    burnRef.current = burn
  }, [done, burn])

  // Drives on smoothly towards what has arrived, and lights the paper at the end of the road.
  React.useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const fire = reducedMotion || !canvasRef.current ? null : layFire(canvasRef.current)
    let frame = 0
    let timer = 0
    let at = 0
    let last = performance.now()
    const begun = last
    const drive = (now: number) => {
      const passed = Math.min(0.1, (now - last) / 1000)
      last = now
      // It is already moving while the first files are on their way.
      const early = 0.16 * (1 - Math.exp(-(now - begun) / 2500))
      const goal = burnRef.current ? 1 : Math.min(0.97, Math.max(early, 0.1 + doneRef.current * 0.87))
      at = reducedMotion ? goal : Math.max(at, Math.min(goal, at + Math.max(0.04, (goal - at) * 3.2) * passed))
      root.style.setProperty("--done", at.toFixed(4))
      setPercent(Math.round(at * 100))
      if (at < 1) {
        frame = requestAnimationFrame(drive)
        return
      }
      setAlight(true)
      onAlight()
      if (fire && orbRef.current) fire.start(2.5, orbRef.current.getBoundingClientRect(), onBurnt)
      else timer = window.setTimeout(onBurnt, 500)
    }
    frame = requestAnimationFrame(drive)
    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(timer)
      fire?.stop()
    }
  }, [reducedMotion, onAlight, onBurnt])

  return (
    <div ref={rootRef} className={`trip-paper fixed inset-0 z-50 overflow-hidden text-[#3e281a] ${alight ? "trip-alight pointer-events-none" : "trip-loading"} ${alight && reducedMotion ? "trip-fade" : ""}`} style={{ "--done": 0 } as React.CSSProperties}>
      <style>{`
        html:has(.trip-loading) { overflow: hidden }
        .trip-paper:not(.trip-alight), .trip-fade { background: #f6eddb }
        .trip-fade { opacity: 0; transition: opacity 0.45s }
        /* It grows a little as the city arrives, then opens as the paper catches fire. */
        .trip-orb { transform: scale(calc(0.82 + var(--done) * 0.18)) }
        .trip-alight .trip-orb { transform: scale(2.6); opacity: 0; transition: transform 0.9s cubic-bezier(0.5, -0.35, 0.8, 0.5), opacity 0.35s 0.5s }
        .trip-bar, .trip-words { transition: opacity 0.3s }
        .trip-alight .trip-bar, .trip-alight .trip-words { opacity: 0 }
        .trip-block { background: linear-gradient(#ffcf6b, #f2994a); box-shadow: inset 0 2px 0 rgb(255 255 255 / 0.65), inset 0 -2px 0 rgb(150 70 20 / 0.28) }
        @media (prefers-reduced-motion: no-preference) {
          .trip-block { animation: trip-block 0.32s cubic-bezier(0.2, 1.6, 0.4, 1) both }
          .trip-next { animation: trip-next 0.9s ease-in-out infinite }
          @keyframes trip-block { from { transform: scale(0.3); opacity: 0 } }
          @keyframes trip-next { 0%, 100% { opacity: 0.15 } 50% { opacity: 0.6 } }
          .trip-breath { animation: trip-breath 3.4s ease-in-out infinite }
          .trip-halo { animation: trip-halo 3.4s ease-in-out infinite }
          .trip-swirl { animation: trip-swirl 9s linear infinite }
          .trip-swirl-back { animation: trip-swirl 13s linear infinite reverse }
          @keyframes trip-breath { 0%, 100% { transform: scale(0.88) } 50% { transform: scale(1.08) } }
          @keyframes trip-halo { 0%, 100% { transform: scale(0.9); opacity: 0.35 } 50% { transform: scale(1.35); opacity: 0.75 } }
          @keyframes trip-swirl { to { transform: rotate(360deg) } }
        }
      `}</style>
      <noscript>
        <style>{`.trip-paper { display: none } html:has(.trip-loading) { overflow: auto } .trip-enter { opacity: 1 !important; translate: none !important; visibility: visible !important }`}</style>
      </noscript>
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full" />
      <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} className="absolute inset-0 grid place-items-center">
        <div ref={orbRef} aria-hidden="true" className="trip-orb relative size-[148px] md:size-[176px]">
          <div className="trip-halo absolute -inset-[45%] rounded-full bg-[radial-gradient(closest-side,rgb(255_190_92/0.75),rgb(255_190_92/0))]" />
          <div className="trip-breath absolute inset-0 overflow-hidden rounded-full bg-[#ffd9a0] shadow-[inset_0_0_26px_rgb(255_255_255/0.9)]">
            <div className="trip-swirl absolute -inset-1/4 bg-[radial-gradient(circle_at_28%_34%,#ff8a5c,transparent_46%),radial-gradient(circle_at_74%_66%,#f5b921,transparent_48%)]" />
            <div className="trip-swirl-back absolute -inset-1/4 bg-[radial-gradient(circle_at_70%_26%,#59c2b1,transparent_40%),radial-gradient(circle_at_30%_78%,#fff3d9,transparent_44%)]" />
            <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_36%_28%,rgb(255_255_255/0.85),transparent_42%)]" />
          </div>
        </div>
        {/* Like in a game: one block after another. */}
        <div aria-hidden="true" className="trip-bar absolute top-1/2 left-1/2 mt-[150px] w-[min(300px,78vw)] -translate-x-1/2 md:mt-[180px]">
          <div className="mb-2 flex items-baseline justify-between px-1 font-mono text-[13px] font-bold tracking-[0.12em] uppercase">
            <span>Loading</span>
            <span className="text-[17px] tracking-normal tabular-nums">{percent}%</span>
          </div>
          <div className="flex h-[26px] gap-[3px] rounded-[9px] border-[3px] border-[#3e281a] bg-[#fffaf0] p-[3px] shadow-[0_4px_0_rgb(62_40_26/0.22)]">
            {Array.from({ length: BLOCKS }, (_, i) => {
              const full = Math.floor((percent / 100) * BLOCKS + 0.001)
              return <span key={i} className="flex-1 overflow-hidden rounded-[3px] bg-[#3e281a]/8">{i < full ? <span className="trip-block block size-full rounded-[3px]" /> : i === full && <span className="trip-next block size-full rounded-[3px] bg-[#f2994a] opacity-40" />}</span>
            })}
          </div>
        </div>
      </div>
      {children && <div className="trip-words absolute inset-0 text-center">{children}</div>}
    </div>
  )
}
