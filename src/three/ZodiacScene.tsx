import { Suspense, useRef } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { OrbitControls } from "@react-three/drei"
import { useReducedMotion } from "framer-motion"
import * as THREE from "three"
import { PORTFOLIO_NODES } from "../data/zodiac"
import { useVaultStore } from "../store/useVaultStore"
import { TempleEnvironment } from "./TempleEnvironment"
import { TalismanStone } from "./TalismanStone"

function CameraRig({ isMobile }: { isMobile: boolean }) {
  const reduced = useReducedMotion()
  const activeId = useVaultStore((s) => s.activeId)

  const baseZ = isMobile ? 11.4 : 9.8

  useFrame(({ camera, pointer }, dt) => {
    const px = reduced || activeId ? 0 : pointer.x * 0.42
    const py = reduced || activeId ? 1.35 : 1.35 + pointer.y * 0.24

    const lerpRate = Math.min(1, dt * 4.5)
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, px, lerpRate)
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, py, lerpRate)
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, baseZ, lerpRate)
    camera.lookAt(0, 0.1, 0)
  })

  return null
}

function CircularOrbitRing({ isMobile }: { isMobile: boolean }) {
  const reduced = useReducedMotion()
  const orbitAngleRef = useRef(0)

  const activeId = useVaultStore((s) => s.activeId)
  const hoveredId = useVaultStore((s) => s.hoveredId)
  const focusedIndex = useVaultStore((s) => s.focusedIndex)

  useFrame((_, dt) => {
    if (activeId) return
    if (isMobile) {
      const targetAngle = -(focusedIndex / 12) * Math.PI * 2
      orbitAngleRef.current = THREE.MathUtils.lerp(
        orbitAngleRef.current,
        targetAngle,
        Math.min(1, dt * 5.5),
      )
      return
    }
    if (!reduced) {
      // Slow gentle circular orbital revolution (pauses slightly on hover for easy clicking)
      const speed = hoveredId ? 0.03 : 0.18
      orbitAngleRef.current += dt * speed
    }
  })

  return (
    <group>
      {PORTFOLIO_NODES.map((spec, idx) => (
        <TalismanStone
          key={spec.id}
          spec={spec}
          index={idx}
          isMobile={isMobile}
          orbitAngleRef={orbitAngleRef}
        />
      ))}
    </group>
  )
}

export function ZodiacScene({ isMobile }: { isMobile: boolean }) {
  const activeId = useVaultStore((s) => s.activeId)

  return (
    <Canvas
      dpr={isMobile ? [1, 1.5] : [1, 2]}
      camera={{ position: [0, 1.35, isMobile ? 11.4 : 9.8], fov: 44 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      className="h-full w-full"
    >
      <fog attach="fog" args={["#070b1a", 18, 46]} />

      {/* Clean Studio Lighting so cel-shaded stones read crisply without glare */}
      <ambientLight intensity={1.0} color="#d6dff5" />
      <directionalLight position={[5, 8, 9]} intensity={1.45} color="#fff7ea" />
      <directionalLight position={[-6, 5, 4]} intensity={0.7} color="#b4ccf8" />
      <directionalLight position={[0, -3, -6]} intensity={0.5} color="#6387c2" />

      <Suspense fallback={null}>
        <TempleEnvironment isMobile={isMobile} />
        <CircularOrbitRing isMobile={isMobile} />
      </Suspense>

      <CameraRig isMobile={isMobile} />

      <OrbitControls
        enabled={!activeId}
        enablePan={false}
        enableDamping
        dampingFactor={0.07}
        minDistance={6.5}
        maxDistance={14.5}
        minPolarAngle={Math.PI * 0.28}
        maxPolarAngle={Math.PI * 0.58}
        minAzimuthAngle={-Math.PI * 0.34}
        maxAzimuthAngle={Math.PI * 0.34}
      />
    </Canvas>
  )
}
