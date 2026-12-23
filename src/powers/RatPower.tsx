import { forwardRef, useImperativeHandle, useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import gsap from "gsap"
import type { PowerHandle, PowerProps } from "./types"
import { playSfx } from "../utils/sound"

const COUNT = 48

/**
 * Rat — Whisker Stone Power:
 * Swarm of tiny glowing jade glyphs scurries outward and assembles into calligraphy rings.
 */
const RatPower = forwardRef<PowerHandle, PowerProps>(function RatPower({ accent }, ref) {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const stateRef = useRef({ active: false, progress: 0 })
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const seeds = useMemo(
    () =>
      Array.from({ length: COUNT }, (_, i) => {
        const angle = (i / COUNT) * Math.PI * 2 + (i % 5) * 0.21
        const ring = i % 3
        return {
          angle,
          radius: 0.9 + ring * 0.48,
          height: ((i % 7) - 3) * 0.14,
          speed: 3 + (i % 4),
          scale: 0.06 + (i % 3) * 0.025,
        }
      }),
    [],
  )

  useFrame(({ clock }) => {
    const mesh = meshRef.current
    if (!mesh) return
    const { active, progress } = stateRef.current
    if (!active) {
      mesh.visible = false
      return
    }
    mesh.visible = true
    const t = clock.getElapsedTime()

    for (let i = 0; i < COUNT; i++) {
      const s = seeds[i]
      // Phase 1 (0..0.55): scurry rapidly outward; Phase 2 (0.55..1): lock into text-like twin orbit rings
      const spread = progress < 0.55 ? progress / 0.55 : 1 - (progress - 0.55) * 0.45
      const scurryWobble = Math.sin(t * 22 + i) * 0.14 * (1 - progress)
      const r = 0.2 + s.radius * spread
      const a = s.angle + t * 1.4 + progress * 2.2
      dummy.position.set(
        Math.cos(a) * r + scurryWobble,
        s.height * (1 - progress * 0.5) + Math.sin(a * 3) * 0.12,
        Math.sin(a) * r * 0.45,
      )
      dummy.rotation.set(a, t * s.speed, i)
      const pulse = Math.sin(progress * Math.PI)
      dummy.scale.setScalar(s.scale * Math.max(0.01, pulse * 1.35))
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  })

  useImperativeHandle(ref, () => ({
    play: () =>
      new Promise<void>((resolve) => {
        stateRef.current.active = true
        stateRef.current.progress = 0
        playSfx("chime", 0.5)
        gsap.to(stateRef.current, {
          progress: 1,
          duration: 1.15,
          ease: "power2.out",
          onComplete: () => {
            stateRef.current.active = false
            resolve()
          },
        })
      }),
  }))

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, COUNT]} visible={false}>
      <boxGeometry args={[1, 1.35, 0.35]} />
      <meshBasicMaterial color={accent} toneMapped={false} />
    </instancedMesh>
  )
})

export default RatPower
