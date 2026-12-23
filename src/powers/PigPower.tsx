import { forwardRef, useImperativeHandle, useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import gsap from "gsap"
import type { PowerHandle, PowerProps } from "./types"
import { playSfx } from "../utils/sound"

const ITEMS = 44

/**
 * Pig — Fortune Stone Power:
 * Antique gold coins and lucky cinnabar confetti flutter and cascade around the stone.
 */
const PigPower = forwardRef<PowerHandle, PowerProps>(function PigPower({ accent }, ref) {
  const coinsRef = useRef<THREE.InstancedMesh>(null)
  const confettiRef = useRef<THREE.InstancedMesh>(null)
  const stateRef = useRef({ active: false, t: 0 })
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const drops = useMemo(
    () =>
      Array.from({ length: ITEMS }, (_, i) => ({
        x: ((i % 9) - 4) * 0.38 + Math.sin(i) * 0.14,
        yStart: 1.55 + (i % 5) * 0.25,
        z: ((i % 5) - 2) * 0.3,
        spin: 4 + (i % 4) * 1.8,
      })),
    [],
  )

  useFrame(({ clock }) => {
    const coins = coinsRef.current
    const confetti = confettiRef.current
    if (!coins || !confetti) return
    const { active, t } = stateRef.current
    if (!active) {
      coins.visible = false
      confetti.visible = false
      return
    }
    coins.visible = true
    confetti.visible = true
    const elapsed = clock.getElapsedTime()
    const scale = t < 0.2 ? t / 0.2 : t > 0.78 ? 1 - (t - 0.78) / 0.22 : 1

    for (let i = 0; i < ITEMS; i++) {
      const d = drops[i]
      const y = d.yStart - t * 3.1
      dummy.position.set(d.x + Math.sin(elapsed * 4 + i) * 0.12, y, d.z)
      dummy.rotation.set(elapsed * d.spin, i, elapsed * 2)
      dummy.scale.setScalar(0.11 * Math.max(0.01, scale))
      dummy.updateMatrix()
      if (i % 2 === 0) {
        coins.setMatrixAt(i, dummy.matrix)
        dummy.scale.setScalar(0.001)
        dummy.updateMatrix()
        confetti.setMatrixAt(i, dummy.matrix)
      } else {
        confetti.setMatrixAt(i, dummy.matrix)
        dummy.scale.setScalar(0.001)
        dummy.updateMatrix()
        coins.setMatrixAt(i, dummy.matrix)
      }
    }
    coins.instanceMatrix.needsUpdate = true
    confetti.instanceMatrix.needsUpdate = true
  })

  useImperativeHandle(ref, () => ({
    play: () =>
      new Promise<void>((resolve) => {
        stateRef.current = { active: true, t: 0 }
        playSfx("chime", 0.6)
        gsap.to(stateRef.current, {
          t: 1,
          duration: 1.15,
          ease: "power1.inOut",
          onComplete: () => {
            stateRef.current.active = false
            resolve()
          },
        })
      }),
  }))

  return (
    <group>
      <instancedMesh ref={coinsRef} args={[undefined, undefined, ITEMS]} visible={false}>
        <cylinderGeometry args={[1, 1, 0.22, 12]} />
        <meshBasicMaterial color="#e2b857" toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={confettiRef} args={[undefined, undefined, ITEMS]} visible={false}>
        <boxGeometry args={[0.9, 1.3, 0.1]} />
        <meshBasicMaterial color={accent} toneMapped={false} />
      </instancedMesh>
    </group>
  )
})

export default PigPower
