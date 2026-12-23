import { forwardRef, useImperativeHandle, useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import gsap from "gsap"
import type { PowerHandle, PowerProps } from "./types"
import { playSfx } from "../utils/sound"

const BLOOMS = 42

/**
 * Goat — Bloomhorn Stone Power:
 * A jade vine spiral coils upward into a canopy that bursts into cherry & emerald blossoms.
 */
const GoatPower = forwardRef<PowerHandle, PowerProps>(function GoatPower({ accent }, ref) {
  const vineRef = useRef<THREE.Mesh>(null)
  const petalsRef = useRef<THREE.InstancedMesh>(null)
  const animState = useRef({ active: false, growth: 0 })
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const vineGeo = useMemo(() => {
    const pts: THREE.Vector3[] = []
    for (let i = 0; i <= 40; i++) {
      const t = i / 40
      const a = t * Math.PI * 3.5
      const r = 0.72 * (1 - t * 0.35)
      pts.push(new THREE.Vector3(Math.cos(a) * r, -0.85 + t * 2.15, Math.sin(a) * r))
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.04, 6, false)
  }, [])

  const seeds = useMemo(
    () =>
      Array.from({ length: BLOOMS }, (_, i) => {
        const theta = (i / BLOOMS) * Math.PI * 2 + (i % 5) * 0.4
        const phi = ((i % 7) / 7) * 1.4 - 0.3
        const rad = 0.55 + (i % 4) * 0.25
        return {
          x: Math.cos(theta) * Math.cos(phi) * rad,
          y: 0.95 + Math.sin(phi) * rad * 0.7,
          z: Math.sin(theta) * Math.cos(phi) * rad,
          scale: 0.08 + (i % 3) * 0.035,
        }
      }),
    [],
  )

  useFrame(({ clock }) => {
    const petals = petalsRef.current
    if (!petals) return
    const { active, growth } = animState.current
    if (!active) {
      petals.visible = false
      return
    }
    petals.visible = true
    const t = clock.getElapsedTime()
    const bloom = growth < 0.35 ? 0 : Math.min(1, (growth - 0.35) / 0.45)
    const fade = growth > 0.8 ? 1 - (growth - 0.8) / 0.2 : 1

    for (let i = 0; i < BLOOMS; i++) {
      const s = seeds[i]
      dummy.position.set(s.x * bloom, s.y * (0.4 + 0.6 * bloom), s.z * bloom)
      dummy.rotation.set(t + i, t * 0.7, i)
      dummy.scale.setScalar(s.scale * bloom * fade)
      dummy.updateMatrix()
      petals.setMatrixAt(i, dummy.matrix)
    }
    petals.instanceMatrix.needsUpdate = true
  })

  useImperativeHandle(ref, () => ({
    play: () =>
      new Promise<void>((resolve) => {
        const vine = vineRef.current
        if (!vine) {
          resolve()
          return
        }
        vine.visible = true
        vine.scale.set(0.2, 0.05, 0.2)
        const vMat = vine.material as THREE.MeshToonMaterial
        vMat.opacity = 1
        animState.current = { active: true, growth: 0 }

        playSfx("chime", 0.5)
        const tl = gsap.timeline({
          onComplete: () => {
            vine.visible = false
            animState.current.active = false
            resolve()
          },
        })

        tl.to(vine.scale, { x: 1, y: 1, z: 1, duration: 0.55, ease: "back.out(1.4)" })
        tl.to(animState.current, { growth: 1, duration: 1.15, ease: "power2.out" }, "<")
        tl.to(vine.scale, { x: 0.1, y: 0.1, z: 0.1, duration: 0.25 }, "-=0.25")
      }),
  }))

  return (
    <group>
      <mesh ref={vineRef} geometry={vineGeo} visible={false}>
        <meshToonMaterial color={accent} emissive={accent} emissiveIntensity={0.45} />
      </mesh>
      <instancedMesh ref={petalsRef} args={[undefined, undefined, BLOOMS]} visible={false}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#fda4af" toneMapped={false} />
      </instancedMesh>
    </group>
  )
})

export default GoatPower
