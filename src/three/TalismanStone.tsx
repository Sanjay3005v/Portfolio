import { useMemo, useRef, type MutableRefObject } from "react"
import { useFrame } from "@react-three/fiber"
import { Float, Outlines } from "@react-three/drei"
import { useReducedMotion } from "framer-motion"
import * as THREE from "three"
import type { PortfolioNodeSpec } from "../data/zodiac"
import { useVaultStore } from "../store/useVaultStore"
import { createOctagonMedallionGeometry } from "./svgEmblem"
import { getTalismanTextureBundle } from "./talismanTexture"
import { getCarvedStoneTextures } from "./toonMaterials"

interface TalismanStoneProps {
  spec: PortfolioNodeSpec
  index: number
  isMobile: boolean
  orbitAngleRef: MutableRefObject<number>
}

export function TalismanStone({
  spec,
  index,
  isMobile,
  orbitAngleRef,
}: TalismanStoneProps) {
  const reduced = useReducedMotion()
  const rootRef = useRef<THREE.Group>(null)
  const stoneSpinRef = useRef<THREE.Group>(null)
  const faceMatRef = useRef<THREE.MeshStandardMaterial>(null)
  const rimMatRef = useRef<THREE.MeshStandardMaterial>(null)

  const activeId = useVaultStore((s) => s.activeId)
  const hoveredId = useVaultStore((s) => s.hoveredId)
  const focusedIndex = useVaultStore((s) => s.focusedIndex)
  const setHoveredId = useVaultStore((s) => s.setHoveredId)
  const openSection = useVaultStore((s) => s.openSection)

  const isThisActive = activeId === spec.id
  const isOtherActive = Boolean(activeId && activeId !== spec.id)
  const isHovered = hoveredId === spec.id && !activeId
  const isFocused = focusedIndex === index && !activeId
  const highlighted = isThisActive || isHovered || isFocused

  const medallionGeo = useMemo(() => createOctagonMedallionGeometry(), [])
  const stoneTex = useMemo(() => getCarvedStoneTextures(), [])
  const talismanTex = useMemo(() => getTalismanTextureBundle(spec.imageUrl), [spec.imageUrl])

  useFrame(({ pointer, clock }, dt) => {
    const grp = rootRef.current
    const spin = stoneSpinRef.current
    if (!grp || !spin) return

    const smooth = reduced ? 1 : 1 - Math.exp(-9 * dt)

    if (isThisActive) {
      // Glide cleanly forward right in front of the viewer beside the portfolio card
      const tx = isMobile ? 0 : -1.85
      const ty = isMobile ? 0.55 : 0.62
      const tz = isMobile ? 5.3 : 5.0
      grp.position.x = THREE.MathUtils.lerp(grp.position.x, tx, smooth)
      grp.position.y = THREE.MathUtils.lerp(grp.position.y, ty, smooth)
      grp.position.z = THREE.MathUtils.lerp(grp.position.z, tz, smooth)

      const sTarget = isMobile ? 1.05 : 1.24
      grp.scale.x = THREE.MathUtils.lerp(grp.scale.x, sTarget, smooth)
      grp.scale.y = grp.scale.x
      grp.scale.z = grp.scale.x

      // Subtle turn showing 3D stone bevel edge toward camera
      const targetYaw = isMobile ? 0 : 0.16 + pointer.x * 0.12
      const targetPitch = -0.1 - pointer.y * 0.1
      spin.rotation.y = THREE.MathUtils.lerp(spin.rotation.y, targetYaw, smooth)
      spin.rotation.x = THREE.MathUtils.lerp(spin.rotation.x, targetPitch, smooth)
    } else {
      // Revolve cleanly along a single tilted horizontal circle around the temple courtyard
      const theta = (index / 12) * Math.PI * 2 + orbitAngleRef.current
      const radiusX = isMobile ? 4.2 : 5.05
      const radiusZ = isMobile ? 4.0 : 4.75

      const cx = Math.sin(theta) * radiusX
      const cy = -0.08 - Math.cos(theta) * 0.92
      const cz = Math.cos(theta) * radiusZ - (isOtherActive ? 1.6 : 0)

      grp.position.x = THREE.MathUtils.lerp(grp.position.x, cx, smooth)
      grp.position.y = THREE.MathUtils.lerp(grp.position.y, cy, smooth)
      grp.position.z = THREE.MathUtils.lerp(grp.position.z, cz, smooth)

      const sTarget = isOtherActive ? 0.8 : highlighted ? 1.12 : 1.0
      grp.scale.x = THREE.MathUtils.lerp(grp.scale.x, sTarget, smooth)
      grp.scale.y = grp.scale.x
      grp.scale.z = grp.scale.x

      // Gently angle toward the front viewer while showing real 3D bevel depth around the ring
      const faceYaw = -Math.sin(theta) * 0.28 + (isHovered && !reduced ? pointer.x * 0.2 : 0)
      const facePitch = -0.06 + (isHovered && !reduced ? -pointer.y * 0.16 : Math.sin(clock.getElapsedTime() * 1.3 + index) * 0.04)
      spin.rotation.y = THREE.MathUtils.lerp(spin.rotation.y, faceYaw, smooth)
      spin.rotation.x = THREE.MathUtils.lerp(spin.rotation.x, facePitch, smooth)
    }

    // Subtle matte lightness lift on hover/active with zero neon glow aura
    if (faceMatRef.current) {
      const targetGlow = isThisActive ? 0.1 : isHovered ? 0.07 : 0
      faceMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        faceMatRef.current.emissiveIntensity,
        targetGlow,
        smooth,
      )
    }
    if (rimMatRef.current) {
      const rimColorTarget = highlighted ? 0.08 : 0
      rimMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        rimMatRef.current.emissiveIntensity,
        rimColorTarget,
        smooth,
      )
    }
  })

  return (
    <group ref={rootRef}>
      <Float
        speed={reduced || isThisActive ? 0 : 1.2 + (index % 3) * 0.2}
        rotationIntensity={0}
        floatIntensity={reduced || isThisActive ? 0 : 0.18}
        floatingRange={[-0.08, 0.08]}
      >
        <group
          ref={stoneSpinRef}
          onPointerOver={(e) => {
            e.stopPropagation()
            if (!activeId) {
              setHoveredId(spec.id)
              document.body.style.cursor = "pointer"
            }
          }}
          onPointerOut={() => {
            if (hoveredId === spec.id) setHoveredId(null)
            document.body.style.cursor = "auto"
          }}
          onClick={(e) => {
            e.stopPropagation()
            document.body.style.cursor = "auto"
            openSection(spec.id)
          }}
        >
          {/* Plain Cel-Shaded 3D Octagonal Stone Medallion — zero neon aura */}
          <mesh geometry={medallionGeo} castShadow receiveShadow>
            <meshStandardMaterial
              ref={faceMatRef}
              attach="material-0"
              map={talismanTex.map}
              bumpMap={talismanTex.bumpMap}
              bumpScale={0.038}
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
              emissive="#ffffff"
              emissiveIntensity={0}
              roughness={0.68}
              metalness={0.08}
            />
            <Outlines thickness={0.036} color="#101218" />
          </mesh>
        </group>
      </Float>
    </group>
  )
}
