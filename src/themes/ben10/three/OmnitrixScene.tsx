import { Suspense, useEffect, useRef, type MutableRefObject } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { useReducedMotion } from "framer-motion"
import * as THREE from "three"
import { useOmnitrixStore } from "../store/useOmnitrixStore"
import { useInkTheme } from "../../../ink/theme"
import { OmnitrixStage } from "./OmnitrixStage"
import { OmnitrixWatch } from "./OmnitrixWatch"
import { attachWebGLContextLossHandler } from "../../../utils/webgl"

function CameraRig({ tiltRef }: { tiltRef: MutableRefObject<{ x: number; y: number }> }) {
  const { size } = useThree()
  const reduced = useReducedMotion()
  const phase = useOmnitrixStore((s) => s.phase)

  const aspect = size.width / Math.max(size.height, 1)
  const isNarrow = aspect < 0.75
  const isSelecting = phase === "selecting"
  const baseZ = isNarrow
    ? isSelecting
      ? 9.2
      : 8.3
    : aspect < 1.05
      ? isSelecting
        ? 8.0
        : 7.2
      : isSelecting
        ? 7.45
        : 6.4

  useFrame(({ camera, pointer }, dt) => {
    const pointerX = reduced || phase === "transformed" ? 0 : pointer.x * 0.045
    const pointerY = reduced || phase === "transformed" ? 0 : pointer.y * 0.03
    const targetY = THREE.MathUtils.clamp(
      (isNarrow ? 1.48 : 1.12) + tiltRef.current.x * 0.25 + pointerY,
      0.5,
      2.4,
    )

    const lerpRate = reduced ? 1 : 1 - Math.exp(-3.8 * dt)
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, pointerX, lerpRate)
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, lerpRate)
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, baseZ, lerpRate)
    camera.lookAt(0, isNarrow ? 0.1 : 0.04, 0)
  })

  return null
}

/**
 * Interactive 3D Omnitrix Scene:
 * - Drag horizontally while popped up to twist the bezel through all 12 alien silhouettes
 * - Drag while idle to inspect the 3D wrist device angle
 * - Scroll wheel steps/rotates the selection bezel
 */
export function OmnitrixScene({ isMobile }: { isMobile: boolean }) {
  const isLight = useInkTheme() === "light"
  const dialAngleRef = useRef(0)
  const dialVelocityRef = useRef(0)
  const isDraggingRef = useRef(false)
  const dragMovedRef = useRef(false)
  const snapTargetRef = useRef<number | null>(null)
  const tiltRef = useRef({ x: 0, y: 0 })

  const pointerTracker = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    lastTime: 0,
  })

  useEffect(() => {
    function onWindowMove(e: PointerEvent) {
      const tr = pointerTracker.current
      if (!tr.active || e.pointerId !== tr.pointerId) return
      const state = useOmnitrixStore.getState()
      if (state.phase === "transformed" || state.phase === "transforming") return

      const now = performance.now()
      const dt = Math.max(0.008, (now - tr.lastTime) / 1000)
      const dx = e.clientX - tr.lastX
      const dy = e.clientY - tr.lastY

      if (!dragMovedRef.current) {
        const totalDist = Math.hypot(e.clientX - tr.startX, e.clientY - tr.startY)
        if (totalDist > 7) {
          dragMovedRef.current = true
          isDraggingRef.current = true
          snapTargetRef.current = null
        }
      }

      if (dragMovedRef.current) {
        const span = Math.max(window.innerWidth, 320)
        if (state.phase === "selecting") {
          const dAngle = (dx / span) * Math.PI * 2.2
          dialAngleRef.current += dAngle
          dialVelocityRef.current = THREE.MathUtils.clamp(dAngle / dt, -7, 7)
        } else {
          // Smooth 3D watch inspection tilt in idle only
          tiltRef.current.y = THREE.MathUtils.clamp(
            tiltRef.current.y + (dx / span) * 1.2,
            -0.55,
            0.55,
          )
          tiltRef.current.x = THREE.MathUtils.clamp(
            tiltRef.current.x + dy * 0.002,
            -0.3,
            0.35,
          )
        }
      }

      tr.lastX = e.clientX
      tr.lastY = e.clientY
      tr.lastTime = now
    }

    function onWindowUp(e: PointerEvent) {
      const tr = pointerTracker.current
      if (!tr.active || e.pointerId !== tr.pointerId) return
      tr.active = false
      isDraggingRef.current = false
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
        const state = useOmnitrixStore.getState()
        if (state.phase === "transformed" || state.phase === "transforming") return
        pointerTracker.current = {
          active: true,
          pointerId: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          lastX: e.clientX,
          lastY: e.clientY,
          lastTime: performance.now(),
        }
        dragMovedRef.current = false
      }}
      onWheel={(e) => {
        const state = useOmnitrixStore.getState()
        if (state.phase === "transformed" || state.phase === "transforming") return
        if (state.phase === "idle") {
          state.activateDial()
          return
        }
        snapTargetRef.current = null
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
        dialAngleRef.current -= delta * 0.0026
        dialVelocityRef.current = THREE.MathUtils.clamp(-delta * 0.014, -4.5, 4.5)
      }}
    >
      <Canvas
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        camera={{ position: [0, 1.15, isMobile ? 7.8 : 6.1], fov: 42 }}
        gl={{ antialias: true, preserveDrawingBuffer: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          attachWebGLContextLossHandler(gl, () => useOmnitrixStore.getState().setClassicView(true))
        }}
        className="h-full w-full"
      >
        <fog attach="fog" args={[isLight ? "#e1efe6" : "#06120b", 12, 32]} />

        {/* Crisp Tech Studio Lighting adapted for Galvan Night Matrix & Cleanroom Daylight */}
        <ambientLight intensity={isLight ? 1.3 : 1.1} color={isLight ? "#f4fff7" : "#dcfce7"} />
        <directionalLight position={[4, 7, 7]} intensity={1.6} color="#f8fafc" />
        <directionalLight position={[-5, 3, 4]} intensity={isLight ? 0.75 : 0.9} color="#86efac" />
        <directionalLight position={[0, 4, -6]} intensity={0.75} color="#4ade80" />

        <Suspense fallback={null}>
          <OmnitrixStage />
          <OmnitrixWatch
            isMobile={isMobile}
            dialAngleRef={dialAngleRef}
            dialVelocityRef={dialVelocityRef}
            isDraggingRef={isDraggingRef}
            dragMovedRef={dragMovedRef}
            snapTargetRef={snapTargetRef}
            tiltRef={tiltRef}
          />
        </Suspense>

        <CameraRig tiltRef={tiltRef} />
      </Canvas>
    </div>
  )
}
