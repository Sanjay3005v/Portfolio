import { Suspense, useEffect, useRef } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { Environment, Lightformer } from "@react-three/drei"
import { useReducedMotion } from "framer-motion"
import * as THREE from "three"
import { useGauntletStore } from "../store/useGauntletStore"
import { useInkTheme } from "../../../ink/theme"
import { GauntletStage } from "./GauntletStage"
import { InfinityGauntlet } from "./InfinityGauntlet"
import { attachWebGLContextLossHandler } from "../../../utils/webgl"

function StudioEnvironmentRig() {
  return (
    <Environment resolution={256} frames={1} environmentIntensity={1.25}>
      <Lightformer
        form="rect"
        intensity={2.8}
        color="#fff1cc"
        position={[5, 6, 6]}
        scale={[6, 6, 1]}
        target={[0, 0, 0]}
      />
      <Lightformer
        form="rect"
        intensity={2.1}
        color="#d8b4fe"
        position={[-6, 4, 5]}
        scale={[5, 8, 1]}
        target={[0, 0, 0]}
      />
      <Lightformer
        form="ring"
        intensity={2.4}
        color="#fffae6"
        position={[0, 9, 1]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[10, 10, 1]}
      />
      <Lightformer
        form="rect"
        intensity={1.5}
        color="#f59e0b"
        position={[0, -5, 4]}
        scale={[8, 3, 1]}
        target={[0, 0, 0]}
      />
      <Lightformer
        form="rect"
        intensity={2.2}
        color="#fde047"
        position={[6, 0, -5]}
        scale={[6, 8, 1]}
        target={[0, 0, 0]}
      />
    </Environment>
  )
}

function CameraRig() {
  const { size } = useThree()
  const reduced = useReducedMotion()
  const activeStoneId = useGauntletStore((s) => s.activeStoneId)
  const snapPhase = useGauntletStore((s) => s.snapPhase)

  const aspect = size.width / Math.max(size.height, 1)
  const isNarrow = aspect < 0.75
  const baseZ = isNarrow ? 8.4 : aspect < 1.05 ? 7.2 : 6.4

  useFrame(({ camera, pointer }, dt) => {
    const px = reduced || activeStoneId ? 0 : pointer.x * 0.24
    const py = reduced || activeStoneId ? 0 : pointer.y * 0.14
    const rate = 1 - Math.exp(-6 * dt)

    const zoomOffset = snapPhase === "cock" ? -0.42 : snapPhase === "impact" ? 0.32 : 0
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, px, rate)
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, 0.32 + py, rate)
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, baseZ + zoomOffset, rate)
    camera.lookAt(0, isNarrow ? 0.12 : 0.02, 0)
  })

  return null
}

/**
 * Interactive 3D Infinity Gauntlet Scene:
 * - Procedural Studio HDR reflections for realistic Uru-gold metalwork
 * - Click any of the 6 glowing Infinity Stones to open its portfolio chapter
 * - Drag anywhere to orbit & inspect the Gauntlet 360°
 */
export function GauntletScene({ isMobile }: { isMobile: boolean }) {
  const isLight = useInkTheme() === "light"
  const orbitRef = useRef({ yaw: 0, pitch: 0 })
  const dragMovedRef = useRef(false)

  const pointerTracker = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
  })

  useEffect(() => {
    function onWindowMove(e: PointerEvent) {
      const tr = pointerTracker.current
      if (!tr.active || e.pointerId !== tr.pointerId) return
      if (useGauntletStore.getState().activeStoneId) return

      const dx = e.clientX - tr.lastX
      const dy = e.clientY - tr.lastY

      if (!dragMovedRef.current) {
        if (Math.hypot(e.clientX - tr.startX, e.clientY - tr.startY) > 7) {
          dragMovedRef.current = true
        }
      }

      if (dragMovedRef.current) {
        const span = Math.max(window.innerWidth, 320)
        orbitRef.current.yaw = THREE.MathUtils.clamp(
          orbitRef.current.yaw + (dx / span) * Math.PI * 1.8,
          -1.8,
          1.8,
        )
        orbitRef.current.pitch = THREE.MathUtils.clamp(
          orbitRef.current.pitch + dy * 0.0032,
          -0.65,
          0.65,
        )
      }

      tr.lastX = e.clientX
      tr.lastY = e.clientY
    }

    function onWindowUp(e: PointerEvent) {
      const tr = pointerTracker.current
      if (!tr.active || e.pointerId !== tr.pointerId) return
      tr.active = false
      setTimeout(() => {
        dragMovedRef.current = false
      }, 45)
    }

    window.addEventListener("pointermove", onWindowMove, { passive: true })
    window.addEventListener("pointerup", onWindowUp, { passive: true })
    window.addEventListener("pointercancel", onWindowUp, { passive: true })
    return () => {
      window.removeEventListener("pointermove", onWindowMove)
      window.removeEventListener("pointerup", onWindowUp)
      window.removeEventListener("pointercancel", onWindowUp)
    }
  }, [])

  return (
    <div
      className="h-full w-full touch-none select-none cursor-grab active:cursor-grabbing"
      onPointerDown={(e) => {
        if (useGauntletStore.getState().activeStoneId) return
        pointerTracker.current = {
          active: true,
          pointerId: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          lastX: e.clientX,
          lastY: e.clientY,
        }
        dragMovedRef.current = false
      }}
    >
      <Canvas
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        camera={{ position: [0, 0.32, isMobile ? 8.4 : 6.4], fov: 42 }}
        gl={{
          antialias: true,
          preserveDrawingBuffer: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
          powerPreference: "high-performance",
        }}
        onCreated={({ gl }) => {
          attachWebGLContextLossHandler(gl, () => useGauntletStore.getState().setClassicView(true))
        }}
        className="h-full w-full"
      >
        <fog attach="fog" args={[isLight ? "#efe7d6" : "#0b0615", 14, 36]} />

        <StudioEnvironmentRig />
        <hemisphereLight args={[isLight ? "#fffbeb" : "#f3e8ff", isLight ? "#c29b61" : "#2e1a05", isLight ? 0.85 : 0.55]} />
        <directionalLight position={[5, 8, 8]} intensity={1.85} color="#fff5d6" />
        <directionalLight position={[-6, 4, 5]} intensity={isLight ? 0.75 : 1.0} color={isLight ? "#fbbf24" : "#c084fc"} />
        <directionalLight position={[0, -4, 6]} intensity={0.7} color="#d97706" />
        <directionalLight position={[0, 5, -7]} intensity={0.9} color="#818cf8" />

        <Suspense fallback={null}>
          <GauntletStage />
          <InfinityGauntlet
            isMobile={isMobile}
            orbitRef={orbitRef}
            dragMovedRef={dragMovedRef}
          />
        </Suspense>

        <CameraRig />
      </Canvas>
    </div>
  )
}
