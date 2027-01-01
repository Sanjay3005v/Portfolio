import { Suspense, useEffect, useRef, type MutableRefObject } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { useReducedMotion } from "framer-motion"
import * as THREE from "three"
import { PORTFOLIO_NODES } from "../data/zodiac"
import { useVaultStore } from "../store/useVaultStore"
import { attachWebGLContextLossHandler } from "../../../utils/webgl"
import { useInkTheme } from "../../../ink/theme"
import { TempleEnvironment } from "./TempleEnvironment"
import { TalismanStone } from "./TalismanStone"

function CameraRig({
  tiltRef,
  seismicShakeRef,
}: {
  tiltRef: MutableRefObject<number>
  seismicShakeRef: MutableRefObject<number>
}) {
  const { size } = useThree()
  const reduced = useReducedMotion()
  const activeId = useVaultStore((s) => s.activeId)

  const aspect = size.width / Math.max(size.height, 1)
  const isNarrow = aspect < 0.75
  const baseZ = isNarrow ? 14.0 : aspect < 1.05 ? 12.2 : 10.7

  useFrame(({ camera, pointer, clock }, dt) => {
    const pointerX = reduced || activeId ? 0 : pointer.x * 0.35
    const pointerY = reduced || activeId ? 0 : pointer.y * 0.2
    const targetY = THREE.MathUtils.clamp(1.45 + tiltRef.current + pointerY, 0.45, 2.7)

    let shakeX = 0
    let shakeY = 0
    if (seismicShakeRef.current > 0.01 && !reduced) {
      const t = clock.getElapsedTime() * 48
      shakeX = Math.sin(t) * seismicShakeRef.current * 0.09
      shakeY = Math.cos(t * 1.3) * seismicShakeRef.current * 0.09
      seismicShakeRef.current *= Math.exp(-7.5 * dt)
    } else {
      seismicShakeRef.current = 0
    }

    const lerpRate = 1 - Math.exp(-6 * dt)
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, pointerX, lerpRate) + shakeX
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, lerpRate) + shakeY
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, baseZ, lerpRate)
    camera.lookAt(0, isNarrow ? 0.12 : -0.22, 0)
  })

  return null
}

function CircularOrbitRing({
  isMobile,
  orbitAngleRef,
  velocityRef,
  isDraggingRef,
  dragMovedRef,
  snapTargetRef,
  seismicShakeRef,
}: {
  isMobile: boolean
  orbitAngleRef: MutableRefObject<number>
  velocityRef: MutableRefObject<number>
  isDraggingRef: MutableRefObject<boolean>
  dragMovedRef: MutableRefObject<boolean>
  snapTargetRef: MutableRefObject<number | null>
  seismicShakeRef: MutableRefObject<number>
}) {
  const reduced = useReducedMotion()
  const lastSnapSeq = useRef(0)
  const lastFrontIdx = useRef(0)

  const activeId = useVaultStore((s) => s.activeId)
  const hoveredId = useVaultStore((s) => s.hoveredId)
  const focusedIndex = useVaultStore((s) => s.focusedIndex)
  const snapSeq = useVaultStore((s) => s.snapSeq)
  const setFocusedIndex = useVaultStore((s) => s.setFocusedIndex)

  // Only snap the ring angle when user clicks arrow/button controls (`snapSeq` increments)
  useEffect(() => {
    if (snapSeq !== lastSnapSeq.current) {
      lastSnapSeq.current = snapSeq
      const desired = -(focusedIndex / 12) * Math.PI * 2
      const cur = orbitAngleRef.current
      const diff = Math.atan2(Math.sin(desired - cur), Math.cos(desired - cur))
      snapTargetRef.current = cur + diff
      velocityRef.current = 0
    }
  }, [snapSeq, focusedIndex, orbitAngleRef, snapTargetRef, velocityRef])

  useFrame((_, dt) => {
    if (activeId) return

    if (!isDraggingRef.current) {
      if (snapTargetRef.current !== null) {
        const next = THREE.MathUtils.lerp(
          orbitAngleRef.current,
          snapTargetRef.current,
          1 - Math.exp(-7 * dt),
        )
        orbitAngleRef.current = next
        if (Math.abs(snapTargetRef.current - next) < 0.004) {
          orbitAngleRef.current = snapTargetRef.current
          snapTargetRef.current = null
        }
      } else if (Math.abs(velocityRef.current) > 0.015) {
        orbitAngleRef.current += velocityRef.current * dt
        velocityRef.current *= Math.exp(-3.6 * dt)
      } else if (!reduced && !isMobile) {
        const speed = hoveredId ? 0.025 : 0.16
        orbitAngleRef.current += dt * speed
      } else if (!reduced && isMobile) {
        orbitAngleRef.current += dt * 0.06
      }
    }

    const raw = (-orbitAngleRef.current / (Math.PI * 2)) * 12
    const frontIdx = ((Math.round(raw) % 12) + 12) % 12
    if (frontIdx !== lastFrontIdx.current) {
      lastFrontIdx.current = frontIdx
      setFocusedIndex(frontIdx)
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
          dragMovedRef={dragMovedRef}
          seismicShakeRef={seismicShakeRef}
        />
      ))}
    </group>
  )
}

export function ZodiacScene({ isMobile }: { isMobile: boolean }) {
  const isLight = useInkTheme() === "light"
  const orbitAngleRef = useRef(-0.42)
  const velocityRef = useRef(0)
  const tiltRef = useRef(0)
  const isDraggingRef = useRef(false)
  const dragMovedRef = useRef(false)
  const snapTargetRef = useRef<number | null>(0)
  const seismicShakeRef = useRef(0)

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
      if (useVaultStore.getState().activeId) return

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
        const dAngle = (dx / span) * Math.PI * 1.65
        orbitAngleRef.current += dAngle
        velocityRef.current = THREE.MathUtils.clamp(dAngle / dt, -5.5, 5.5)
        tiltRef.current = THREE.MathUtils.clamp(tiltRef.current + dy * 0.004, -0.55, 0.75)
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
      }, 40)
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
        if (useVaultStore.getState().activeId) return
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
        if (useVaultStore.getState().activeId) return
        snapTargetRef.current = null
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
        orbitAngleRef.current -= delta * 0.0022
        velocityRef.current = THREE.MathUtils.clamp(-delta * 0.012, -3.5, 3.5)
      }}
    >
      <Canvas
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        camera={{ position: [0, 1.45, isMobile ? 14.0 : 10.7], fov: 44 }}
        gl={{ antialias: true, preserveDrawingBuffer: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          attachWebGLContextLossHandler(gl, () => useVaultStore.getState().setClassicView(true))
        }}
        className="h-full w-full"
      >
        <fog attach="fog" args={[isLight ? "#ece5d5" : "#0b101d", 16, 36]} />

        {/* Crisp Studio Lighting adapted for midnight vault and sunlit parchment temple */}
        <ambientLight intensity={isLight ? 1.25 : 1.05} color={isLight ? "#fffaf0" : "#dce4f7"} />
        <directionalLight position={[5, 8, 9]} intensity={isLight ? 1.45 : 1.4} color="#fff9ef" />
        <directionalLight position={[-6, 4, 5]} intensity={isLight ? 0.65 : 0.75} color={isLight ? "#f4dfc0" : "#b6cdf7"} />
        <directionalLight position={[0, 3, -7]} intensity={0.55} color={isLight ? "#d6c5a3" : "#8ba6db"} />

        <Suspense fallback={null}>
          <TempleEnvironment />
          <CircularOrbitRing
            isMobile={isMobile}
            orbitAngleRef={orbitAngleRef}
            velocityRef={velocityRef}
            isDraggingRef={isDraggingRef}
            dragMovedRef={dragMovedRef}
            snapTargetRef={snapTargetRef}
            seismicShakeRef={seismicShakeRef}
          />
        </Suspense>

        <CameraRig tiltRef={tiltRef} seismicShakeRef={seismicShakeRef} />
      </Canvas>
    </div>
  )
}
