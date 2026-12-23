import { useMemo, useRef, type MutableRefObject } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import { Float } from "@react-three/drei"
import { useReducedMotion } from "framer-motion"
import * as THREE from "three"
import { getStoneSpec, type StoneId } from "../data/gauntlet"
import { useGauntletStore } from "../store/useGauntletStore"
import {
  getBracerArmorTextures,
  getFingerArmorTextures,
  getHandCarapaceTextures,
  getMeshUnderlayTextures,
  getStarFlareTexture,
} from "./gauntletTextures"

const SHOCK_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const SHOCK_FRAG = /* glsl */ `
  uniform float uProgress;
  uniform vec3 uColor;
  varying vec2 vUv;
  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    float ringPos = 0.2 + uProgress * 0.72;
    float band = exp(-pow((r - ringPos) * 14.0, 2.0));
    float fade = (1.0 - smoothstep(0.65, 1.0, uProgress)) * (1.0 - smoothstep(0.82, 1.0, r));
    float alpha = band * fade * 0.85;
    gl_FragColor = vec4(uColor, alpha);
  }
`

/**
 * Deforms a subdivided BoxGeometry into a smooth, anatomically tapered curved dorsal hand carapace
 * with front/back planar UVs calibrated for `getHandCarapaceTextures()`.
 */
function createSculptedHandGeometry(): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(1.52, 1.24, 0.56, 28, 24, 10)
  const pos = geo.attributes.position as THREE.BufferAttribute
  const uv = geo.attributes.uv as THREE.BufferAttribute

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i)
    const y = pos.getY(i)
    let z = pos.getZ(i)

    const ny = y / 0.62
    const nx = x / 0.76

    const widthFactor = 0.8 + 0.22 * THREE.MathUtils.smoothstep(ny, -1, 0.65)
    x *= widthFactor

    const edgeRound = Math.max(0, 1 - Math.pow(Math.abs(nx), 3.2) * 0.35)
    const vertRound = Math.max(0, 1 - Math.pow(Math.abs(ny), 4.0) * 0.14)
    z *= edgeRound * vertRound

    const arch = Math.cos(nx * Math.PI * 0.48) * 0.11 * (1 - 0.25 * Math.abs(ny))
    if (z > 0) z += arch
    else z -= arch * 0.35

    if (nx > 0.35 && ny < 0.25) {
      x += 0.08 * (nx - 0.35) * (1 - Math.abs(ny + 0.2))
    }

    pos.setXYZ(i, x, y, z)
    if (Math.abs(z) > 0.14) {
      uv.setXY(i, 0.5 + x / 1.72, 0.5 + y / 1.38)
    }
  }

  geo.computeVertexNormals()
  return geo
}

/**
 * Builds a smooth bell-flared forearm bracer with calibrated cylindrical UVs (front shield at u=0.5).
 */
function createSculptedBracerGeometry(): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(0.67, 1.06, 1.92, 48, 24, true)
  const pos = geo.attributes.position as THREE.BufferAttribute

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z = pos.getZ(i)
    const t = (y + 0.96) / 1.92

    const bell = 1 + 0.06 * Math.pow(1 - t, 2.5)
    const wristDip = t > 0.85 ? -0.045 * Math.cos(Math.atan2(x, z)) * ((t - 0.85) / 0.15) : 0
    pos.setXYZ(i, x * bell, y + wristDip, z * bell * 0.74)
  }

  geo.computeVertexNormals()
  return geo
}

interface StoneSocketProps {
  stoneId: StoneId
  position: [number, number, number]
  rotation?: [number, number, number]
  scale?: [number, number, number]
  isMind?: boolean
  dragMovedRef: MutableRefObject<boolean>
}

function InfinityStoneGem({
  stoneId,
  position,
  rotation = [0, 0, 0],
  scale = [0.115, 0.155, 0.075],
  isMind = false,
  dragMovedRef,
}: StoneSocketProps) {
  const reduced = useReducedMotion()
  const gemRef = useRef<THREE.Mesh>(null)
  const coreMatRef = useRef<THREE.MeshPhysicalMaterial>(null)
  const flareRef = useRef<THREE.Sprite>(null)
  const lightRef = useRef<THREE.PointLight>(null)
  const haloRef = useRef<THREE.Mesh>(null)

  const spec = getStoneSpec(stoneId)
  const flareTex = useMemo(() => getStarFlareTexture(), [])

  const activeStoneId = useGauntletStore((s) => s.activeStoneId)
  const hoveredStoneId = useGauntletStore((s) => s.hoveredStoneId)
  const collectedStones = useGauntletStore((s) => s.collectedStones)
  const snapPhase = useGauntletStore((s) => s.snapPhase)
  const setHoveredStone = useGauntletStore((s) => s.setHoveredStone)
  const selectStone = useGauntletStore((s) => s.selectStone)

  const isActive = activeStoneId === stoneId
  const isHovered = hoveredStoneId === stoneId
  const isCollected = collectedStones.includes(stoneId)
  const isSnapping = snapPhase === "cock" || snapPhase === "impact"
  const lit = isActive || isHovered || isSnapping

  const ringRx = isMind ? 0.22 : 0.125
  const ringRy = isMind ? 0.295 : 0.168

  useFrame(({ clock }, dt) => {
    const smooth = reduced ? 1 : 1 - Math.exp(-10 * dt)
    const pulse = reduced ? 1 : 0.92 + Math.sin(clock.getElapsedTime() * 3.1 + spec.order) * 0.1

    if (gemRef.current) {
      const sMult = lit ? 1.15 : isCollected ? 1.04 : 1.0
      gemRef.current.scale.set(
        THREE.MathUtils.lerp(gemRef.current.scale.x, scale[0] * sMult, smooth),
        THREE.MathUtils.lerp(gemRef.current.scale.y, scale[1] * sMult, smooth),
        THREE.MathUtils.lerp(gemRef.current.scale.z, scale[2] * sMult, smooth),
      )
    }

    if (coreMatRef.current) {
      // Preserve rich saturated crystal jewel color at rest; ignite intensely on hover/active/Snap
      const targetEm =
        snapPhase === "impact"
          ? 4.0
          : snapPhase === "cock"
            ? 2.4
            : isActive
              ? 2.3
              : isHovered
                ? 1.9
                : isCollected
                  ? 0.88 * pulse
                  : 0.56 * pulse
      coreMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        coreMatRef.current.emissiveIntensity,
        targetEm,
        smooth,
      )
    }

    if (flareRef.current) {
      const flareSize =
        snapPhase === "impact"
          ? (isMind ? 1.5 : 1.05)
          : lit
            ? (isMind ? 0.82 : 0.56)
            : (isMind ? 0.38 : 0.24) * pulse
      flareRef.current.scale.set(flareSize, flareSize * 0.82, 1)
      flareRef.current.material.opacity = THREE.MathUtils.lerp(
        flareRef.current.material.opacity,
        snapPhase === "impact" ? 0.92 : lit ? 0.68 : 0.24,
        smooth,
      )
    }

    if (lightRef.current) {
      const targetLight =
        snapPhase === "impact"
          ? 3.2
          : lit
            ? 1.8
            : isMind
              ? 0.75
              : 0.3
      lightRef.current.intensity = THREE.MathUtils.lerp(
        lightRef.current.intensity,
        targetLight,
        smooth,
      )
    }

    if (haloRef.current) {
      haloRef.current.visible = isActive || isHovered
    }
  })

  return (
    <group position={position} rotation={rotation}>
      {/* Oval Sunken Metallic Bezel Socket */}
      <mesh scale={[ringRx, ringRy, 0.055]} castShadow>
        <torusGeometry args={[1, 0.22, 14, 32]} />
        <meshStandardMaterial color="#8c6426" roughness={0.34} metalness={0.86} />
      </mesh>
      <mesh scale={[ringRx * 1.16, ringRy * 1.14, 0.04]} position={[0, 0, -0.018]}>
        <torusGeometry args={[1, 0.14, 12, 32]} />
        <meshStandardMaterial color="#cfa044" roughness={0.28} metalness={0.9} />
      </mesh>

      {/* Dark Recessed Socket Interior */}
      <mesh
        position={[0, 0, -0.025]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[ringRx * 0.95, 1, ringRy * 0.95]}
      >
        <cylinderGeometry args={[1, 1, 0.05, 24]} />
        <meshStandardMaterial color="#1f1407" roughness={0.7} metalness={0.4} />
      </mesh>

      {/* Ornate Mind Stone Collar Beads & 3D Raised Wing Ridges (Images 1, 2, 4, 5) */}
      {isMind && (
        <>
          {Array.from({ length: 12 }).map((_, i) => {
            const ang = (i / 12) * Math.PI * 2
            return (
              <mesh
                key={i}
                position={[Math.cos(ang) * 0.265, Math.sin(ang) * 0.34, 0.01]}
              >
                <sphereGeometry args={[0.026, 8, 8]} />
                <meshStandardMaterial color="#dfc07a" roughness={0.26} metalness={0.92} />
              </mesh>
            )
          })}
          {[-1, 1].map((dir) => (
            <group key={dir}>
              <mesh
                position={[dir * 0.35, 0.14, -0.02]}
                rotation={[0, dir * 0.16, dir * 0.32]}
              >
                <boxGeometry args={[0.16, 0.06, 0.045]} />
                <meshStandardMaterial color="#b98a3b" roughness={0.3} metalness={0.9} />
              </mesh>
              <mesh
                position={[dir * 0.37, -0.02, -0.02]}
                rotation={[0, dir * 0.16, dir * -0.05]}
              >
                <boxGeometry args={[0.18, 0.065, 0.045]} />
                <meshStandardMaterial color="#b98a3b" roughness={0.3} metalness={0.9} />
              </mesh>
              <mesh
                position={[dir * 0.31, -0.18, -0.02]}
                rotation={[0, dir * 0.16, dir * -0.45]}
              >
                <boxGeometry args={[0.16, 0.055, 0.045]} />
                <meshStandardMaterial color="#b98a3b" roughness={0.3} metalness={0.9} />
              </mesh>
            </group>
          ))}
        </>
      )}

      {/* Multi-Faceted Saturated Crystal Gem */}
      <mesh ref={gemRef} position={[0, 0, 0.024]} scale={scale} castShadow>
        <icosahedronGeometry args={[1, 1]} />
        <meshPhysicalMaterial
          ref={coreMatRef}
          color={spec.color}
          emissive={spec.color}
          emissiveIntensity={0.56}
          flatShading
          roughness={0.08}
          metalness={0.08}
          clearcoat={1}
          clearcoatRoughness={0.04}
          reflectivity={1}
        />
      </mesh>

      {/* Subtle Anamorphic Starlight Glint */}
      <sprite ref={flareRef} position={[0, 0, 0.095]}>
        <spriteMaterial
          map={flareTex}
          color={spec.glowColor}
          transparent
          opacity={0.24}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>

      {/* Dynamic Specular Glow on Nearby Gold Armor */}
      <pointLight
        ref={lightRef}
        position={[0, 0, 0.25]}
        color={spec.glowColor}
        intensity={isMind ? 0.75 : 0.3}
        distance={2.2}
        decay={2}
      />

      {/* Crisp Selection Ring */}
      <mesh
        ref={haloRef}
        position={[0, 0, 0.04]}
        scale={[ringRx * 1.4, ringRy * 1.38, 1]}
        visible={false}
      >
        <ringGeometry args={[0.92, 1.05, 32]} />
        <meshBasicMaterial color={spec.glowColor} transparent opacity={0.9} side={THREE.DoubleSide} />
      </mesh>

      {/* Interactive Click/Hover Hitbox */}
      <mesh
        position={[0, 0, 0.06]}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHoveredStone(stoneId)
          document.body.style.cursor = "pointer"
        }}
        onPointerOut={() => {
          if (useGauntletStore.getState().hoveredStoneId === stoneId) {
            setHoveredStone(null)
          }
          document.body.style.cursor = "auto"
        }}
        onClick={(e) => {
          e.stopPropagation()
          if (dragMovedRef.current) return
          document.body.style.cursor = "auto"
          selectStone(stoneId)
        }}
      >
        <sphereGeometry args={[isMind ? 0.38 : 0.24, 16, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  )
}

interface FingerConfig {
  stoneId: StoneId
  x: number
  baseY: number
  baseZ: number
  lengthScale: number
  radius: number
  splayZ: number
  relaxedCurl: [number, number, number]
}

// Closely packed left-hand fingers emerging cleanly above the 4 recessed knuckle sockets
const FINGERS: FingerConfig[] = [
  {
    stoneId: "soul",
    x: -0.56,
    baseY: 0.7,
    baseZ: 0.02,
    lengthScale: 0.76,
    radius: 0.155,
    splayZ: 0.07,
    relaxedCurl: [-0.14, -0.2, -0.16],
  },
  {
    stoneId: "reality",
    x: -0.195,
    baseY: 0.77,
    baseZ: 0.06,
    lengthScale: 0.94,
    radius: 0.175,
    splayZ: 0.02,
    relaxedCurl: [-0.12, -0.18, -0.14],
  },
  {
    stoneId: "space",
    x: 0.19,
    baseY: 0.8,
    baseZ: 0.07,
    lengthScale: 1.03,
    radius: 0.182,
    splayZ: -0.01,
    relaxedCurl: [-0.11, -0.16, -0.13],
  },
  {
    stoneId: "power",
    x: 0.56,
    baseY: 0.74,
    baseZ: 0.03,
    lengthScale: 0.93,
    radius: 0.172,
    splayZ: -0.05,
    relaxedCurl: [-0.13, -0.18, -0.14],
  },
]

const KNUCKLE_STONES: {
  id: StoneId
  pos: [number, number, number]
  rot: [number, number, number]
}[] = [
  { id: "soul", pos: [-0.56, 0.55, 0.27], rot: [0.05, -0.22, 0.05] },
  { id: "reality", pos: [-0.195, 0.61, 0.32], rot: [0.05, -0.07, 0.02] },
  { id: "space", pos: [0.19, 0.63, 0.32], rot: [0.05, 0.07, -0.02] },
  { id: "power", pos: [0.555, 0.57, 0.27], rot: [0.05, 0.22, -0.05] },
]

interface InfinityGauntletProps {
  isMobile: boolean
  orbitRef: MutableRefObject<{ yaw: number; pitch: number }>
  dragMovedRef: MutableRefObject<boolean>
}

/**
 * Movie-Accurate Articulated MCU Infinity Gauntlet:
 * - Sculpted flared Uru-gold forearm bracer with engraved front chevron shield & seamless wrist collar
 * - Anatomical dorsal hand carapace with recessed oval knuckle bezels & 3D Mind Stone wings
 * - Seamless sculpted thenar thumb bridge + Time Stone embedded cleanly on outer thumb saddle
 * - Close-packed rounded 3-segment articulated fingers performing a true Finger Snap + soft shader wave
 */
export function InfinityGauntlet({
  isMobile,
  orbitRef,
  dragMovedRef,
}: InfinityGauntletProps) {
  const { size } = useThree()
  const reduced = useReducedMotion()

  const rootRef = useRef<THREE.Group>(null)
  const proxRefs = useRef<(THREE.Group | null)[]>([])
  const midRefs = useRef<(THREE.Group | null)[]>([])
  const tipRefs = useRef<(THREE.Group | null)[]>([])
  const thumbBaseRef = useRef<THREE.Group>(null)
  const thumbTipRef = useRef<THREE.Group>(null)

  const shock1Ref = useRef<THREE.Mesh>(null)
  const shock1MatRef = useRef<THREE.ShaderMaterial>(null)
  const shock2Ref = useRef<THREE.Mesh>(null)
  const shock2MatRef = useRef<THREE.ShaderMaterial>(null)
  const shockProgress = useRef(0)

  const activeStoneId = useGauntletStore((s) => s.activeStoneId)
  const hoveredStoneId = useGauntletStore((s) => s.hoveredStoneId)
  const snapPhase = useGauntletStore((s) => s.snapPhase)

  const bracerTex = useMemo(() => getBracerArmorTextures(), [])
  const handTex = useMemo(() => getHandCarapaceTextures(), [])
  const fingerTex = useMemo(() => getFingerArmorTextures(), [])
  const meshTex = useMemo(() => getMeshUnderlayTextures(), [])

  const { bracerGeo, handGeo } = useMemo(
    () => ({
      bracerGeo: createSculptedBracerGeometry(),
      handGeo: createSculptedHandGeometry(),
    }),
    [],
  )

  useFrame(({ pointer, clock }, dt) => {
    const root = rootRef.current
    if (!root) return

    const smooth = reduced ? 1 : 1 - Math.exp(-8 * dt)
    const snapSpring = reduced ? 1 : 1 - Math.exp(-24 * dt)
    const cockSmooth = reduced ? 1 : 1 - Math.exp(-11 * dt)
    const aspect = size.width / Math.max(size.height, 1)
    const isPortrait = aspect < 0.78
    const isTablet = aspect >= 0.78 && aspect < 1.15

    // 1. Hero framing lifted cleanly above bottom HUD bar
    if (activeStoneId) {
      const tx = isMobile || isPortrait ? 0 : isTablet ? -1.45 : -2.15
      const ty = isMobile || isPortrait ? 1.5 : 0.02
      const tz = isMobile || isPortrait ? 0.3 : 0.45
      root.position.x = THREE.MathUtils.lerp(root.position.x, tx, smooth)
      root.position.y = THREE.MathUtils.lerp(root.position.y, ty, smooth)
      root.position.z = THREE.MathUtils.lerp(root.position.z, tz, smooth)
      const sTarget = isPortrait ? 0.62 : isTablet ? 0.74 : 0.86
      root.scale.setScalar(THREE.MathUtils.lerp(root.scale.x, sTarget, smooth))
    } else {
      const snapLiftY = snapPhase === "cock" ? 0.14 : snapPhase === "impact" ? 0.22 : 0
      const snapKickZ = snapPhase === "impact" ? -0.22 : snapPhase === "cock" ? 0.16 : 0
      const ty = (isPortrait ? 0.26 : 0.06) + snapLiftY
      root.position.x = THREE.MathUtils.lerp(root.position.x, 0, smooth)
      root.position.y = THREE.MathUtils.lerp(
        root.position.y,
        ty,
        snapPhase === "impact" ? snapSpring : smooth,
      )
      root.position.z = THREE.MathUtils.lerp(
        root.position.z,
        snapKickZ,
        snapPhase === "impact" ? snapSpring : smooth,
      )
      const sTarget = isPortrait ? 0.74 : isTablet ? 0.85 : 0.94
      root.scale.setScalar(THREE.MathUtils.lerp(root.scale.x, sTarget, smooth))
    }

    // 2. Orientation (turns slightly 3/4 during Snap)
    const px = reduced || activeStoneId || snapPhase !== "idle" ? 0 : pointer.x * 0.12
    const py = reduced || activeStoneId || snapPhase !== "idle" ? 0 : pointer.y * 0.07
    const snapYaw = snapPhase === "cock" ? -0.46 : snapPhase === "impact" ? -0.55 : 0
    const snapPitch = snapPhase === "cock" ? 0.12 : snapPhase === "impact" ? -0.05 : 0
    const baseYaw = activeStoneId ? (isPortrait ? 0 : 0.2) : -0.12
    const basePitch = 0.05

    root.rotation.y = THREE.MathUtils.lerp(
      root.rotation.y,
      baseYaw + orbitRef.current.yaw + snapYaw + px,
      snapPhase !== "idle" ? cockSmooth : smooth,
    )
    root.rotation.x = THREE.MathUtils.lerp(
      root.rotation.x,
      basePitch + orbitRef.current.pitch + snapPitch - py,
      snapPhase !== "idle" ? cockSmooth : smooth,
    )

    // 3. Articulated 3-Joint Finger Curl & True Finger Snap
    FINGERS.forEach((f, idx) => {
      const pGrp = proxRefs.current[idx]
      const mGrp = midRefs.current[idx]
      const tGrp = tipRefs.current[idx]
      if (!pGrp || !mGrp || !tGrp) return

      const isTarget = activeStoneId === f.stoneId || hoveredStoneId === f.stoneId
      const breath = reduced ? 0 : Math.sin(clock.getElapsedTime() * 1.4 + idx * 0.7) * 0.022

      let [pTarget, mTarget, tTarget] = f.relaxedCurl
      let speed = smooth

      if (snapPhase === "cock") {
        speed = cockSmooth
        if (f.stoneId === "space") {
          pTarget = -0.62
          mTarget = -0.82
          tTarget = -0.45
        } else {
          pTarget = -0.98
          mTarget = -1.12
          tTarget = -0.8
        }
      } else if (snapPhase === "impact") {
        speed = snapSpring
        if (f.stoneId === "space") {
          pTarget = -1.26
          mTarget = -1.24
          tTarget = -0.82
        } else {
          pTarget = -1.02
          mTarget = -1.14
          tTarget = -0.82
        }
      } else if (isTarget) {
        pTarget = -0.04
        mTarget = -0.06
        tTarget = -0.04
      } else {
        pTarget += breath
        mTarget += breath * 0.8
      }

      pGrp.rotation.x = THREE.MathUtils.lerp(pGrp.rotation.x, pTarget, speed)
      mGrp.rotation.x = THREE.MathUtils.lerp(mGrp.rotation.x, mTarget, speed)
      tGrp.rotation.x = THREE.MathUtils.lerp(tGrp.rotation.x, tTarget, speed)
    })

    // 4. Thumb Articulation (seamless pivot from sculpted thenar bridge)
    if (thumbBaseRef.current && thumbTipRef.current) {
      const isTimeTarget = activeStoneId === "time" || hoveredStoneId === "time"
      let tbX = -0.14
      let tbY = -0.22
      let tbZ = -0.56
      let ttX = -0.18
      let speed = smooth

      if (snapPhase === "cock") {
        speed = cockSmooth
        tbX = -0.64
        tbY = 0.56
        tbZ = -0.06
        ttX = -0.44
      } else if (snapPhase === "impact") {
        speed = snapSpring
        tbX = -0.04
        tbY = -0.46
        tbZ = -0.88
        ttX = -0.06
      } else if (isTimeTarget) {
        tbX = -0.05
        tbY = -0.28
        tbZ = -0.48
        ttX = -0.08
      }

      thumbBaseRef.current.rotation.x = THREE.MathUtils.lerp(thumbBaseRef.current.rotation.x, tbX, speed)
      thumbBaseRef.current.rotation.y = THREE.MathUtils.lerp(thumbBaseRef.current.rotation.y, tbY, speed)
      thumbBaseRef.current.rotation.z = THREE.MathUtils.lerp(thumbBaseRef.current.rotation.z, tbZ, speed)
      thumbTipRef.current.rotation.x = THREE.MathUtils.lerp(thumbTipRef.current.rotation.x, ttX, speed)
    }

    // 5. Soft Radial Shader Shockwaves on Snap Impact (feathered glow, zero harsh circles)
    if (shock1Ref.current && shock1MatRef.current && shock2Ref.current && shock2MatRef.current) {
      if (snapPhase === "impact" || snapPhase === "aftermath") {
        shockProgress.current = Math.min(1, shockProgress.current + dt * 1.1)
        shock1MatRef.current.uniforms.uProgress.value = shockProgress.current
        shock2MatRef.current.uniforms.uProgress.value = Math.max(0, shockProgress.current - 0.12)
        shock1Ref.current.visible = true
        shock2Ref.current.visible = shockProgress.current > 0.12
      } else {
        shockProgress.current = 0
        shock1Ref.current.visible = false
        shock2Ref.current.visible = false
      }
    }
  })

  return (
    <group ref={rootRef}>
      <Float
        speed={reduced || Boolean(activeStoneId) || snapPhase !== "idle" ? 0 : 1.15}
        rotationIntensity={0}
        floatIntensity={reduced || Boolean(activeStoneId) || snapPhase !== "idle" ? 0 : 0.08}
        floatingRange={[-0.03, 0.03]}
      >
        {/* === SCULPTED FLARED URU-GOLD FOREARM BRACER === */}
        <group position={[0, -1.16, 0]}>
          {/* Dark woven inner cuff liner */}
          <mesh position={[0, 0.02, 0]} scale={[1, 1, 0.72]}>
            <cylinderGeometry args={[0.62, 0.99, 1.9, 32, 1, true]} />
            <meshStandardMaterial
              map={meshTex.map}
              roughnessMap={meshTex.roughnessMap}
              bumpMap={meshTex.bumpMap}
              bumpScale={0.02}
              roughness={0.68}
              metalness={0.4}
              side={THREE.BackSide}
            />
          </mesh>

          {/* Sculpted Uru Bracer */}
          <mesh geometry={bracerGeo} rotation={[0, Math.PI, 0]} castShadow receiveShadow>
            <meshStandardMaterial
              map={bracerTex.map}
              roughnessMap={bracerTex.roughnessMap}
              bumpMap={bracerTex.bumpMap}
              bumpScale={0.034}
              roughness={0.34}
              metalness={0.88}
            />
          </mesh>

          {/* Bottom Rounded Cuff Lip Rim */}
          <mesh position={[0, -0.94, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.11, 0.83, 1]}>
            <torusGeometry args={[1, 0.045, 12, 48]} />
            <meshStandardMaterial color="#b98a3b" roughness={0.3} metalness={0.9} />
          </mesh>

          {/* Sculpted Wrist Collar Bridge overlapping smoothly into the Hand Base */}
          <mesh position={[0, 0.92, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.7, 0.52, 1]}>
            <torusGeometry args={[1, 0.075, 14, 36]} />
            <meshStandardMaterial color="#a67b32" roughness={0.32} metalness={0.88} />
          </mesh>
        </group>

        {/* === DORSAL HAND CARAPACE, RECESSED KNUCKLE STONES & MIND STONE === */}
        <group position={[0, 0.25, 0]}>
          {/* Dark chainmail-textured inner palm pad */}
          <mesh position={[0, -0.02, -0.17]} scale={[1.0, 0.92, 0.35]}>
            <sphereGeometry args={[0.72, 24, 20]} />
            <meshStandardMaterial
              map={meshTex.map}
              roughnessMap={meshTex.roughnessMap}
              bumpMap={meshTex.bumpMap}
              bumpScale={0.025}
              roughness={0.62}
              metalness={0.45}
            />
          </mesh>

          {/* Sculpted Uru-Gold Dorsal Hand Armor Carapace */}
          <mesh geometry={handGeo} position={[0, 0.05, 0.02]} castShadow receiveShadow>
            <meshStandardMaterial
              map={handTex.map}
              roughnessMap={handTex.roughnessMap}
              bumpMap={handTex.bumpMap}
              bumpScale={0.032}
              roughness={0.32}
              metalness={0.89}
            />
          </mesh>

          {/* Seamless Sculpted Muscular Thumb Saddle (Thenar) Bridge — eliminates wrist/thumb gap */}
          <mesh
            position={[0.58, -0.18, 0.06]}
            rotation={[0.08, -0.2, -0.58]}
            scale={[0.42, 0.46, 0.28]}
            castShadow
          >
            <sphereGeometry args={[1, 20, 16]} />
            <meshStandardMaterial
              map={fingerTex.map}
              roughnessMap={fingerTex.roughnessMap}
              bumpMap={fingerTex.bumpMap}
              bumpScale={0.025}
              roughness={0.32}
              metalness={0.88}
            />
          </mesh>

          {/* MIND STONE (Large Vertical Oval Center Back-of-Hand) */}
          <InfinityStoneGem
            stoneId="mind"
            position={[0, 0.03, 0.37]}
            scale={[0.17, 0.24, 0.11]}
            isMind
            dragMovedRef={dragMovedRef}
          />

          {/* 4 RECESSED KNUCKLE STONES (Soul, Reality, Space, Power) */}
          {KNUCKLE_STONES.map((ks) => (
            <InfinityStoneGem
              key={ks.id}
              stoneId={ks.id}
              position={ks.pos}
              rotation={ks.rot}
              scale={[0.095, 0.135, 0.068]}
              dragMovedRef={dragMovedRef}
            />
          ))}

          {/* === 4 CLOSE-PACKED ROUNDED ARTICULATED FINGERS === */}
          {FINGERS.map((f, idx) => (
            <group
              key={f.stoneId}
              ref={(el) => {
                proxRefs.current[idx] = el
              }}
              position={[f.x, f.baseY, f.baseZ]}
              rotation={[f.relaxedCurl[0], 0, f.splayZ]}
            >
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[f.radius * 0.88, f.radius * 0.88, f.radius * 1.6, 16]} />
                <meshStandardMaterial color="#3b2612" roughness={0.62} metalness={0.55} />
              </mesh>

              <mesh position={[0, 0.23 * f.lengthScale, 0]} castShadow>
                <cylinderGeometry
                  args={[f.radius * 0.94, f.radius * 1.04, 0.44 * f.lengthScale, 20]}
                />
                <meshStandardMaterial
                  map={fingerTex.map}
                  roughnessMap={fingerTex.roughnessMap}
                  bumpMap={fingerTex.bumpMap}
                  bumpScale={0.025}
                  roughness={0.32}
                  metalness={0.88}
                />
              </mesh>

              <group
                ref={(el) => {
                  midRefs.current[idx] = el
                }}
                position={[0, 0.47 * f.lengthScale, 0]}
                rotation={[f.relaxedCurl[1], 0, 0]}
              >
                <mesh rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[f.radius * 0.82, f.radius * 0.82, f.radius * 1.5, 16]} />
                  <meshStandardMaterial color="#3b2612" roughness={0.62} metalness={0.55} />
                </mesh>

                <mesh position={[0, 0.19 * f.lengthScale, 0]} castShadow>
                  <cylinderGeometry
                    args={[f.radius * 0.84, f.radius * 0.94, 0.36 * f.lengthScale, 20]}
                  />
                  <meshStandardMaterial
                    map={fingerTex.map}
                    roughnessMap={fingerTex.roughnessMap}
                    bumpMap={fingerTex.bumpMap}
                    bumpScale={0.024}
                    roughness={0.32}
                    metalness={0.88}
                  />
                </mesh>

                <group
                  ref={(el) => {
                    tipRefs.current[idx] = el
                  }}
                  position={[0, 0.39 * f.lengthScale, 0]}
                  rotation={[f.relaxedCurl[2], 0, 0]}
                >
                  <mesh rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry
                      args={[f.radius * 0.74, f.radius * 0.74, f.radius * 1.35, 14]}
                    />
                    <meshStandardMaterial color="#3b2612" roughness={0.62} metalness={0.55} />
                  </mesh>

                  <mesh position={[0, 0.13 * f.lengthScale, 0]} castShadow>
                    <cylinderGeometry
                      args={[f.radius * 0.7, f.radius * 0.83, 0.24 * f.lengthScale, 20]}
                    />
                    <meshStandardMaterial
                      map={fingerTex.map}
                      roughnessMap={fingerTex.roughnessMap}
                      bumpMap={fingerTex.bumpMap}
                      bumpScale={0.022}
                      roughness={0.3}
                      metalness={0.9}
                    />
                  </mesh>
                  <mesh
                    position={[0, 0.25 * f.lengthScale, 0]}
                    scale={[1, 1.15, 0.92]}
                    castShadow
                  >
                    <sphereGeometry args={[f.radius * 0.71, 16, 12]} />
                    <meshStandardMaterial
                      map={fingerTex.map}
                      roughnessMap={fingerTex.roughnessMap}
                      roughness={0.28}
                      metalness={0.9}
                    />
                  </mesh>
                </group>
              </group>
            </group>
          ))}

          {/* === ARTICULATED THUMB + TIME STONE (Seamless junction) === */}
          <group
            ref={thumbBaseRef}
            position={[0.66, -0.14, 0.08]}
            rotation={[-0.14, -0.22, -0.56]}
          >
            <mesh position={[0, 0.18, 0]} scale={[1.05, 1.0, 0.86]} castShadow>
              <cylinderGeometry args={[0.21, 0.27, 0.54, 22]} />
              <meshStandardMaterial
                map={fingerTex.map}
                roughnessMap={fingerTex.roughnessMap}
                bumpMap={fingerTex.bumpMap}
                bumpScale={0.026}
                roughness={0.32}
                metalness={0.88}
              />
            </mesh>

            {/* TIME STONE Socket recessed flush on outer lower thumb knuckle */}
            <InfinityStoneGem
              stoneId="time"
              position={[0.16, 0.14, 0.17]}
              rotation={[0.04, 0.62, -0.1]}
              scale={[0.092, 0.13, 0.065]}
              dragMovedRef={dragMovedRef}
            />

            {/* Distal Thumb Phalanx */}
            <group ref={thumbTipRef} position={[0, 0.46, 0]} rotation={[-0.18, 0, 0.14]}>
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.155, 0.155, 0.3, 16]} />
                <meshStandardMaterial color="#3b2612" roughness={0.62} metalness={0.55} />
              </mesh>
              <mesh position={[0, 0.18, 0]} scale={[1.0, 1.0, 0.88]} castShadow>
                <cylinderGeometry args={[0.145, 0.185, 0.34, 20]} />
                <meshStandardMaterial
                  map={fingerTex.map}
                  roughnessMap={fingerTex.roughnessMap}
                  bumpMap={fingerTex.bumpMap}
                  bumpScale={0.022}
                  roughness={0.3}
                  metalness={0.9}
                />
              </mesh>
              <mesh position={[0, 0.35, 0]} scale={[1.0, 1.12, 0.88]} castShadow>
                <sphereGeometry args={[0.145, 16, 12]} />
                <meshStandardMaterial
                  map={fingerTex.map}
                  roughnessMap={fingerTex.roughnessMap}
                  roughness={0.28}
                  metalness={0.9}
                />
              </mesh>
            </group>
          </group>
        </group>

        {/* Feathered Shader Shockwave Planes on Snap Impact (replaces hard bullseye rings) */}
        <mesh ref={shock1Ref} position={[0.08, 0.42, 0.35]} visible={false}>
          <planeGeometry args={[9, 9]} />
          <shaderMaterial
            ref={shock1MatRef}
            vertexShader={SHOCK_VERT}
            fragmentShader={SHOCK_FRAG}
            uniforms={{
              uProgress: { value: 0 },
              uColor: { value: new THREE.Color("#fde047") },
            }}
            transparent
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh
          ref={shock2Ref}
          position={[0.08, 0.42, 0.32]}
          rotation={[0.3, 0.25, 0]}
          visible={false}
        >
          <planeGeometry args={[8.2, 8.2]} />
          <shaderMaterial
            ref={shock2MatRef}
            vertexShader={SHOCK_VERT}
            fragmentShader={SHOCK_FRAG}
            uniforms={{
              uProgress: { value: 0 },
              uColor: { value: new THREE.Color("#c084fc") },
            }}
            transparent
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      </Float>
    </group>
  )
}
