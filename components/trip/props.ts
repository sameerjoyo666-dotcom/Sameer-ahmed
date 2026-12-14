import * as THREE from "three"
import type { FetchModel } from "@/components/trip/models"

/** How near the rickshaw is, when a model is fetched. */
const NEAR = 75
/** At the start only what is in sight is waited for; these small ones come right after. */
const FIRST = 30
const SMALL = ["dog", "cat", "chicken", "robin", "sheets"]

/** Some are painted for a brighter sun than this one, and the fish for a darker one. */
const BRIGHTER: Record<string, number> = { horse: 1.7, chicken: 2, robin: 1.8, cat: 1.5, bee: 1.8, parakeet: 1.25, coffeecart: 1.8, fish: 0.65, ferrisbase: 2.2, ferriswheel: 2.2, ferriscabin: 2.2, carousel: 1.5, wreck: 1.7, mazar: 1.2, talwar: 1.4, clocktower: 1.25, saloon: 1.5 }
/** How fast the ones with a second pose go back and forth: wings quickly, heads slowly. */
const PACE: Record<string, number> = { robin: 13, bee: 46, horse: 0.45, cat: 0.6 }

/** Models along the road. Each one is fetched once, on the way there, and shared by all its places. */
export function createProps(fetchModel: FetchModel) {
  const waiting = new Map<string, { holder: THREE.Object3D; z: number }[]>()
  const moving: { mesh: THREE.Mesh; pace: number; late: number }[] = []
  const add = (file: string, holder: THREE.Object3D, z = holder.position.z) => {
    const places = waiting.get(file)
    if (places) places.push({ holder, z })
    else waiting.set(file, [{ holder, z }])
  }
  const near = (z: number, starting: boolean) => {
    const reach = starting ? FIRST : NEAR
    for (const [file, places] of waiting) {
      if (starting && SMALL.includes(file)) continue
      if (!places.some((place) => Math.abs(place.z - z) < reach)) continue
      waiting.delete(file)
      fetchModel(file, (model) => {
        const bright = BRIGHTER[file]
        if (bright)
          model.traverse((part) => {
            if (part instanceof THREE.Mesh) (part.material as THREE.MeshLambertMaterial).color.setScalar(bright)
          })
        places.forEach(({ holder }, i) => {
          const copy = model.clone()
          holder.add(copy)
          if (PACE[file])
            copy.traverse((part) => {
              if (part instanceof THREE.Mesh && part.morphTargetInfluences) moving.push({ mesh: part, pace: PACE[file], late: i * 1.7 })
            })
        })
      })
    }
  }
  const move = (clock: number) => {
    for (const { mesh, pace, late } of moving) mesh.morphTargetInfluences![0] = 0.5 - 0.5 * Math.cos(clock * pace + late)
  }
  return { add, near, move }
}
