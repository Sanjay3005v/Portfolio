import { useEffect, useMemo, useRef, type MutableRefObject } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import { Float, Outlines } from "@react-three/drei"
import { useReducedMotion } from "framer-motion"
import * as THREE from "three"
import type { PortfolioNodeSpec } from "../data/zodiac"
import { useVaultStore } from "../store/useVaultStore"
import { createOctagonMedallionGeometry } from "./svgEmblem"
import { getTalismanTextureBundle } from "./talismanTexture"
import { getCarvedStoneTextures } from "./toonMaterials"
import { PigHeatVision, TalismanPowerEffects } from "./TalismanPowerEffects"

const AURA_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const AURA_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float glow = exp(-d * d * 4.2) * (1.0 - smoothstep(0.6, 1.0, d));
    gl_FragColor = vec4(uColor, glow * uOpacity);
  }
`

interface TalismanStoneProps {
  spec: PortfolioNodeSpec
  index: number
  isMobile: boolean
  orbitAngleRef: MutableRefObject<number>
  dragMovedRef: MutableRefObject<boolean>
  seismicShakeRef: MutableRefObject<number>
}

export function TalismanStone({
  spec,
  index,
  isMobile,
  orbitAngleRef,
  dragMovedRef,
  seismicShakeRef,
}: TalismanStoneProps) {
  const { size } = useThree()
  const reduced = useReducedMotion()
  const rootRef = useRef<THREE.Group>(null)
  const stoneSpinRef = useRef<THREE.Group>(null)
  const medallionMeshRef = useRef<THREE.Mesh>(null)
  const faceMatRef = useRef<THREE.MeshStandardMaterial>(null)
  const rimMatRef = useRef<THREE.MeshStandardMaterial>(null)
  const auraMatRef = useRef<THREE.ShaderMaterial>(null)

  const powerElapsedRef = useRef(-1)
  const lastPowerSeq = useRef(0)

  const activeId = useVaultStore((s) => s.activeId)
  const hoveredId = useVaultStore((s) => s.hoveredId)
  const focusedIndex = useVaultStore((s) => s.focusedIndex)
  const powerSeq = useVaultStore((s) => s.powerSeq)
  const alignAll = useVaultStore((s) => s.alignAll)
  const setHoveredId = useVaultStore((s) => s.setHoveredId)
  const openSection = useVaultStore((s) => s.openSection)
  const triggerActivePower = useVaultStore((s) => s.triggerActivePower)

  const isThisActive = activeId === spec.id
  const isOtherActive = Boolean(activeId && activeId !== spec.id)
  const isHovered = hoveredId === spec.id && !activeId
  const isFocused = focusedIndex === index && !activeId
  const highlighted = isThisActive || isHovered || isFocused || (alignAll && !activeId)

  const medallionGeo = useMemo(() => createOctagonMedallionGeometry(), [])
  const stoneTex = useMemo(() => getCarvedStoneTextures(), [])
  const talismanTex = useMemo(() => getTalismanTextureBundle(spec.imageUrl), [spec.imageUrl])
  const accentColor = useMemo(() => new THREE.Color(spec.accent), [spec.accent])

  // Start canonical power animation timer whenever this medallion becomes active or re-triggered
  useEffect(() => {
    if (isThisActive && powerSeq !== lastPowerSeq.current) {
      lastPowerSeq.current = powerSeq
      powerElapsedRef.current = 0
      if (spec.id === "ox" && !reduced) {
        seismicShakeRef.current = 1.0
      }
    } else if (!isThisActive) {
      powerElapsedRef.current = -1
    }
  }, [isThisActive, powerSeq, spec.id, reduced, seismicShakeRef])

  useFrame(({ pointer, clock }, dt) => {
    const grp = rootRef.current
    const spin = stoneSpinRef.current
    if (!grp || !spin) return

    if (isThisActive && powerElapsedRef.current >= 0) {
      powerElapsedRef.current += dt
    }

    const pt = powerElapsedRef.current
    const smooth = reduced ? 1 : 1 - Math.exp(-8.5 * dt)
    const fastSmooth = reduced ? 1 : 1 - Math.exp(-18 * dt)
    const aspect = size.width / Math.max(size.height, 1)
    const isPortrait = aspect < 0.78
    const isTablet = aspect >= 0.78 && aspect < 1.15
    const useBottomSheetLayout = size.width < 1024

    let targetOpacity = 1.0
    let targetEmissive = isThisActive
      ? 0.1
      : alignAll && !activeId
        ? 0.24 + (reduced ? 0 : Math.sin(clock.getElapsedTime() * 3.2 + index * 0.52) * 0.08)
        : isHovered
          ? 0.08
          : isFocused
            ? 0.03
            : 0

    if (isThisActive) {
      let tx = useBottomSheetLayout ? 0 : isTablet ? -1.45 : -1.92
      let ty = useBottomSheetLayout ? (isPortrait ? 2.1 : 1.55) : 0.58
      let tz = useBottomSheetLayout ? (isPortrait ? 6.0 : 5.4) : 5.0

      const baseScale = isPortrait ? 0.92 : isTablet ? 1.04 : 1.24
      let sx = baseScale
      let sy = baseScale
      let sz = baseScale

      let targetYaw = isMobile ? 0 : 0.16 + pointer.x * 0.12
      let targetPitch = -0.08 - pointer.y * 0.1
      let posSpeed = smooth

      if (!reduced && pt >= 0) {
        // Brief iconic activation bright pulse (0.0s .. 0.45s)
        if (pt < 0.45) {
          targetEmissive += Math.sin((pt / 0.45) * Math.PI) * 0.45
        }

        // Per-talisman canonical power motion
        if (spec.id === "snake") {
          // SNAKE: Power of Invisibility — activation flash -> fades unseen into thin air -> shimmers back
          if (pt >= 0.18 && pt < 0.75) {
            const p = (pt - 0.18) / 0.57
            targetOpacity = 1.0 - p * 0.96
          } else if (pt >= 0.75 && pt < 2.35) {
            targetOpacity = 0.04 + Math.sin((pt - 0.75) * 8.0) * 0.015
          } else if (pt >= 2.35 && pt < 3.05) {
            const p = (pt - 2.35) / 0.7
            targetOpacity = 0.04 + p * 0.96
          }
        } else if (spec.id === "tiger") {
          // TIGER: Balance — dim center slightly while Yin & Yang split left/right
          if (pt > 0.12 && pt < 1.75) {
            const env = Math.sin(((pt - 0.12) / 1.63) * Math.PI)
            targetOpacity = 1.0 - env * 0.72
          }
        } else if (spec.id === "rabbit") {
          // RABBIT: Super Speed — snaps instantly to target
          posSpeed = fastSmooth
        } else if (spec.id === "rooster") {
          // ROOSTER: Levitation — floats weightlessly upward
          if (pt < 2.6) {
            const env = Math.sin((pt / 2.6) * Math.PI)
            ty += env * 0.36
            targetPitch -= env * 0.1
          }
        } else if (spec.id === "rat") {
          // RAT: Animation — springs to life with playful living bounce
          if (pt > 0.15 && pt < 1.8) {
            const env = 1 - (pt - 0.15) / 1.65
            const hop = Math.abs(Math.sin((pt - 0.15) * 9.5)) * env
            ty += hop * 0.18
            sx = baseScale * (1 + hop * 0.06)
            sy = baseScale * (1 - hop * 0.05)
            targetYaw += Math.sin((pt - 0.15) * 8.0) * 0.16 * env
          }
        } else if (spec.id === "monkey") {
          // MONKEY: Shapeshifting — quick spin-morph squish inside smoke puff
          if (pt > 0.1 && pt < 1.05) {
            const p = (pt - 0.1) / 0.95
            targetYaw += (1 - Math.pow(1 - p, 3)) * Math.PI * 2
            const sq = Math.sin(p * Math.PI)
            sx = baseScale * (1 + sq * 0.14)
            sy = baseScale * (1 - sq * 0.12)
          }
        } else if (spec.id === "ox") {
          // OX: Super Strength — heavy punch-forward impact
          if (pt > 0.08 && pt < 0.55) {
            const punch = Math.sin(((pt - 0.08) / 0.47) * Math.PI)
            tz += punch * 0.45
          }
        } else if (spec.id === "horse") {
          // HORSE: Healing — warm serene luminous wash
          if (pt < 1.4) {
            targetEmissive += Math.sin((pt / 1.4) * Math.PI) * 0.38
          }
        } else if (spec.id === "dog") {
          // DOG: Immortality — warm golden resilience glint
          if (pt < 1.4) {
            targetEmissive += Math.sin((pt / 1.4) * Math.PI) * 0.32
          }
        } else if (spec.id === "dragon" && pt < 1.1) {
          targetEmissive += Math.sin((pt / 1.1) * Math.PI) * 0.42
        } else if (spec.id === "pig" && pt > 0.08 && pt < 1.6) {
          // PIG: Heat Vision — focused aim tilt & warm optical glow while firing
          const env = Math.sin(((pt - 0.08) / 1.52) * Math.PI)
          targetPitch -= env * 0.08
          targetEmissive += env * 0.26
        }
      }

      grp.position.x = THREE.MathUtils.lerp(grp.position.x, tx, posSpeed)
      grp.position.y = THREE.MathUtils.lerp(grp.position.y, ty, posSpeed)
      grp.position.z = THREE.MathUtils.lerp(grp.position.z, tz, posSpeed)

      grp.scale.x = THREE.MathUtils.lerp(grp.scale.x, sx, smooth)
      grp.scale.y = THREE.MathUtils.lerp(grp.scale.y, sy, smooth)
      grp.scale.z = THREE.MathUtils.lerp(grp.scale.z, sz, smooth)

      spin.rotation.y = THREE.MathUtils.lerp(spin.rotation.y, targetYaw, smooth)
      spin.rotation.x = THREE.MathUtils.lerp(spin.rotation.x, targetPitch, smooth)
    } else {
      const theta = (index / 12) * Math.PI * 2 + orbitAngleRef.current
      const radiusX = isPortrait ? 2.25 : isTablet ? 3.8 : 5.05
      const radiusZ = isPortrait ? 3.2 : isTablet ? 4.1 : 4.75
      const centerY = isPortrait ? 0.72 : 0.44
      const tiltY = isPortrait ? 0.85 : 0.72

      const cx = Math.sin(theta) * radiusX
      const cy = centerY - Math.cos(theta) * tiltY
      const cz = Math.cos(theta) * radiusZ - (isOtherActive ? 1.8 : 0)

      grp.position.x = THREE.MathUtils.lerp(grp.position.x, cx, smooth)
      grp.position.y = THREE.MathUtils.lerp(grp.position.y, cy, smooth)
      grp.position.z = THREE.MathUtils.lerp(grp.position.z, cz, smooth)

      const baseScale = isPortrait ? 0.76 : isTablet ? 0.9 : 1.0
      const sTarget = isOtherActive
        ? baseScale * 0.74
        : isHovered
          ? baseScale * 1.15
          : isFocused
            ? baseScale * 1.1
            : baseScale
      grp.scale.setScalar(THREE.MathUtils.lerp(grp.scale.x, sTarget, smooth))

      const faceYaw = -Math.sin(theta) * 0.28 + (isHovered && !reduced ? pointer.x * 0.24 : 0)
      const facePitch =
        -0.06 +
        (isHovered && !reduced
          ? -pointer.y * 0.18
          : Math.sin(clock.getElapsedTime() * 1.3 + index) * 0.04)
      spin.rotation.y = THREE.MathUtils.lerp(spin.rotation.y, faceYaw, smooth)
      spin.rotation.x = THREE.MathUtils.lerp(spin.rotation.x, facePitch, smooth)
    }

    if (faceMatRef.current) {
      faceMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        faceMatRef.current.emissiveIntensity,
        targetEmissive,
        smooth,
      )
      const nextOp = THREE.MathUtils.lerp(faceMatRef.current.opacity, targetOpacity, smooth * 1.35)
      faceMatRef.current.opacity = nextOp
      faceMatRef.current.depthWrite = nextOp > 0.85
    }
    if (rimMatRef.current) {
      const rimColorTarget = highlighted ? 0.08 : 0
      rimMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        rimMatRef.current.emissiveIntensity,
        rimColorTarget,
        smooth,
      )
      const nextRimOp = THREE.MathUtils.lerp(rimMatRef.current.opacity, targetOpacity, smooth * 1.35)
      rimMatRef.current.opacity = nextRimOp
      rimMatRef.current.depthWrite = nextRimOp > 0.85
    }
    if (medallionMeshRef.current) {
      const meshOp = faceMatRef.current ? faceMatRef.current.opacity : targetOpacity
      for (const child of medallionMeshRef.current.children) {
        child.visible = meshOp > 0.28
        const cm = (child as THREE.Mesh).material as THREE.ShaderMaterial | THREE.Material | undefined
        if (cm && "uniforms" in cm && cm.uniforms?.uOpacity) {
          cm.uniforms.uOpacity.value = meshOp
        }
      }
    }
    if (auraMatRef.current) {
      const auraTarget = isThisActive
        ? targetOpacity * 0.3
        : isHovered
          ? 0.26
          : isFocused
            ? 0.16
            : 0
      auraMatRef.current.uniforms.uOpacity.value = THREE.MathUtils.lerp(
        auraMatRef.current.uniforms.uOpacity.value,
        auraTarget,
        smooth,
      )
    }
  })

  return (
    <group ref={rootRef}>
      <Float
        speed={reduced || isThisActive ? 0 : 1.2 + (index % 3) * 0.2}
        rotationIntensity={0}
        floatIntensity={reduced || isThisActive ? 0 : 0.16}
        floatingRange={[-0.07, 0.07]}
      >
        {/* Subtle feathered accent aura behind focused/active medallion */}
        <mesh position={[0, 0, -0.26]}>
          <planeGeometry args={[2.5, 2.5]} />
          <shaderMaterial
            ref={auraMatRef}
            vertexShader={AURA_VERT}
            fragmentShader={AURA_FRAG}
            uniforms={{
              uColor: { value: accentColor },
              uOpacity: { value: 0 },
            }}
            transparent
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Canonical Talisman Power VFX + Iconic Activation Starburst */}
        <TalismanPowerEffects
          id={spec.id}
          accent={spec.accent}
          geometry={medallionGeo}
          talismanMap={talismanTex.map}
          powerElapsedRef={powerElapsedRef}
          isThisActive={isThisActive}
        />

        <group
          ref={stoneSpinRef}
          onPointerOver={(e) => {
            e.stopPropagation()
            if (!activeId) {
              setHoveredId(spec.id)
              document.body.style.cursor = "pointer"
            } else if (isThisActive) {
              document.body.style.cursor = "pointer"
            }
          }}
          onPointerOut={() => {
            if (hoveredId === spec.id) setHoveredId(null)
            document.body.style.cursor = "auto"
          }}
          onClick={(e) => {
            e.stopPropagation()
            if (dragMovedRef.current) return
            document.body.style.cursor = "auto"
            if (isThisActive) {
              triggerActivePower()
            } else {
              openSection(spec.id)
            }
          }}
        >
          <mesh ref={medallionMeshRef} geometry={medallionGeo} castShadow receiveShadow>
            <meshStandardMaterial
              ref={faceMatRef}
              attach="material-0"
              map={talismanTex.map}
              bumpMap={talismanTex.bumpMap}
              bumpScale={0.038}
              transparent={spec.id === "snake" || spec.id === "tiger"}
              emissive="#ffffff"
              emissiveIntensity={0}
              roughness={0.72}
              metalness={0.04}
            />
            <meshStandardMaterial
              ref={rimMatRef}
              attach="material-1"
              color="#9ca0a8"
              map={stoneTex.map}
              bumpMap={stoneTex.bumpMap}
              bumpScale={0.028}
              transparent={spec.id === "snake" || spec.id === "tiger"}
              emissive="#ffffff"
              emissiveIntensity={0}
              roughness={0.68}
              metalness={0.08}
            />
            <Outlines thickness={0.036} color="#101218" />
          </mesh>
          {spec.id === "pig" && (
            <PigHeatVision powerElapsedRef={powerElapsedRef} isThisActive={isThisActive} />
          )}
        </group>
      </Float>
    </group>
  )
}
