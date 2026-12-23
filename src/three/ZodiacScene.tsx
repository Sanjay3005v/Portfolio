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

  const baseZ = isMobile ? 12.2 : 10.7

  useFrame(({ camera, pointer }, dt) => {
    const px = reduced || activeId ? 0 : pointer.x * 0.42
    const py = reduced || activeId ? 1.45 : 1.45 + pointer.y * 0.24

    const lerpRate = Math.min(1, dt * 4.5)
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, px, lerpRate)
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, py, lerpRate)
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, baseZ, lerpRate)
    camera.lookAt(0, 0.05, 0)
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
      camera={{ position: [0, 1.45, isMobile ? 12.2 : 10.7], fov: 44 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      className="h-full w-full"
    >
      <fog attach="fog" args={["#0b101d", 15, 34]} />

      {/* Crisp Studio Lighting on simple dark slate backdrop */}
      <ambientLight intensity={1.05} color="#dce4f7" />
      <directionalLight position={[5, 8, 9]} intensity={1.4} color="#fff9ef" />
      <directionalLight position={[-6, 4, 5]} intensity={0.75} color="#b6cdf7" />
      <directionalLight position={[0, 3, -7]} intensity={0.55} color="#8ba6db" />

      <Suspense fallback={null}>
        <TempleEnvironment />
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
