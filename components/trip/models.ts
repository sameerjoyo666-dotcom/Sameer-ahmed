import * as THREE from "three"
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js"
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js"
import type { Kit } from "@/components/trip/kit"

/** The ones with their own copy for visitors from the US, in public/trip/us. */
const AMERICAN = new Set(["saddar", "billboard", "saloon", "hotdog", "u_dawa", "u_gari", "u_ishtihar", "u_kachra", "u_thook", "u_udhar"])

export type FetchModel = (file: string, ready: (model: THREE.Group) => void) => void

/** Loads the models in public/trip, and gives them the same simple paint as everything else here. */
export function createModels(kit: Kit, light: boolean, us: boolean): FetchModel {
  const { keep } = kit
  const loader = new GLTFLoader(kit.loads).setMeshoptDecoder(MeshoptDecoder)
  let gone = false
  keep({ dispose: () => void (gone = true) })
  return (file, ready) =>
    loader.load(
      `/trip/${us && AMERICAN.has(file) ? `us/${file}` : file}.glb`,
      ({ scene }) => {
        const paints = new Map<THREE.Material, THREE.Material>()
        scene.traverse((object) => {
          if (!(object instanceof THREE.Mesh)) return
          const from = object.material as THREE.MeshStandardMaterial
          const { color, normal } = object.geometry.attributes
          keep(object.geometry)
          if (!paints.has(from)) {
            const { map, normalMap, alphaTest, side, transparent, opacity } = from
            if (map) keep(map).anisotropy = light ? 2 : 8
            if (normalMap) keep(normalMap)
            // A surface with fine detail gets a paint that shows it.
            const paint = normalMap
              ? new THREE.MeshStandardMaterial({ map, normalMap, alphaTest, side, roughness: 0.85, color: new THREE.Color(1.5, 1.5, 1.5) })
              : new THREE.MeshLambertMaterial({ map, alphaTest, side, vertexColors: !!color, flatShading: !normal, ...(transparent && { transparent, opacity, color: from.color, depthWrite: false }) })
            paints.set(from, keep(paint))
            from.dispose()
          }
          object.material = paints.get(from)!
          object.castShadow = object.receiveShadow = true
        })
        // Left before it arrived.
        if (gone) kit.dispose()
        else ready(scene)
      },
      undefined,
      // Without the model the road still works.
      () => {}
    )
}
