import { forwardRef, useImperativeHandle, useRef } from "react"
import * as THREE from "three"
import gsap from "gsap"
import type { PowerHandle, PowerProps } from "./types"
import { useVaultStore } from "../store/useVaultStore"
import { playSfx } from "../utils/sound"

/**
 * Tiger — Striped Flame Stone Power:
 * Three fierce ink-and-fire claw arcs slash diagonally across the 3D field + screen claw flash.
 */
const TigerPower = forwardRef<PowerHandle, PowerProps>(function TigerPower({ accent }, ref) {
  const slashGroupRef = useRef<THREE.Group>(null)
  const triggerOverlay = useVaultStore((s) => s.triggerScreenOverlay)
  const pulseShake = useVaultStore((s) => s.pulseShake)

  useImperativeHandle(ref, () => ({
    play: () =>
      new Promise<void>((resolve) => {
        const grp = slashGroupRef.current
        if (!grp) {
          resolve()
          return
        }
        grp.visible = true
        const slashes = grp.children as THREE.Mesh[]
        slashes.forEach((m) => {
          m.scale.set(0.05, 1, 1)
          ;(m.material as THREE.MeshBasicMaterial).opacity = 1
        })

        const tl = gsap.timeline({
          onComplete: () => {
            grp.visible = false
            resolve()
          },
        })

        tl.call(() => {
          playSfx("whoosh", 0.65)
          triggerOverlay("claws", accent, 650)
          pulseShake(0.38)
        })

        slashes.forEach((m, idx) => {
          tl.to(
            m.scale,
            { x: 2.6, y: 1.3, duration: 0.22, ease: "power4.out" },
            idx * 0.09,
          )
          tl.to(
            m.material as THREE.MeshBasicMaterial,
            { opacity: 0, duration: 0.42, ease: "power2.in" },
            0.25 + idx * 0.09,
          )
        })

        tl.to({}, { duration: 0.25 })
      }),
  }))

  return (
    <group ref={slashGroupRef} visible={false} rotation={[0, 0, -0.58]}>
      {[-0.36, 0, 0.36].map((yOffset, i) => (
        <mesh key={i} position={[0, yOffset, 0.45]}>
          <planeGeometry args={[1.65, 0.14]} />
          <meshBasicMaterial
            color={i === 1 ? "#fde047" : accent}
            transparent
            opacity={1}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  )
})

export default TigerPower
