"use client"

import * as React from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import type * as THREE from "three"
import type { Design } from "@/components/trip/design-board"
import { createFocus } from "@/components/trip/focus"
import { createWorld, type PageLayout, type StopId, type WorldHandle } from "@/components/trip/world"

interface SceneProps {
  layout: PageLayout
  light: boolean
  /** Another scene is in front of it. */
  paused: boolean
  reducedMotion: boolean
  urduFont: string
  designs: Design[]
  handleRef: React.RefObject<WorldHandle | null>
  onVisit: (stop: StopId) => void
  onPlace: (name: string, stop: StopId) => void
  onNear: (stop: StopId | null) => void
  onDesign: (photo: number) => void
  onLook: () => void
  onRide: () => void
  onLoad: (done: number) => void
  onReady: () => void
  onShown: () => void
  onLost: () => void
}

function World({ layout, light, reducedMotion, urduFont, designs, handleRef, onVisit, onPlace, onNear, onDesign, onLook, onRide, onLoad, onReady, onShown, onLost }: SceneProps) {
  const worldRef = React.useRef<ReturnType<typeof createWorld> | null>(null)
  const layoutRef = React.useRef(layout)
  const scene = useThree((state) => state.scene)
  const gl = useThree((state) => state.gl)
  const camera = useThree((state) => state.camera)

  React.useEffect(() => {
    let alive = true
    const canvas = gl.domElement
    canvas.addEventListener("webglcontextlost", onLost)
    // The signs are painted once, so the Urdu letters have to be there first.
    void document.fonts
      .load(`700 60px ${urduFont}`, "چائے")
      .catch(() => [])
      .then(() => {
        if (!alive) return
        const world = createWorld({ scene, lens: camera as THREE.PerspectiveCamera, canvas, light, reducedMotion, urduFont, designs, onVisit, onPlace, onNear, onDesign, onLook, onRide, onLoad, onShown })
        world.setLayout(layoutRef.current)
        worldRef.current = world
        handleRef.current = world
        world.step(0.016)
      })
    return () => {
      alive = false
      canvas.removeEventListener("webglcontextlost", onLost)
      handleRef.current = null
      worldRef.current?.dispose()
      worldRef.current = null
    }
  }, [scene, gl, camera, light, reducedMotion, urduFont, designs, handleRef, onVisit, onPlace, onNear, onDesign, onLook, onRide, onLoad, onShown, onLost])

  React.useEffect(() => {
    layoutRef.current = layout
    worldRef.current?.setLayout(layout)
  }, [layout])

  const focusRef = React.useRef<ReturnType<typeof createFocus> | null>(null)
  React.useEffect(() => {
    const focus = createFocus(light)
    focusRef.current = focus
    return () => {
      focusRef.current = null
      focus.dispose()
    }
  }, [light])

  const drawnRef = React.useRef(0)
  // Drawn here rather than by the canvas, so the background can go out of focus.
  useFrame((_, delta) => {
    const world = worldRef.current
    if (!world || !focusRef.current) return
    if (!world.isOpen()) {
      // Behind the paper: no need to draw it, except once or twice when all is there, so it is ready to go.
      if (!world.isSettled() || drawnRef.current > 2) return
      drawnRef.current += 1
      if (drawnRef.current === 3) onReady()
    }
    world.step(Math.min(delta, 0.04))
    focusRef.current.render(gl, scene, camera, world.focus, world.outlined)
  }, 1)
  return null
}

export default function TripScene(props: SceneProps) {
  return (
    <Canvas flat frameloop={props.paused ? "never" : "always"} shadows="percentage" dpr={[1, props.light ? 1.4 : 2]} resize={{ scroll: false }}>
      <World {...props} />
    </Canvas>
  )
}
