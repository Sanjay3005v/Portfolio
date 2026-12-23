import { forwardRef, useImperativeHandle, useMemo, useRef } from "react"
import * as THREE from "three"
import gsap from "gsap"
import type { PowerHandle, PowerProps } from "./types"
import { useVaultStore } from "../store/useVaultStore"
import { playSfx } from "../utils/sound"

/**
 * Dragon — Storm Pearl Stone Power:
 * Serpentine ribbon of golden-jade light coils rapidly upward into a dark tempest cloud with lightning bolts.
 */
const DragonPower = forwardRef<PowerHandle, PowerProps>(function DragonPower({ accent }, ref) {
  const rootRef = useRef<THREE.Group>(null)
  const ribbonRef = useRef<THREE.Mesh>(null)
  const boltGroupRef = useRef<THREE.Group>(null)
  const pulseShake = useVaultStore((s) => s.pulseShake)

  const ribbonGeo = useMemo(() => {
    const pts: THREE.Vector3[] = []
    for (let i = 0; i <= 48; i++) {
      const t = i / 48
      const a = t * Math.PI * 6
      const r = 0.65 + (1 - t) * 0.65
      pts.push(new THREE.Vector3(Math.cos(a) * r, -0.7 + t * 2.1, Math.sin(a) * r))
    }
    const curve = new THREE.CatmullRomCurve3(pts)
    return new THREE.TubeGeometry(curve, 64, 0.045, 6, false)
  }, [])

  const boltGeo = useMemo(() => {
    const pts = [
      new THREE.Vector3(0, 1.35, 0),
      new THREE.Vector3(-0.35, 0.72, 0.25),
      new THREE.Vector3(0.24, 0.28, -0.15),
      new THREE.Vector3(-0.22, -0.35, 0.2),
      new THREE.Vector3(0.1, -0.95, 0),
    ]
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.032, 5, false)
  }, [])

  useImperativeHandle(ref, () => ({
    play: () =>
      new Promise<void>((resolve) => {
        const root = rootRef.current
        const ribbon = ribbonRef.current
        const bolts = boltGroupRef.current
        if (!root || !ribbon || !bolts) {
          resolve()
          return
        }
        root.visible = true
        bolts.visible = false
        ribbon.scale.set(0.2, 0.1, 0.2)
        ribbon.rotation.y = 0
        const rMat = ribbon.material as THREE.MeshBasicMaterial
        rMat.opacity = 1

        const tl = gsap.timeline({
          onComplete: () => {
            root.visible = false
            resolve()
          },
        })

        playSfx("whoosh", 0.55)
        tl.to(ribbon.scale, { x: 1.1, y: 1.15, z: 1.1, duration: 0.55, ease: "back.out(1.5)" })
        tl.to(ribbon.rotation, { y: Math.PI * 3, duration: 0.75, ease: "power2.inOut" }, "<")
        tl.call(() => {
          bolts.visible = true
          playSfx("impact", 0.65)
          pulseShake(0.5)
        })
        tl.to(bolts.scale, { x: 1.3, y: 1.3, z: 1.3, duration: 0.16, yoyo: true, repeat: 1 })
        tl.to(rMat, { opacity: 0, duration: 0.35 })
      }),
  }))

  return (
    <group ref={rootRef} visible={false}>
      <mesh ref={ribbonRef} geometry={ribbonGeo}>
        <meshBasicMaterial color={accent} transparent opacity={1} toneMapped={false} />
      </mesh>
      <group ref={boltGroupRef} visible={false}>
        {[0, 1.8, 3.9].map((ry, i) => (
          <mesh key={i} geometry={boltGeo} rotation={[0, ry, 0]}>
            <meshBasicMaterial color="#7dd3fc" toneMapped={false} />
          </mesh>
        ))}
        {/* Dark cel storm cloud crown */}
        <mesh position={[0, 1.45, 0]}>
          <dodecahedronGeometry args={[0.72, 1]} />
          <meshToonMaterial color="#1e294b" />
        </mesh>
      </group>
    </group>
  )
})

export default DragonPower
