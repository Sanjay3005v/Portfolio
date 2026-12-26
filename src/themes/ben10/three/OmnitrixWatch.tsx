import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import { Float, Outlines } from "@react-three/drei"
import { useReducedMotion } from "framer-motion"
import * as THREE from "three"
import { OMNITRIX_ALIENS, getAlienDisplayMeta } from "../data/omnitrix"
import { useOmnitrixStore } from "../store/useOmnitrixStore"
import {
  getAfHologramTexture,
  getAfIdleFaceTextures,
  getAfSelectingFaceTextures,
  getCoreCircuitTextures,
  getIdleFaceTextures,
  getSelectingFaceTextures,
  getTransformedFaceTextures,
} from "./omnitrixTextures"
import { AlienForceWatchModel } from "./AlienForceWatchModel"

interface OmnitrixWatchProps {
  isMobile: boolean
  dialAngleRef: MutableRefObject<number>
  dialVelocityRef: MutableRefObject<number>
  isDraggingRef: MutableRefObject<boolean>
  dragMovedRef: MutableRefObject<boolean>
  snapTargetRef: MutableRefObject<number | null>
  tiltRef: MutableRefObject<{ x: number; y: number }>
}

const NOTCH_COUNT = 12
const PIP_ANGLES = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2]

/** Curved white/silver cuff brackets on the Classic OS Omnitrix. */
function createCuffPipeGeometry(xSign: number, zSign: number): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(xSign * 1.15, -0.05, zSign * 0.72),
    new THREE.Vector3(xSign * 1.38, -0.35, zSign * 1.18),
    new THREE.Vector3(xSign * 1.24, -1.12, zSign * 1.34),
    new THREE.Vector3(xSign * 0.88, -1.88, zSign * 0.96),
  ])
  return new THREE.TubeGeometry(curve, 24, 0.135, 14, false)
}

/** Dual curved glowing green forearm pipes inside the Ultimatrix recessed side bays. */
function createUltimatrixTubeGeometry(xSign: number, offsetIdx: number): THREE.TubeGeometry {
  const zBack = offsetIdx === 0 ? -1.48 : -1.18
  const yMid = offsetIdx === 0 ? -0.32 : -0.62
  const zDrop = offsetIdx === 0 ? -0.42 : -0.56
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(xSign * 1.28, -0.02, zDrop),
    new THREE.Vector3(xSign * 1.38, yMid * 0.75, -0.75),
    new THREE.Vector3(xSign * 1.36, yMid, zBack),
  ])
  return new THREE.TubeGeometry(curve, 20, 0.068, 12, false)
}

/**
 * Renders 3 era-authentic Ben 10 watches:
 * - "classic": Original Series matte-black gauntlet with 4 white brackets & dial-face silhouette (NO hologram)
 * - "af": Alien Force Recalibrated green/black watch with dual side buttons & upright 3D green hologram beam
 * - "ultimatrix": Ultimate Alien green forearm gauntlet with twin energy tubes & upright 3D green hologram beam
 */
export function OmnitrixWatch({
  isMobile,
  dialAngleRef,
  dialVelocityRef,
  isDraggingRef,
  dragMovedRef,
  snapTargetRef,
  tiltRef,
}: OmnitrixWatchProps) {
  const { size } = useThree()
  const reduced = useReducedMotion()

  const rootRef = useRef<THREE.Group>(null)
  const dialHeadRef = useRef<THREE.Group>(null)
  const bezelRef = useRef<THREE.Group>(null)
  const buttonDomeRef = useRef<THREE.Mesh>(null)
  const shockwaveRef = useRef<THREE.Mesh>(null)
  const shockwaveMatRef = useRef<THREE.MeshBasicMaterial>(null)
  const circuitMatRef = useRef<THREE.MeshStandardMaterial>(null)
  const faceMatRef = useRef<THREE.MeshStandardMaterial>(null)
  const holoGroupRef = useRef<THREE.Group>(null)

  const lastSnapSeq = useRef(0)
  const lastDialIdx = useRef(0)
  const shockProgress = useRef(0)
  const [hoveredPart, setHoveredPart] = useState<"none" | "button" | "core">("none")

  const watchVersion = useOmnitrixStore((s) => s.watchVersion)
  const phase = useOmnitrixStore((s) => s.phase)
  const selectedIndex = useOmnitrixStore((s) => s.selectedIndex)
  const dialSnapSeq = useOmnitrixStore((s) => s.dialSnapSeq)
  const recharging = useOmnitrixStore((s) => s.recharging)
  const activateDial = useOmnitrixStore((s) => s.activateDial)
  const triggerTransform = useOmnitrixStore((s) => s.triggerTransform)
  const detransform = useOmnitrixStore((s) => s.detransform)
  const setSelectedIndexFromDrag = useOmnitrixStore((s) => s.setSelectedIndexFromDrag)

  const currentAlien = OMNITRIX_ALIENS[selectedIndex] ?? OMNITRIX_ALIENS[0]
  const currentMeta = getAlienDisplayMeta(currentAlien, watchVersion)
  const hasHologramMode = watchVersion === "af" || watchVersion === "ultimatrix"

  const circuitTextures = useMemo(() => getCoreCircuitTextures(), [])
  const faceTextures = useMemo(() => {
    if (watchVersion === "classic") {
      if (phase === "idle") return getIdleFaceTextures()
      if (phase === "selecting") return getSelectingFaceTextures(currentAlien)
      return getTransformedFaceTextures(currentAlien)
    }
    if (phase === "selecting") return getAfSelectingFaceTextures()
    if (phase === "transformed") return getTransformedFaceTextures(currentAlien)
    return getAfIdleFaceTextures()
  }, [watchVersion, phase, currentAlien])

  const holoTexture = useMemo(() => getAfHologramTexture(currentMeta.holoUrl), [currentMeta.holoUrl])

  const cuffPipes = useMemo(
    () => [
      createCuffPipeGeometry(-1, 1),
      createCuffPipeGeometry(1, 1),
      createCuffPipeGeometry(-1, -1),
      createCuffPipeGeometry(1, -1),
    ],
    [],
  )

  const ultimatrixTubes = useMemo(
    () => [
      createUltimatrixTubeGeometry(-1, 0),
      createUltimatrixTubeGeometry(-1, 1),
      createUltimatrixTubeGeometry(1, 0),
      createUltimatrixTubeGeometry(1, 1),
    ],
    [],
  )

  useEffect(() => {
    if (dialSnapSeq !== lastSnapSeq.current) {
      lastSnapSeq.current = dialSnapSeq
      const desired = -(selectedIndex / 12) * Math.PI * 2
      const cur = dialAngleRef.current
      const diff = Math.atan2(Math.sin(desired - cur), Math.cos(desired - cur))
      snapTargetRef.current = cur + diff
      dialVelocityRef.current = 0
    }
  }, [dialSnapSeq, selectedIndex, dialAngleRef, snapTargetRef, dialVelocityRef])

  useEffect(() => {
    if (phase === "transforming") {
      shockProgress.current = 0.001
    } else {
      shockProgress.current = 0
    }
  }, [phase])

  useFrame(({ pointer, clock }, dt) => {
    const root = rootRef.current
    const dialHead = dialHeadRef.current
    const bezel = bezelRef.current
    const btn = buttonDomeRef.current
    if (!root || !dialHead || !bezel) return

    const smooth = reduced ? 1 : 1 - Math.exp(-7 * dt)
    const rotSmooth = reduced ? 1 : 1 - Math.exp(-4.5 * dt)
    const fastSmooth = reduced ? 1 : 1 - Math.exp(-18 * dt)
    const aspect = size.width / Math.max(size.height, 1)
    const isPortrait = aspect < 0.85
    const useBottomSheetLayout = size.width < 1024
    const isCompactDesktop = aspect < 1.35

    // 1. Watch stage position & scale
    if (phase === "transformed") {
      const tx = useBottomSheetLayout ? 0 : isCompactDesktop ? -1.55 : -2.15
      const ty = useBottomSheetLayout ? (isPortrait ? 1.75 : 1.35) : 0.14
      const tz = useBottomSheetLayout ? (isPortrait ? 0.5 : 0.45) : 0.65
      root.position.x = THREE.MathUtils.lerp(root.position.x, tx, smooth)
      root.position.y = THREE.MathUtils.lerp(root.position.y, ty, smooth)
      root.position.z = THREE.MathUtils.lerp(root.position.z, tz, smooth)

      const sTarget = useBottomSheetLayout ? (isPortrait ? 0.72 : 0.68) : isCompactDesktop ? 0.84 : 0.96
      root.scale.setScalar(THREE.MathUtils.lerp(root.scale.x, sTarget, smooth))
    } else {
      const ty =
        hasHologramMode && phase === "selecting"
          ? isPortrait
            ? -0.3
            : -0.54
          : phase === "selecting"
            ? isPortrait
              ? 0.14
              : isMobile
                ? 0.04
                : -0.05
            : isPortrait
              ? 0.35
              : isMobile
                ? 0.16
                : 0.08
      root.position.x = THREE.MathUtils.lerp(root.position.x, 0, smooth)
      root.position.y = THREE.MathUtils.lerp(root.position.y, ty, smooth)
      root.position.z = THREE.MathUtils.lerp(root.position.z, 0, smooth)

      const baseScale = isPortrait ? 0.76 : useBottomSheetLayout ? 0.86 : 1.0
      const sTarget = phase === "transforming" ? baseScale * 1.05 : baseScale
      root.scale.setScalar(THREE.MathUtils.lerp(root.scale.x, sTarget, smooth))
    }

    // Smoothly level out manual idle inspection tilt when dial pops up or transforms
    if (phase !== "idle") {
      tiltRef.current.x = THREE.MathUtils.lerp(tiltRef.current.x, 0, rotSmooth)
      tiltRef.current.y = THREE.MathUtils.lerp(tiltRef.current.y, 0, rotSmooth)
    }

    // 2. Heroic presentation tilt toward camera (subtle, steady parallax without wobble)
    const px = reduced || phase === "transformed" ? 0 : pointer.x * 0.045
    const py = reduced || phase === "transformed" ? 0 : pointer.y * 0.03
    const basePitch =
      phase === "transformed"
        ? 0.76
        : hasHologramMode && phase === "selecting"
          ? 0.44
          : watchVersion === "ultimatrix"
            ? 0.56
            : 0.64
    const baseYaw =
      phase === "transformed"
        ? useBottomSheetLayout
          ? 0
          : 0.24
        : watchVersion === "ultimatrix"
          ? -0.32
          : -0.18
    root.rotation.x = THREE.MathUtils.lerp(
      root.rotation.x,
      basePitch + tiltRef.current.x - py,
      rotSmooth,
    )
    root.rotation.y = THREE.MathUtils.lerp(
      root.rotation.y,
      baseYaw + tiltRef.current.y + px,
      rotSmooth,
    )

    // 3. Rotating bezel physics (drag + inertia + magnetic 30deg detent)
    if (phase === "selecting" && !isDraggingRef.current) {
      if (snapTargetRef.current !== null) {
        const next = THREE.MathUtils.lerp(
          dialAngleRef.current,
          snapTargetRef.current,
          1 - Math.exp(-12 * dt),
        )
        dialAngleRef.current = next
        if (Math.abs(snapTargetRef.current - next) < 0.003) {
          dialAngleRef.current = snapTargetRef.current
          snapTargetRef.current = null
        }
      } else if (Math.abs(dialVelocityRef.current) > 0.02) {
        dialAngleRef.current += dialVelocityRef.current * dt
        dialVelocityRef.current *= Math.exp(-5.5 * dt)
      } else {
        const stepAngle = (Math.PI * 2) / 12
        const nearest = Math.round(dialAngleRef.current / stepAngle) * stepAngle
        dialAngleRef.current = THREE.MathUtils.lerp(
          dialAngleRef.current,
          nearest,
          1 - Math.exp(-14 * dt),
        )
      }

      const rawIdx = (-dialAngleRef.current / (Math.PI * 2)) * 12
      const normIdx = ((Math.round(rawIdx) % 12) + 12) % 12
      if (normIdx !== lastDialIdx.current) {
        lastDialIdx.current = normIdx
        setSelectedIndexFromDrag(normIdx)
      }
    } else if (phase === "transformed" || phase === "transforming") {
      const desired = -(selectedIndex / 12) * Math.PI * 2
      const diff = Math.atan2(
        Math.sin(desired - dialAngleRef.current),
        Math.cos(desired - dialAngleRef.current),
      )
      dialAngleRef.current += diff * (1 - Math.exp(-12 * dt))
    }

    bezel.rotation.y = dialAngleRef.current

    // 4. Pop-up dial head offset
    const targetDialY =
      phase === "selecting"
        ? watchVersion === "ultimatrix"
          ? 0.34
          : 0.64
        : phase === "transforming"
          ? -0.02
          : 0.0
    dialHead.position.y = THREE.MathUtils.lerp(
      dialHead.position.y,
      targetDialY,
      phase === "transforming" ? fastSmooth : smooth,
    )

    // 5. Classic dome button press feedback
    if (btn) {
      const btnDepress = phase === "selecting" || hoveredPart === "button" ? -0.05 : 0
      btn.position.y = THREE.MathUtils.lerp(btn.position.y, 0.075 + btnDepress, fastSmooth)
    }

    // 6. Emissive glow & Red Recharge pulse
    const pulse = reduced ? 0.92 : 0.9 + Math.sin(clock.getElapsedTime() * 3.5) * 0.12
    if (circuitMatRef.current) {
      const targetCircuit =
        phase === "selecting" ? 2.1 * pulse : phase === "transforming" ? 3.8 : 0.6
      circuitMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        circuitMatRef.current.emissiveIntensity,
        targetCircuit,
        smooth,
      )
    }
    if (faceMatRef.current) {
      const targetFaceGlow =
        phase === "selecting"
          ? 1.55
          : phase === "transforming"
            ? 3.2
            : recharging
              ? 1.85 * (0.65 + 0.35 * Math.sin(clock.getElapsedTime() * 16))
              : hoveredPart === "core"
                ? 1.35
                : 1.15 * pulse
      faceMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        faceMatRef.current.emissiveIntensity,
        targetFaceGlow,
        smooth,
      )
      faceMatRef.current.emissive.set(recharging ? "#ff2e3b" : "#ffffff")
    }

    // 6b. Vertical 3D Hologram Projection ONLY on Alien Force & Ultimatrix!
    if (holoGroupRef.current) {
      const showHolo = hasHologramMode && phase === "selecting"
      holoGroupRef.current.visible = showHolo
      if (showHolo) {
        const t = clock.getElapsedTime()
        const holoBaseY = watchVersion === "af" ? 1.24 : 1.14
        holoGroupRef.current.position.y = reduced ? holoBaseY : holoBaseY + Math.sin(t * 2.0) * 0.018
        // Stand upright facing viewer despite watch pitch
        holoGroupRef.current.rotation.x = -root.rotation.x * 0.62
        holoGroupRef.current.rotation.y = reduced ? 0 : Math.sin(t * 0.9) * 0.06
      }
    }

    // 7. Shockwave ring during slam-down transformation
    if (shockwaveRef.current && shockwaveMatRef.current) {
      if (phase === "transforming") {
        shockProgress.current = Math.min(1, shockProgress.current + dt * 2.2)
        const s = 1 + shockProgress.current * 4.6
        shockwaveRef.current.scale.set(s, s, 1)
        shockwaveMatRef.current.opacity = (1 - shockProgress.current) * 0.95
        shockwaveRef.current.visible = true
      } else {
        shockwaveRef.current.visible = false
      }
    }
  })

  function handleWatchFaceClick(e: { stopPropagation: () => void }) {
    e.stopPropagation()
    if (dragMovedRef.current) return
    if (phase === "idle") {
      activateDial()
    } else if (phase === "selecting") {
      triggerTransform()
    } else if (phase === "transformed") {
      detransform(false)
    }
  }

  function handleButtonClick(e: { stopPropagation: () => void }) {
    e.stopPropagation()
    if (dragMovedRef.current) return
    if (phase === "idle") {
      activateDial()
    } else if (phase === "selecting") {
      detransform(false)
    } else if (phase === "transformed") {
      detransform(true)
    }
  }

  const dialOffsetZ = watchVersion === "ultimatrix" ? 0.56 : 0
  const dialOffsetY = watchVersion === "ultimatrix" ? 0.08 : 0

  return (
    <group ref={rootRef}>
      <Float
        speed={reduced || phase !== "idle" ? 0 : 0.85}
        rotationIntensity={0}
        floatIntensity={reduced || phase !== "idle" ? 0 : 0.04}
        floatingRange={[-0.015, 0.015]}
      >
        {/* === ERA 1: CLASSIC OS OMNITRIX BODY === */}
        {watchVersion === "classic" && (
          <>
            <group position={[0, -1.42, 0]}>
              <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
                <cylinderGeometry args={[1.64, 1.64, 2.38, 12, 1, true, -Math.PI * 0.8, Math.PI * 1.6]} />
                <meshStandardMaterial color="#23272c" roughness={0.78} metalness={0.18} side={THREE.DoubleSide} />
                <Outlines thickness={0.025} color="#060809" />
              </mesh>
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[1.38, 1.38, 2.36, 12, 1, true, -Math.PI * 0.8, Math.PI * 1.6]} />
                <meshStandardMaterial color="#0b0d10" roughness={0.92} metalness={0.05} side={THREE.DoubleSide} />
              </mesh>
              {[-1.16, 1.16].map((xPos) => (
                <mesh key={xPos} position={[xPos, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                  <torusGeometry args={[1.56, 0.11, 8, 12, Math.PI * 1.6]} />
                  <meshStandardMaterial color="#464d56" roughness={0.55} metalness={0.35} />
                </mesh>
              ))}
            </group>

            {cuffPipes.map((geo, idx) => (
              <mesh key={idx} geometry={geo} castShadow receiveShadow>
                <meshStandardMaterial color="#dce2e8" roughness={0.32} metalness={0.45} />
                <Outlines thickness={0.022} color="#0a0c0e" />
              </mesh>
            ))}

            <group position={[0, 0, 0]}>
              <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[1.4, 1.48, 0.34, 32]} />
                <meshStandardMaterial color="#181c20" roughness={0.62} metalness={0.3} />
                <Outlines thickness={0.026} color="#07090b" />
              </mesh>
              <mesh position={[0, 0.25, 0]}>
                <cylinderGeometry args={[1.18, 1.2, 0.14, 32]} />
                <meshStandardMaterial color="#090c0e" roughness={0.85} metalness={0.1} />
              </mesh>
              <group
                position={[0, -0.26, 1.54]}
                rotation={[Math.PI / 2 + 0.18, 0, 0]}
                onPointerOver={(e) => {
                  e.stopPropagation()
                  setHoveredPart("button")
                  document.body.style.cursor = "pointer"
                }}
                onPointerOut={() => {
                  setHoveredPart("none")
                  document.body.style.cursor = "auto"
                }}
                onClick={handleButtonClick}
              >
                <mesh castShadow>
                  <cylinderGeometry args={[0.31, 0.33, 0.12, 24]} />
                  <meshStandardMaterial color="#2a2f36" roughness={0.5} metalness={0.45} />
                  <Outlines thickness={0.022} color="#06080a" />
                </mesh>
                <mesh position={[0, 0.045, 0]}>
                  <cylinderGeometry args={[0.25, 0.26, 0.06, 24]} />
                  <meshStandardMaterial color="#67707a" roughness={0.4} metalness={0.55} />
                </mesh>
                <mesh ref={buttonDomeRef} position={[0, 0.075, 0]}>
                  <sphereGeometry args={[0.175, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
                  <meshStandardMaterial
                    color={recharging ? "#ff3b47" : "#7eff2e"}
                    emissive={recharging ? "#dc2626" : "#5ee619"}
                    emissiveIntensity={recharging ? 1.9 : hoveredPart === "button" ? 2.1 : 1.25}
                    roughness={0.22}
                  />
                </mesh>
              </group>
            </group>
          </>
        )}

        {/* === ERA 2: ALIEN FORCE RECALIBRATED OMNITRIX (Blender Show-Accurate 3D Model) === */}
        {watchVersion === "af" && (
          <AlienForceWatchModel
            dialHeadRef={dialHeadRef}
            bezelRef={bezelRef}
            phase={phase}
            recharging={recharging}
            reduced={reduced}
            hoveredPart={hoveredPart}
            setHoveredPart={setHoveredPart}
            onFaceClick={handleWatchFaceClick}
            onButtonClick={handleButtonClick}
          />
        )}

        {/* === ERA 3: ULTIMATRIX GAUNTLET (Reference Image 2) === */}
        {watchVersion === "ultimatrix" && (
          <>
            {/* Solid Tapered Green Forearm Gauntlet Cuff with dark recessed inner opening */}
            <group position={[0, -1.16, -0.32]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[1.52, 1.38, 3.08, 28, 1, true, -Math.PI * 0.78, Math.PI * 1.56]} />
                <meshStandardMaterial color="#17982b" roughness={0.42} metalness={0.22} side={THREE.DoubleSide} />
                <Outlines thickness={0.025} color="#061209" />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[1.38, 1.24, 3.04, 24, 1, true, -Math.PI * 0.78, Math.PI * 1.56]} />
                <meshStandardMaterial color="#104e1b" roughness={0.82} metalness={0.08} side={THREE.DoubleSide} />
              </mesh>

              {/* Left & right black recessed side bays framing the dual green conduits */}
              {[-1, 1].map((xDir) => (
                <mesh key={xDir} position={[xDir * 1.24, 0.62, -0.52]} rotation={[0, 0, xDir * -0.45]}>
                  <boxGeometry args={[0.16, 0.94, 1.48]} />
                  <meshStandardMaterial color="#090c0a" roughness={0.86} metalness={0.1} />
                </mesh>
              ))}

              {/* Top Forearm Dark Rectangular Display Visor Plate */}
              <mesh position={[0, 1.4, -0.82]} rotation={[0.04, 0, 0]}>
                <boxGeometry args={[1.12, 0.12, 1.06]} />
                <meshStandardMaterial color="#242e3b" roughness={0.32} metalness={0.55} />
                <Outlines thickness={0.022} color="#06090c" />
              </mesh>
            </group>

            {/* Dual Glowing Green Conduit Tubes + Silver Anchor Ferrules inside Side Bays */}
            {ultimatrixTubes.map((geo, i) => (
              <mesh key={i} geometry={geo}>
                <meshStandardMaterial
                  color={recharging ? "#ff3b47" : "#9eff3d"}
                  emissive={recharging ? "#dc2626" : "#6ff21e"}
                  emissiveIntensity={recharging ? 1.55 : 1.15}
                  roughness={0.22}
                />
              </mesh>
            ))}
            {[-1, 1].map((xDir) =>
              [-1.48, -1.18].map((zAnchor, j) => (
                <mesh
                  key={`${xDir}-${j}`}
                  position={[xDir * 1.35, j === 0 ? -0.32 : -0.62, zAnchor]}
                  rotation={[Math.PI / 2, 0, 0]}
                >
                  <cylinderGeometry args={[0.095, 0.095, 0.12, 12]} />
                  <meshStandardMaterial color="#9aa4ae" roughness={0.34} metalness={0.62} />
                </mesh>
              )),
            )}

            {/* Front Gauntlet Latch Button below the conical dial collar */}
            <group
              position={[0, 0.02, 1.34]}
              onPointerOver={(e) => {
                e.stopPropagation()
                setHoveredPart("button")
                document.body.style.cursor = "pointer"
              }}
              onPointerOut={() => {
                setHoveredPart("none")
                document.body.style.cursor = "auto"
              }}
              onClick={handleButtonClick}
            >
              <mesh>
                <boxGeometry args={[0.64, 0.16, 0.24]} />
                <meshStandardMaterial color="#67727c" roughness={0.38} metalness={0.58} />
                <Outlines thickness={0.018} color="#06080a" />
              </mesh>
            </group>
          </>
        )}

        {/* === POP-UP DIAL HEAD, GALVAN CIRCUIT SHAFT & HOLOGRAM EMITTER === */}
        <group ref={dialHeadRef} position={[0, dialOffsetY, dialOffsetZ]}>
          {watchVersion !== "af" && (
            <>
              {/* Galvan Circuit Column */}
              <mesh position={[0, -0.18, 0]}>
                <cylinderGeometry args={[1.04, 1.04, 0.72, 36, 1, true]} />
                <meshStandardMaterial
                  ref={circuitMatRef}
                  map={circuitTextures.map}
                  emissiveMap={circuitTextures.emissiveMap}
                  emissive="#ffffff"
                  emissiveIntensity={0.6}
                  roughness={0.35}
                  metalness={0.2}
                />
              </mesh>

              {/* Upper Dial Housing Rim */}
              <mesh position={[0, 0.22, 0]} castShadow>
                <cylinderGeometry
                  args={[
                    watchVersion === "ultimatrix" ? 1.36 : 1.24,
                    watchVersion === "ultimatrix" ? 1.38 : 1.16,
                    0.22,
                    36,
                  ]}
                />
                <meshStandardMaterial
                  color={watchVersion === "classic" ? "#14181c" : "#1b2126"}
                  roughness={0.48}
                  metalness={0.42}
                />
                <Outlines thickness={0.024} color="#060809" />
              </mesh>
            </>
          )}

          {/* Rotating Bezel */}
          <group ref={bezelRef} position={[0, 0.36, 0]}>
            {watchVersion !== "af" && (
              <>
                {watchVersion === "ultimatrix" ? (
                  /* Signature Tapered Conical Metallic Grey Bezel (Reference Image 2) */
                  <mesh position={[0, 0.04, 0]} castShadow>
                    <cylinderGeometry args={[1.14, 1.38, 0.32, 40, 1, true]} />
                    <meshStandardMaterial color="#67717b" roughness={0.38} metalness={0.58} side={THREE.DoubleSide} />
                    <Outlines thickness={0.024} color="#050708" />
                  </mesh>
                ) : (
                  <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                    <torusGeometry args={[1.18, 0.165, 18, 48]} />
                    <meshStandardMaterial color="#111418" roughness={0.42} metalness={0.5} />
                    <Outlines thickness={0.024} color="#050708" />
                  </mesh>
                )}

                <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, watchVersion === "ultimatrix" ? 0.18 : 0.04, 0]}>
                  <torusGeometry args={[watchVersion === "ultimatrix" ? 1.13 : 1.02, 0.042, 12, 48]} />
                  <meshStandardMaterial color="#9aa4ae" roughness={0.34} metalness={0.66} />
                </mesh>

                {watchVersion === "classic" ? (
                  <>
                    {Array.from({ length: NOTCH_COUNT }).map((_, i) => {
                      const ang = (i / NOTCH_COUNT) * Math.PI * 2 + Math.PI / 12
                      return (
                        <mesh
                          key={i}
                          position={[Math.sin(ang) * 1.34, -0.02, Math.cos(ang) * 1.34]}
                          rotation={[0, ang, 0]}
                        >
                          <boxGeometry args={[0.09, 0.16, 0.1]} />
                          <meshStandardMaterial color="#2c333a" roughness={0.5} metalness={0.5} />
                        </mesh>
                      )
                    })}
                    {PIP_ANGLES.map((ang, i) => (
                      <group
                        key={i}
                        position={[Math.sin(ang) * 1.2, 0.12, Math.cos(ang) * 1.2]}
                      >
                        <mesh>
                          <cylinderGeometry args={[0.135, 0.145, 0.07, 18]} />
                          <meshStandardMaterial color="#1b2026" roughness={0.45} metalness={0.45} />
                        </mesh>
                        <mesh position={[0, 0.035, 0]}>
                          <sphereGeometry args={[0.092, 16, 12]} />
                          <meshStandardMaterial
                            color={recharging ? "#ff4757" : "#85ff33"}
                            emissive={recharging ? "#ef4444" : "#64ed1c"}
                            emissiveIntensity={recharging ? 2.0 : phase === "selecting" ? 2.2 : 1.4}
                            roughness={0.2}
                          />
                        </mesh>
                      </group>
                    ))}
                  </>
                ) : (
                  /* Clean slim black radial panel seams on Ultimatrix bezel */
                  PIP_ANGLES.map((ang, i) => (
                    <mesh
                      key={i}
                      position={[Math.sin(ang) * 1.25, 0.04, Math.cos(ang) * 1.25]}
                      rotation={[0, ang, 0]}
                    >
                      <boxGeometry args={[0.04, 0.24, 0.34]} />
                      <meshStandardMaterial color="#0b0e10" roughness={0.75} />
                    </mesh>
                  ))
                )}
              </>
            )}
          </group>

          {/* Clickable Core Faceplate (always rendered for Classic/Ultimatrix; rendered in transformed phase for AF) */}
          {(watchVersion !== "af" || phase === "transformed") && (
            <group
              onPointerOver={(e) => {
                e.stopPropagation()
                setHoveredPart("core")
                document.body.style.cursor = "pointer"
              }}
              onPointerOut={() => {
                setHoveredPart("none")
                document.body.style.cursor = "auto"
              }}
              onClick={handleWatchFaceClick}
            >
              <mesh
                position={[0, watchVersion === "af" ? 0.505 : 0.39, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <circleGeometry args={[watchVersion === "af" ? 0.905 : 1.01, 48]} />
                <meshStandardMaterial
                  ref={faceMatRef}
                  map={faceTextures.map}
                  emissiveMap={faceTextures.emissiveMap}
                  emissive="#ffffff"
                  emissiveIntensity={1.15}
                  roughness={0.24}
                  metalness={0.08}
                />
              </mesh>
            </group>
          )}

          {/* Vertical Conical Hologram Beam + Crisp Shaded Alien Hologram (AF & Ultimatrix ONLY) */}
          <group ref={holoGroupRef} position={[0, 1.24, 0]} visible={false}>
            {/* Expanding Neon-Green Projector Beam Cone */}
            <mesh position={[0, 0, 0]}>
              <cylinderGeometry args={[0.96, 0.58, 1.32, 36, 1, true]} />
              <meshBasicMaterial
                color="#7eff38"
                transparent
                opacity={0.14}
                side={THREE.DoubleSide}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </mesh>

            {/* Glowing emitter lens ring cleanly above the dial face */}
            <mesh position={[0, -0.66, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.68, 0.88, 48]} />
              <meshBasicMaterial
                color="#b8ff7a"
                transparent
                opacity={0.5}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>

            {/* Upright Full-Body Shaded 3D Alien Hologram Sprite */}
            <mesh position={[0, 0.08, 0]}>
              <planeGeometry args={[1.34, 1.34]} />
              <meshBasicMaterial
                map={holoTexture}
                color="#ffffff"
                transparent
                opacity={0.96}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          </group>
        </group>

        {/* Transformation Energy Shockwave Ring */}
        <mesh
          ref={shockwaveRef}
          position={[0, 0.4, dialOffsetZ]}
          rotation={[-Math.PI / 2, 0, 0]}
          visible={false}
        >
          <ringGeometry args={[0.9, 1.18, 48]} />
          <meshBasicMaterial
            ref={shockwaveMatRef}
            color="#94ff4d"
            transparent
            opacity={0.9}
            side={THREE.DoubleSide}
          />
        </mesh>
      </Float>
    </group>
  )
}
