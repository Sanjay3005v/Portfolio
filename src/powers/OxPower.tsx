import { forwardRef, useImperativeHandle, useRef } from "react"
import * as THREE from "three"
import gsap from "gsap"
import type { PowerHandle, PowerProps } from "./types"
import { useVaultStore } from "../store/useVaultStore"
import { playSfx } from "../utils/sound"

/**
 * Ox — Ironhorn Stone Power:
 * Heavy anticipation lift + ground-pound slam, expanding shockwave ring, cracked bedrock + camera shake.
 */
const OxPower = forwardRef<PowerHandle, PowerProps>(function OxPower(
  { accent, stoneGroupRef },
  ref,
) {
  const ringRef = useRef<THREE.Mesh>(null)
  const crackRef = useRef<THREE.Mesh>(null)
  const pulseShake = useVaultStore((s) => s.pulseShake)

  useImperativeHandle(ref, () => ({
    play: () =>
      new Promise<void>((resolve) => {
        const ring = ringRef.current
        const crack = crackRef.current
        const stone = stoneGroupRef?.current
        if (!ring || !crack) {
          resolve()
          return
        }

        ring.visible = true
        crack.visible = true
        ring.scale.set(0.2, 0.2, 0.2)
        crack.scale.set(0.2, 0.2, 0.2)
        const ringMat = ring.material as THREE.MeshBasicMaterial
        const crackMat = crack.material as THREE.MeshBasicMaterial
        ringMat.opacity = 0.95
        crackMat.opacity = 0.9

        const tl = gsap.timeline({
          onComplete: () => {
            ring.visible = false
            crack.visible = false
            resolve()
          },
        })

        if (stone) {
          tl.to(stone.position, { y: "+=0.65", duration: 0.24, ease: "power2.out" })
          tl.to(stone.position, {
            y: "-=0.65",
            duration: 0.14,
            ease: "power4.in",
            onComplete: () => {
              playSfx("impact", 0.72)
              pulseShake(0.65)
            },
          })
        } else {
          tl.call(() => {
            playSfx("impact", 0.72)
            pulseShake(0.65)
          })
        }

        tl.to(ring.scale, { x: 4.4, y: 4.4, z: 4.4, duration: 0.65, ease: "power3.out" }, ">")
        tl.to(ringMat, { opacity: 0, duration: 0.65, ease: "power2.in" }, "<")
        tl.to(crack.scale, { x: 3.1, y: 3.1, z: 1, duration: 0.5, ease: "back.out(1.4)" }, "<")
        tl.to(crackMat, { opacity: 0, duration: 0.55, delay: 0.18 }, "<")
      }),
  }))

  return (
    <group position={[0, -0.75, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh ref={ringRef} visible={false}>
        <ringGeometry args={[0.7, 0.98, 24]} />
        <meshBasicMaterial color={accent} transparent opacity={0.9} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <mesh ref={crackRef} visible={false}>
        <ringGeometry args={[0.3, 0.72, 8]} />
        <meshBasicMaterial color="#e04f3e" wireframe transparent opacity={0.9} toneMapped={false} />
      </mesh>
    </group>
  )
})

export default OxPower
