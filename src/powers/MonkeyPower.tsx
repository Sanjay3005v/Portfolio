import { forwardRef, useImperativeHandle, useRef } from "react"
import * as THREE from "three"
import gsap from "gsap"
import type { PowerHandle, PowerProps } from "./types"
import { playSfx } from "../utils/sound"

/**
 * Monkey — Trickster Stone Power:
 * Splits into 3 mischievous illuminated clone decoys that juggle in an orbit before snapping back.
 */
const MonkeyPower = forwardRef<PowerHandle, PowerProps>(function MonkeyPower({ accent }, ref) {
  const grpRef = useRef<THREE.Group>(null)

  useImperativeHandle(ref, () => ({
    play: () =>
      new Promise<void>((resolve) => {
        const grp = grpRef.current
        if (!grp) {
          resolve()
          return
        }
        grp.visible = true
        grp.rotation.set(0, 0, 0)
        const clones = grp.children as THREE.Mesh[]
        clones.forEach((c) => {
          c.position.set(0, 0, 0)
          c.scale.setScalar(0.2)
          ;(c.material as THREE.MeshBasicMaterial).opacity = 0.9
        })

        playSfx("chime", 0.55)
        const tl = gsap.timeline({
          onComplete: () => {
            grp.visible = false
            resolve()
          },
        })

        const targets = [
          [1.15, 0.35, 0],
          [-0.65, 0.95, 0.4],
          [-0.55, -0.85, -0.35],
        ]
        clones.forEach((c, i) => {
          const [tx, ty, tz] = targets[i]
          tl.to(c.position, { x: tx, y: ty, z: tz, duration: 0.36, ease: "elastic.out(1, 0.6)" }, 0)
          tl.to(c.scale, { x: 0.68, y: 0.68, z: 0.68, duration: 0.3 }, 0)
        })
        tl.to(grp.rotation, { z: Math.PI * 2, y: Math.PI, duration: 0.55, ease: "power2.inOut" }, 0.25)
        clones.forEach((c) => {
          tl.to(c.position, { x: 0, y: 0, z: 0, duration: 0.24, ease: "back.in(1.7)" }, 0.78)
          tl.to(c.scale, { x: 0.05, y: 0.05, z: 0.05, duration: 0.24 }, 0.78)
        })
      }),
  }))

  return (
    <group ref={grpRef} visible={false}>
      {[0, 1, 2].map((i) => (
        <mesh key={i}>
          <octahedronGeometry args={[0.45, 0]} />
          <meshBasicMaterial
            color={i === 1 ? "#fef08a" : accent}
            wireframe
            transparent
            opacity={0.9}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  )
})

export default MonkeyPower
