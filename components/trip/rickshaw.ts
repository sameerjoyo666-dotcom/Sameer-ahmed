import * as THREE from "three"
import type { Kit } from "@/components/trip/kit"
import type { FetchModel } from "@/components/trip/models"
import { createMistDriver } from "@/components/trip/mist-driver"
import { BRIGHT, rosette, sheet } from "@/components/trip/truck-art"

/** The radius of the wheels. */
const WHEEL = { rickshaw: 0.289, car: 0.32 }

/** Sameer's own rickshaw, from Blender, or a car for visitors from the US. It points along +x. */
export function createRickshaw(kit: Kit, fetchModel: FetchModel, light: boolean, us: boolean) {
  const { keep, picture } = kit
  const rickshaw = new THREE.Group()
  const cab = new THREE.Group()
  rickshaw.add(cab)
  const wheels: THREE.Object3D[] = []
  const carPaint = keep(new THREE.MeshPhongMaterial({ vertexColors: true, side: THREE.DoubleSide, specular: "#2a2e34", shininess: 90 }))
  carPaint.defines = { ...carPaint.defines, SEASON: 1 }
  fetchModel(`${us ? "us/car" : "rickshaw"}${light ? "-small" : ""}`, (model) => {
    model.traverse((part) => {
      if (!(part instanceof THREE.Mesh)) return
      // Its own shadows are in the paint already.
      part.receiveShadow = false
      const paint = part.material as THREE.MeshLambertMaterial
      // Snow does not stay on a warm car, nor inside it.
      if (us) paint.defines = { ...paint.defines, SEASON: 1 }
      if (paint.transparent) part.castShadow = false
      else if (paint.map) {
        paint.color.setScalar(0.95)
        paint.emissive.setScalar(0.62)
        paint.emissiveMap = paint.map
      } else if (us) part.material = carPaint
    })
    for (const part of [...model.children])
      if (part.name.startsWith("wheel")) {
        wheels.push(part)
        rickshaw.add(part)
      } else cab.add(part)
    if (!us) cab.add(createMistDriver(kit, light))
  })

  // A crown of painted flowers, for the truck.
  const crownPaint = keep(
    new THREE.MeshLambertMaterial({
      alphaTest: 0.5,
      side: THREE.DoubleSide,
      map: picture(
        sheet(512, 256, (g, w, h) => {
          g.translate(w / 2, h)
          for (const [r, n, color, mark] of [
            [232, 11, BRIGHT.red, BRIGHT.yellow],
            [176, 9, BRIGHT.yellow, BRIGHT.red],
            [118, 7, BRIGHT.blue, BRIGHT.white],
          ] as const) {
            for (let i = 0; i < n; i += 1) {
              const turn = -Math.PI * ((i + 0.5) / n)
              for (const [far, size, fill] of [[r - 24, 26, color], [r - 22, 10, mark]] as const) {
                g.fillStyle = fill
                g.beginPath()
                g.arc(Math.cos(turn) * far, Math.sin(turn) * far, size, 0, 7)
                g.fill()
              }
            }
            g.fillStyle = color
            g.beginPath()
            g.arc(0, 0, r - 30, Math.PI, 0)
            g.fill()
          }
          rosette(g, 0, -42, 46)
        })
      ),
    })
  )

  return { rickshaw, cab, wheels, wheel: us ? WHEEL.car : WHEEL.rickshaw, crownPaint }
}
