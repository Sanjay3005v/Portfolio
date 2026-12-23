import { Suspense, useMemo, useRef } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { OrbitControls } from "@react-three/drei"
import { Bloom, ChromaticAberration, EffectComposer, Vignette } from "@react-three/postprocessing"
import { useReducedMotion } from "framer-motion"
import * as THREE from "three"
import { ZODIAC_SPECS } from "../data/zodiac"
import { useVaultStore } from "../store/useVaultStore"
import { TempleEnvironment } from "./TempleEnvironment"
import { TalismanStone } from "./TalismanStone"

function CameraRig({ isMobile }: { isMobile: boolean }) {
  const reduced = useReducedMotion()
  const activeId = useVaultStore((s) => s.activeId)
  const shake = useVaultStore((s) => s.cameraShake)

  const baseZ = isMobile ? 11.4 : 9.4
  const focusZ = isMobile ? 7.6 : 6.4

  useFrame(({ camera, pointer, clock }, dt) => {
    const targetZ = activeId ? focusZ : baseZ
    const px = reduced ? 0 : pointer.x * 0.55
    const py = reduced ? 1.1 : 1.1 + pointer.y * 0.32

    let sx = 0
    let sy = 0
    if (shake > 0 && !reduced) {
      const t = clock.getElapsedTime() * 52
      sx = Math.sin(t) * shake * 0.35
      sy = Math.cos(t * 1.3) * shake * 0.35
    }

    const lerpRate = Math.min(1, dt * 4.5)
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, px + sx, lerpRate)
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, py + sy, lerpRate)
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, lerpRate)
    camera.lookAt(0, 0.15, 0)
  })

  return null
}

function ZodiacRing({ isMobile }: { isMobile: boolean }) {
  const reduced = useReducedMotion()
  const ringRef = useRef<THREE.Group>(null)
  const phase = useVaultStore((s) => s.phase)
  const activeId = useVaultStore((s) => s.activeId)
  const hoveredId = useVaultStore((s) => s.hoveredId)
  const focusedIndex = useVaultStore((s) => s.focusedIndex)
  const finaleActive = useVaultStore((s) => s.finaleActive)

  // Two staggered floating rings of 6 for rich depth and clear framing
  const positions = useMemo<[number, number, number][]>(() => {
    return ZODIAC_SPECS.map((_, i) => {
      const a = (i / 12) * Math.PI * 2
      const outer = i % 2 === 0
      const rx = outer ? 4.85 : 3.55
      const rz = outer ? 3.25 : 2.35
      const y = outer ? 0.68 : -0.48
      return [Math.sin(a) * rx, y, Math.cos(a) * rz]
    })
  }, [])

  useFrame((_, dt) => {
    const grp = ringRef.current
    if (!grp) return
    if (finaleActive && !reduced) {
      grp.rotation.y += dt * 1.55
      return
    }
    if (activeId) {
      // Hold rotation neutral when inspecting a stone at world origin
      grp.rotation.y = THREE.MathUtils.lerp(grp.rotation.y, 0, Math.min(1, dt * 4))
      return
    }
    if (isMobile) {
      // Rotate carousel cleanly toward the currently selected mobile/keyboard index
      const targetAngle = -(focusedIndex / 12) * Math.PI * 2
      grp.rotation.y = THREE.MathUtils.lerp(grp.rotation.y, targetAngle, Math.min(1, dt * 5))
      return
    }
    if (phase === "idle" && !hoveredId && !reduced) {
      grp.rotation.y += dt * 0.085
    }
  })

  return (
    <group ref={ringRef}>
      {ZODIAC_SPECS.map((spec, idx) => (
        <TalismanStone
          key={spec.id}
          spec={spec}
          index={idx}
          basePosition={positions[idx]}
          onSelect={() => {}}
        />
      ))}
    </group>
  )
}

export function ZodiacScene({ isMobile }: { isMobile: boolean }) {
  const reduced = useReducedMotion()
  const activeId = useVaultStore((s) => s.activeId)
  const phase = useVaultStore((s) => s.phase)
  const shake = useVaultStore((s) => s.cameraShake)

  const caOffset = useMemo(
    () =>
      new THREE.Vector2(
        shake > 0 ? 0.0028 : 0.00055,
        shake > 0 ? 0.0018 : 0.00055,
      ),
    [shake],
  )

  return (
    <Canvas
      dpr={isMobile ? [1, 1.5] : [1, 2]}
      camera={{ position: [0, 1.1, isMobile ? 11.4 : 9.4], fov: 44 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      className="h-full w-full"
    >
      <fog attach="fog" args={["#070b1a", 18, 46]} />

      {/* Ink & Jade Studio-Temple Lighting Rig */}
      <ambientLight intensity={0.85} color="#c5d2f2" />
      <directionalLight position={[5, 8, 9]} intensity={2.05} color="#fff4e0" />
      <directionalLight position={[-6, 6, 4]} intensity={0.95} color="#9fc4ff" />
      <directionalLight position={[-7, -2, -5]} intensity={1.1} color="#2ec492" />
      <pointLight position={[0, -1.8, 1.5]} intensity={1.4} color="#e2b857" distance={11} />

      <Suspense fallback={null}>
        <TempleEnvironment isMobile={isMobile} />
        <ZodiacRing isMobile={isMobile} />
      </Suspense>

      <CameraRig isMobile={isMobile} />

      <OrbitControls
        enabled={phase === "idle" && !activeId}
        enablePan={false}
        enableDamping
        dampingFactor={0.07}
        minDistance={5.5}
        maxDistance={14.5}
        minPolarAngle={Math.PI * 0.28}
        maxPolarAngle={Math.PI * 0.62}
        minAzimuthAngle={-Math.PI * 0.36}
        maxAzimuthAngle={Math.PI * 0.36}
      />

      {!reduced && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur luminanceThreshold={0.92} intensity={0.72} />
          <ChromaticAberration
            offset={caOffset}
            radialModulation={false}
            modulationOffset={0.15}
          />
          <Vignette darkness={0.44} offset={0.22} />
        </EffectComposer>
      )}
    </Canvas>
  )
}
