import { forwardRef, useImperativeHandle, useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import gsap from "gsap"
import type { PowerHandle, PowerProps } from "./types"
import { playSfx } from "../utils/sound"

const STREAKS = 36

/**
 * Horse — Gale Mane Stone Power:
 * Wind streaks & speed lines swirl while the stone gallops in a swift figure-8 loop leaving a comet tail.
 */
const HorsePower = forwardRef<PowerHandle, PowerProps>(function HorsePower(
  { accent, stoneGroupRef },
  ref,
) {
  const streakMesh = useRef<THREE.InstancedMesh>(null)
  const loopState = useRef({ active: false, t: 0 })
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const streakSeeds = useMemo(
    () =>
      Array.from({ length: STREAKS }, (_, i) => ({
        angle: (i / STREAKS) * Math.PI * 2,
        r: 0.75 + (i % 4) * 0.25,
        y: ((i % 7) - 3) * 0.22,
        len: 0.45 + (i % 5) * 0.16,
      })),
    [],
  )

  useFrame(() => {
    const mesh = streakMesh.current
    if (!mesh) return
    const { active, t } = loopState.current
    if (!active) {
      mesh.visible = false
      return
    }
    mesh.visible = true
    const fade = Math.sin(t * Math.PI)
    for (let i = 0; i < STREAKS; i++) {
      const s = streakSeeds[i]
      const a = s.angle + t * Math.PI * 3.5
      dummy.position.set(Math.cos(a) * s.r, s.y + Math.sin(a * 2) * 0.25, Math.sin(a) * s.r * 0.55)
      dummy.rotation.set(0, -a, Math.PI / 2)
      dummy.scale.set(0.028 * fade, s.len * fade, 0.028 * fade)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  })

  useImperativeHandle(ref, () => ({
    play: () =>
      new Promise<void>((resolve) => {
        const stone = stoneGroupRef?.current
        const origPos = stone ? stone.position.clone() : new THREE.Vector3()
        loopState.current = { active: true, t: 0 }
        playSfx("whoosh", 0.65)

        gsap.to(loopState.current, {
          t: 1,
          duration: 1.05,
          ease: "power2.inOut",
          onUpdate: () => {
            if (!stone) return
            const u = loopState.current.t * Math.PI * 2
            stone.position.set(
              origPos.x + Math.sin(u) * 1.15,
              origPos.y + Math.sin(u * 2) * 0.38,
              origPos.z + (Math.cos(u) - 1) * 0.55,
            )
            stone.rotation.z = -Math.cos(u) * 0.32
          },
          onComplete: () => {
            if (stone) {
              stone.position.copy(origPos)
              stone.rotation.z = 0
            }
            loopState.current.active = false
            resolve()
          },
        })
      }),
  }))

  return (
    <instancedMesh ref={streakMesh} args={[undefined, undefined, STREAKS]} visible={false}>
      <cylinderGeometry args={[0.45, 0.1, 1, 6]} />
      <meshBasicMaterial color={accent} toneMapped={false} />
    </instancedMesh>
  )
})

export default HorsePower
