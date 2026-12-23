import { forwardRef, useImperativeHandle, useRef } from "react"
import * as THREE from "three"
import gsap from "gsap"
import type { PowerHandle, PowerProps } from "./types"
import { playSfx } from "../utils/sound"

/**
 * Dog — Guardian Stone Power:
 * A hexagonal icosahedron energy dome locks into place around the stone and pulses twice.
 */
const DogPower = forwardRef<PowerHandle, PowerProps>(function DogPower({ accent }, ref) {
  const wireRef = useRef<THREE.Mesh>(null)
  const shellRef = useRef<THREE.Mesh>(null)

  useImperativeHandle(ref, () => ({
    play: () =>
      new Promise<void>((resolve) => {
        const wire = wireRef.current
        const shell = shellRef.current
        if (!wire || !shell) {
          resolve()
          return
        }
        wire.visible = true
        shell.visible = true
        wire.scale.setScalar(0.1)
        shell.scale.setScalar(0.1)
        const wMat = wire.material as THREE.MeshBasicMaterial
        const sMat = shell.material as THREE.MeshBasicMaterial
        wMat.opacity = 0.95
        sMat.opacity = 0.28

        playSfx("impact", 0.5)
        const tl = gsap.timeline({
          onComplete: () => {
            wire.visible = false
            shell.visible = false
            resolve()
          },
        })

        tl.to([wire.scale, shell.scale], { x: 1.32, y: 1.32, z: 1.32, duration: 0.36, ease: "back.out(2)" })
        tl.to([wire.scale, shell.scale], {
          x: 1.52,
          y: 1.52,
          z: 1.52,
          duration: 0.18,
          yoyo: true,
          repeat: 1,
          ease: "power2.inOut",
        })
        tl.to(wire.rotation, { y: Math.PI * 0.65, duration: 0.8 }, 0)
        tl.to([wMat, sMat], { opacity: 0, duration: 0.32, ease: "power2.in" })
      }),
  }))

  return (
    <group>
      <mesh ref={wireRef} visible={false}>
        <icosahedronGeometry args={[1.05, 1]} />
        <meshBasicMaterial color={accent} wireframe transparent opacity={0.95} toneMapped={false} />
      </mesh>
      <mesh ref={shellRef} visible={false}>
        <icosahedronGeometry args={[1.03, 1]} />
        <meshBasicMaterial color={accent} transparent opacity={0.25} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
})

export default DogPower
