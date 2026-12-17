import * as THREE from "three"
import type { Kit } from "@/components/trip/kit"
import { BRIGHT, panelArt, truckSide } from "@/components/trip/truck-art"

/** The big painted truck, parked. Its painted side faces +z. */
export function createTruck({ keep, paint, art, add, cube, tube }: Kit, crownPaint: THREE.Material, urduFont: string | null) {
  const tint = new THREE.Color()
  const dummy = new THREE.Object3D()
  const tyre = paint("#2b2628")
  const truck = new THREE.Group()
  const side = art(truckSide(urduFont))
  const plain = paint(BRIGHT.red)
  add(truck, cube, [plain, plain, paint(BRIGHT.yellow), plain, side, plain], [-0.9, 2.35, 0], [6.4, 2.6, 2.1])
  add(truck, cube, paint("#3a2a2c"), [-0.2, 0.86, 0], [7.8, 0.34, 1.7])
  add(truck, cube, [plain, plain, plain, plain, art(panelArt(BRIGHT.blue, BRIGHT.orange)), plain], [3.2, 1.75, 0], [1.7, 1.75, 2])
  add(truck, cube, keep(new THREE.MeshLambertMaterial({ color: "#394a55" })), [3.4, 2.2, 1.01], [0.9, 0.6, 0.04], false)
  const prow = add(truck, cube, art(panelArt(BRIGHT.orange, BRIGHT.blue)), [3.0, 3.35, 0], [2.4, 1.15, 2.3])
  prow.rotation.z = 0.14
  const truckCrown = add(truck, keep(new THREE.PlaneGeometry(3.1, 1.5)), crownPaint, [-0.9, 4.36, 1])
  truckCrown.castShadow = true
  for (const at of [-3.1, -1.9, 3]) {
    for (const z of [-0.85, 0.85]) {
      const wheel = add(truck, tube, tyre, [at, 0.52, z], [0.52, 0.34, 0.52])
      wheel.rotation.x = Math.PI / 2
      const hub = add(truck, tube, paint(BRIGHT.yellow), [at, 0.52, z], [0.28, 0.36, 0.28], false)
      hub.rotation.x = Math.PI / 2
    }
  }
  const CHAINS = 26
  const chains = new THREE.InstancedMesh(tube, keep(new THREE.MeshLambertMaterial()), CHAINS)
  for (let i = 0; i < CHAINS; i += 1) chains.setColorAt(i, tint.set(i % 2 ? BRIGHT.yellow : BRIGHT.white))
  chains.frustumCulled = false
  truck.add(keep(chains))
  for (let i = 0; i < CHAINS; i += 1) {
    dummy.position.set(-4 + (i / (CHAINS - 1)) * 6.3, 0.86, 1.02)
    dummy.scale.set(0.025, 0.34, 0.025)
    dummy.updateMatrix()
    chains.setMatrixAt(i, dummy.matrix)
  }
  return truck
}
