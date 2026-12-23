import { forwardRef, useImperativeHandle, useRef } from "react"
import * as THREE from "three"
import gsap from "gsap"
import type { PowerHandle, PowerProps } from "./types"
import { playSfx } from "../utils/sound"

const GHOSTS = [
  [-1.35, 0.42, -0.2],
  [1.25, -0.35, 0.15],
  [-0.95, -0.55, 0.3],
  [1.05, 0.58, -0.25],
] as const

/**
 * Rabbit — Moonstep Stone Power:
 * Sonic zig-zag dash leaving four shimmering jade afterimage silhouettes across the air.
 */
const RabbitPower = forwardRef<PowerHandle, PowerProps>(function RabbitPower(
  { accent, stoneGroupRef },
  ref,
) {
  const ghostsRef = useRef<THREE.Group>(null)

  useImperativeHandle(ref, () => ({
    play: () =>
      new Promise<void>((resolve) => {
        const grp = ghostsRef.current
        const stone = stoneGroupRef?.current
        if (!grp) {
          resolve()
          return
        }
        grp.visible = true
        const items = grp.children as THREE.Mesh[]
        items.forEach((m) => {
          ;(m.material as THREE.MeshBasicMaterial).opacity = 0
          m.scale.setScalar(0.85)
        })

        const origPos = stone ? stone.position.clone() : new THREE.Vector3()
        const tl = gsap.timeline({
          onComplete: () => {
            if (stone) stone.position.copy(origPos)
            grp.visible = false
            resolve()
          },
        })

        playSfx("whoosh", 0.6)
        GHOSTS.forEach(([gx, gy, gz], i) => {
          if (stone) {
            tl.to(stone.position, {
              x: origPos.x + gx,
              y: origPos.y + gy,
              z: origPos.z + gz,
              duration: 0.12,
              ease: "power3.inOut",
            })
          }
          const m = items[i]
          if (m) {
            tl.to(m.material as THREE.MeshBasicMaterial, { opacity: 0.68, duration: 0.08 }, "<")
            tl.to(m.material as THREE.MeshBasicMaterial, { opacity: 0, duration: 0.45, ease: "power2.out" })
          }
        })

        if (stone) {
          tl.to(stone.position, {
            x: origPos.x,
            y: origPos.y,
            z: origPos.z,
            duration: 0.18,
            ease: "back.out(2)",
          })
        }
      }),
  }))

  return (
    <group ref={ghostsRef} visible={false}>
      {GHOSTS.map(([x, y, z], idx) => (
        <mesh key={idx} position={[x, y, z]}>
          <cylinderGeometry args={[0.56, 0.56, 0.2, 16]} />
          <meshBasicMaterial
            color={accent}
            wireframe
            transparent
            opacity={0}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  )
})

export default RabbitPower
