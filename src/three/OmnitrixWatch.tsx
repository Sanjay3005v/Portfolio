import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import { Float, Outlines } from "@react-three/drei"
import { useReducedMotion } from "framer-motion"
import * as THREE from "three"
import { OMNITRIX_ALIENS } from "../data/omnitrix"
import { useOmnitrixStore } from "../store/useOmnitrixStore"
import {
  getCoreCircuitTextures,
  getIdleFaceTextures,
  getSelectingFaceTextures,
  getTransformedFaceTextures,
} from "./omnitrixTextures"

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

/**
 * Generates the 4 iconic curved white/silver tubular brackets hugging the Classic OS Omnitrix cuff.
 */
function createCuffPipeGeometry(xSign: number, zSign: number): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(xSign * 1.15, -0.05, zSign * 0.72),
    new THREE.Vector3(xSign * 1.38, -0.35, zSign * 1.18),
    new THREE.Vector3(xSign * 1.24, -1.12, zSign * 1.34),
    new THREE.Vector3(xSign * 0.88, -1.88, zSign * 0.96),
  ])
  return new THREE.TubeGeometry(curve, 24, 0.135, 14, false)
}

/**
 * 3D Classic Original Series Omnitrix Wrist Device (matched to reference sheets):
 * - Chunky faceted matte-black/charcoal gauntlet cuff with 4 thick curved white-silver tubular brackets
 * - Front-center recessed circular activation button with glowing lime-green dome
 * - Pop-up central Galvan circuit cylinder (black shaft etched with glowing green circuit traces)
 * - Rotating black & silver bezel with 4 green spherical corner pips + glowing rounded-diamond screen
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

  const phase = useOmnitrixStore((s) => s.phase)
  const selectedIndex = useOmnitrixStore((s) => s.selectedIndex)
  const dialSnapSeq = useOmnitrixStore((s) => s.dialSnapSeq)
  const recharging = useOmnitrixStore((s) => s.recharging)
  const activateDial = useOmnitrixStore((s) => s.activateDial)
  const triggerTransform = useOmnitrixStore((s) => s.triggerTransform)
  const detransform = useOmnitrixStore((s) => s.detransform)
  const setSelectedIndexFromDrag = useOmnitrixStore((s) => s.setSelectedIndexFromDrag)

  const currentAlien = OMNITRIX_ALIENS[selectedIndex] ?? OMNITRIX_ALIENS[0]

  const circuitTextures = useMemo(() => getCoreCircuitTextures(), [])
  const faceTextures = useMemo(() => {
    if (phase === "idle") return getIdleFaceTextures()
    if (phase === "selecting") return getSelectingFaceTextures(currentAlien)
    return getTransformedFaceTextures(currentAlien)
  }, [phase, currentAlien])

  const cuffPipes = useMemo(
    () => [
      createCuffPipeGeometry(-1, 1),
      createCuffPipeGeometry(1, 1),
      createCuffPipeGeometry(-1, -1),
      createCuffPipeGeometry(1, -1),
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
    if (!root || !dialHead || !bezel || !btn) return

    const smooth = reduced ? 1 : 1 - Math.exp(-10 * dt)
    const fastSmooth = reduced ? 1 : 1 - Math.exp(-19 * dt)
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
      const ty = isPortrait ? 0.45 : isMobile ? 0.2 : 0.12
      root.position.x = THREE.MathUtils.lerp(root.position.x, 0, smooth)
      root.position.y = THREE.MathUtils.lerp(root.position.y, ty, smooth)
      root.position.z = THREE.MathUtils.lerp(root.position.z, 0, smooth)

      const baseScale = isPortrait ? 0.84 : useBottomSheetLayout ? 0.92 : 1.12
      const sTarget = phase === "transforming" ? baseScale * 1.06 : baseScale
      root.scale.setScalar(THREE.MathUtils.lerp(root.scale.x, sTarget, smooth))
    }

    // 2. Heroic Classic OS presentation tilt toward camera
    const px = reduced || phase === "transformed" ? 0 : pointer.x * 0.14
    const py = reduced || phase === "transformed" ? 0 : pointer.y * 0.1
    const basePitch = phase === "transformed" ? 0.76 : 0.64
    const baseYaw = phase === "transformed" ? (useBottomSheetLayout ? 0 : 0.24) : -0.18
    root.rotation.x = THREE.MathUtils.lerp(
      root.rotation.x,
      basePitch + tiltRef.current.x - py,
      smooth,
    )
    root.rotation.y = THREE.MathUtils.lerp(
      root.rotation.y,
      baseYaw + tiltRef.current.y + px,
      smooth,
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

    // 4. Whole dial assembly + circuit shaft pops up in `selecting` and slams down in `transforming`
    const targetDialY =
      phase === "selecting"
        ? 0.66
        : phase === "transforming"
          ? -0.02
          : 0.0
    dialHead.position.y = THREE.MathUtils.lerp(
      dialHead.position.y,
      targetDialY,
      phase === "transforming" ? fastSmooth : smooth,
    )

    // 5. Activation dome button press feedback
    const btnDepress =
      phase === "selecting" || hoveredPart === "button" ? -0.05 : 0
    btn.position.y = THREE.MathUtils.lerp(btn.position.y, 0.075 + btnDepress, fastSmooth)

    // 6. Galvan circuit glow & faceplate glow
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
          ? 1.5
          : phase === "transforming"
            ? 3.2
            : recharging
              ? 1.85 * (0.65 + 0.35 * Math.sin(clock.getElapsedTime() * 16))
              : hoveredPart === "core"
                ? 1.35
                : 1.1 * pulse
      faceMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        faceMatRef.current.emissiveIntensity,
        targetFaceGlow,
        smooth,
      )
      faceMatRef.current.emissive.set(recharging ? "#ff2e3b" : "#ffffff")
    }

    // 6b. Floating green hologram projection above core while selecting
    if (holoGroupRef.current) {
      const activeHolo = phase === "selecting"
      holoGroupRef.current.visible = activeHolo
      if (activeHolo && !reduced) {
        const t = clock.getElapsedTime()
        holoGroupRef.current.position.y = 0.86 + Math.sin(t * 2.6) * 0.045
        holoGroupRef.current.rotation.y = Math.sin(t * 1.1) * 0.14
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

  return (
    <group ref={rootRef}>
      <Float
        speed={reduced || phase === "transformed" ? 0 : 1.35}
        rotationIntensity={0}
        floatIntensity={reduced || phase === "transformed" ? 0 : 0.13}
        floatingRange={[-0.05, 0.05]}
      >
        {/* === CHUNKY FACETED GAUNTLET CUFF (Reference Images 4, 5, 6) === */}
        <group position={[0, -1.42, 0]}>
          {/* Main 12-faceted dark charcoal wrist gauntlet */}
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
            <cylinderGeometry args={[1.64, 1.64, 2.38, 12, 1, true, -Math.PI * 0.8, Math.PI * 1.6]} />
            <meshStandardMaterial
              color="#23272c"
              roughness={0.78}
              metalness={0.18}
              side={THREE.DoubleSide}
            />
            <Outlines thickness={0.025} color="#060809" />
          </mesh>

          {/* Dark matte inner cuff lining */}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[1.38, 1.38, 2.36, 12, 1, true, -Math.PI * 0.8, Math.PI * 1.6]} />
            <meshStandardMaterial
              color="#0b0d10"
              roughness={0.92}
              metalness={0.05}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Outer beveled grey side cuff rims */}
          {[-1.16, 1.16].map((xPos) => (
            <mesh key={xPos} position={[xPos, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[1.56, 0.11, 8, 12, Math.PI * 1.6]} />
              <meshStandardMaterial color="#464d56" roughness={0.55} metalness={0.35} />
            </mesh>
          ))}
        </group>

        {/* === 4 ICONIC CURVED WHITE/SILVER TUBULAR CUFF BRACKETS (Image 6) === */}
        {cuffPipes.map((geo, idx) => (
          <mesh key={idx} geometry={geo} castShadow receiveShadow>
            <meshStandardMaterial color="#dce2e8" roughness={0.32} metalness={0.45} />
            <Outlines thickness={0.022} color="#0a0c0e" />
          </mesh>
        ))}

        {/* === WATCH BASE COLLAR & FRONT ACTIVATION BUTTON === */}
        <group position={[0, 0, 0]}>
          {/* Dark base collar cradling the pop-up dial */}
          <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[1.4, 1.48, 0.34, 32]} />
            <meshStandardMaterial color="#181c20" roughness={0.62} metalness={0.3} />
            <Outlines thickness={0.026} color="#07090b" />
          </mesh>

          {/* Deep dark shaft well */}
          <mesh position={[0, 0.25, 0]}>
            <cylinderGeometry args={[1.18, 1.2, 0.14, 32]} />
            <meshStandardMaterial color="#090c0e" roughness={0.85} metalness={0.1} />
          </mesh>

          {/* Front-Center Circular Activation Button (Image 4 & Image 6) */}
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
            {/* Outer dark bezel collar */}
            <mesh castShadow>
              <cylinderGeometry args={[0.31, 0.33, 0.12, 24]} />
              <meshStandardMaterial color="#2a2f36" roughness={0.5} metalness={0.45} />
              <Outlines thickness={0.022} color="#06080a" />
            </mesh>
            {/* Grey inner ring */}
            <mesh position={[0, 0.045, 0]}>
              <cylinderGeometry args={[0.25, 0.26, 0.06, 24]} />
              <meshStandardMaterial color="#67707a" roughness={0.4} metalness={0.55} />
            </mesh>
            {/* Bright glowing lime-green dome button */}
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

        {/* === POP-UP DIAL HEAD & GALVAN CIRCUIT SHAFT (Images 4, 5, 6) === */}
        <group ref={dialHeadRef} position={[0, 0, 0]}>
          {/* Galvan Circuit Column (hidden inside housing when idle; rises with dial in selecting!) */}
          <mesh position={[0, -0.18, 0]}>
            <cylinderGeometry args={[1.06, 1.06, 0.72, 36, 1, true]} />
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
            <cylinderGeometry args={[1.28, 1.18, 0.22, 36]} />
            <meshStandardMaterial color="#14181c" roughness={0.48} metalness={0.42} />
            <Outlines thickness={0.025} color="#060809" />
          </mesh>

          {/* Rotating Black & Silver Bezel + 4 Glowing Green Pips (Images 4, 5, 6) */}
          <group ref={bezelRef} position={[0, 0.36, 0]}>
            {/* Thick Matte-Black Outer Bezel Torus */}
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <torusGeometry args={[1.21, 0.165, 18, 48]} />
              <meshStandardMaterial color="#111418" roughness={0.55} metalness={0.38} />
              <Outlines thickness={0.024} color="#050708" />
            </mesh>

            {/* Silver Inner Accent Ring */}
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
              <torusGeometry args={[1.04, 0.045, 12, 48]} />
              <meshStandardMaterial color="#9aa4ae" roughness={0.35} metalness={0.65} />
            </mesh>

            {/* 12 Subtle Outer Grip Grooves */}
            {Array.from({ length: NOTCH_COUNT }).map((_, i) => {
              const ang = (i / NOTCH_COUNT) * Math.PI * 2 + Math.PI / 12
              return (
                <mesh
                  key={i}
                  position={[Math.sin(ang) * 1.36, -0.02, Math.cos(ang) * 1.36]}
                  rotation={[0, ang, 0]}
                >
                  <boxGeometry args={[0.09, 0.16, 0.1]} />
                  <meshStandardMaterial color="#2c333a" roughness={0.5} metalness={0.5} />
                </mesh>
              )
            })}

            {/* 4 Iconic Dark Pods with Glowing Green Spherical Pips */}
            {PIP_ANGLES.map((ang, i) => (
              <group
                key={i}
                position={[Math.sin(ang) * 1.22, 0.12, Math.cos(ang) * 1.22]}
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
          </group>

          {/* Clickable Faceplate Display (Idle Hourglass / Selecting Diamond Silhouette / Active Badge) */}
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
            <mesh position={[0, 0.39, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[1.01, 48]} />
              <meshStandardMaterial
                ref={faceMatRef}
                map={faceTextures.map}
                emissiveMap={faceTextures.emissiveMap}
                emissive="#ffffff"
                emissiveIntensity={1.1}
                roughness={0.24}
                metalness={0.08}
              />
            </mesh>
          </group>

          {/* Floating Alien DNA Hologram Projection while Selecting */}
          <group ref={holoGroupRef} position={[0, 0.86, 0]} visible={false}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.78, 0.85, 48]} />
              <meshBasicMaterial
                color="#7bff3b"
                transparent
                opacity={0.55}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
              <circleGeometry args={[0.74, 48]} />
              <meshBasicMaterial
                map={faceTextures.map}
                color="#94ff4d"
                transparent
                opacity={0.52}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          </group>
        </group>

        {/* Transformation Energy Shockwave Ring */}
        <mesh
          ref={shockwaveRef}
          position={[0, 0.4, 0]}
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
