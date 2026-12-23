import { forwardRef, useImperativeHandle, useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import gsap from "gsap"
import type { PowerHandle, PowerProps } from "./types"
import { playSfx } from "../utils/sound"

const FEATHERS = 24

/**
 * Rooster — Dawncrest Stone Power:
 * Expanding sunrise corona orb + radial burst of golden arrow-plumes.
 */
const RoosterPower = forwardRef<PowerHandle, PowerProps>(function RoosterPower({ accent }, ref) {
  const sunRef = useRef<THREE.Mesh>(null)
  const feathersRef = useRef<THREE.InstancedMesh>(null)
  const stateRef = useRef({ active: false, t: 0 })
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const dirs = useMemo(
    () =>
      Array.from({ length: FEATHERS }, (_, i) => {
        const a = (i / FEATHERS) * Math.PI * 2
        return { a, tilt: ((i % 5) - 2) * 0.22 }
      }),
    [],
  )

  useFrame(() => {
    const mesh = feathersRef.current
    if (!mesh) return
    const { active, t } = stateRef.current
    if (!active) {
      mesh.visible = false
      return
    }
    mesh.visible = true
    const fade = Math.sin(t * Math.PI)
    for (let i = 0; i < FEATHERS; i++) {
      const d = dirs[i]
      const r = 0.4 + t * 2.25
      dummy.position.set(Math.cos(d.a) * r, Math.sin(d.a) * r, d.tilt * t)
      dummy.rotation.set(0, 0, d.a - Math.PI / 2)
      dummy.scale.set(0.06 * fade, 0.36 * fade, 0.04 * fade)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  })

  useImperativeHandle(ref, () => ({
    play: () =>
      new Promise<void>((resolve) => {
        const sun = sunRef.current
        if (!sun) {
          resolve()
          return
        }
        sun.visible = true
        sun.scale.setScalar(0.15)
        const sMat = sun.material as THREE.MeshBasicMaterial
        sMat.opacity = 0.92
        stateRef.current = { active: true, t: 0 }
        playSfx("chime", 0.65)

        const tl = gsap.timeline({
          onComplete: () => {
            sun.visible = false
            stateRef.current.active = false
            resolve()
          },
        })

        tl.to(sun.scale, { x: 2.3, y: 2.3, z: 2.3, duration: 0.52, ease: "back.out(1.6)" })
        tl.to(stateRef.current, { t: 1, duration: 0.95, ease: "power2.out" }, 0)
        tl.to(sMat, { opacity: 0, duration: 0.48, ease: "power2.in" }, 0.48)
      }),
  }))

  return (
    <group>
      <mesh ref={sunRef} position={[0, 0, -0.35]} visible={false}>
        <circleGeometry args={[0.7, 32]} />
        <meshBasicMaterial color={accent} transparent opacity={0.9} toneMapped={false} />
      </mesh>
      <instancedMesh ref={feathersRef} args={[undefined, undefined, FEATHERS]} visible={false}>
        <coneGeometry args={[1, 1, 4]} />
        <meshBasicMaterial color="#fde047" toneMapped={false} />
      </instancedMesh>
    </group>
  )
})

export default RoosterPower
