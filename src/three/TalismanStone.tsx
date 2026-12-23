import { useEffect, useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { Float, Html, Outlines } from "@react-three/drei"
import { useReducedMotion } from "framer-motion"
import * as THREE from "three"
import gsap from "gsap"
import type { ZodiacSpec } from "../data/zodiac"
import { useVaultStore } from "../store/useVaultStore"
import { createOctagonMedallionGeometry } from "./svgEmblem"
import { getTalismanTextureBundle } from "./talismanTexture"
import { getCarvedStoneTextures } from "./toonMaterials"
import { PowerStage } from "../powers/PowerStage"
import type { PowerHandle } from "../powers/types"
import { playSfx } from "../utils/sound"

interface TalismanStoneProps {
  spec: ZodiacSpec
  index: number
  basePosition: [number, number, number]
  onSelect: (spec: ZodiacSpec) => void
}

export function TalismanStone({
  spec,
  index,
  basePosition,
  onSelect,
}: TalismanStoneProps) {
  const reduced = useReducedMotion()
  const rootRef = useRef<THREE.Group>(null)
  const stoneSpinRef = useRef<THREE.Group>(null)
  const cracksRef = useRef<THREE.Mesh>(null)
  const faceMatRef = useRef<THREE.MeshStandardMaterial>(null)
  const rimMatRef = useRef<THREE.MeshStandardMaterial>(null)
  const powerRef = useRef<PowerHandle>(null)
  const beamRef = useRef<THREE.Mesh>(null)

  const phase = useVaultStore((s) => s.phase)
  const activeId = useVaultStore((s) => s.activeId)
  const triggerId = useVaultStore((s) => s.triggerId)
  const clearTrigger = useVaultStore((s) => s.clearTrigger)
  const hoveredId = useVaultStore((s) => s.hoveredId)
  const focusedIndex = useVaultStore((s) => s.focusedIndex)
  const unlocked = useVaultStore((s) => s.unlocked)
  const finaleActive = useVaultStore((s) => s.finaleActive)
  const setHoveredId = useVaultStore((s) => s.setHoveredId)
  const setFocusedIndex = useVaultStore((s) => s.setFocusedIndex)
  const setPhase = useVaultStore((s) => s.setPhase)
  const setActiveId = useVaultStore((s) => s.setActiveId)
  const markUnlocked = useVaultStore((s) => s.markUnlocked)
  const triggerScreenOverlay = useVaultStore((s) => s.triggerScreenOverlay)
  const pulseShake = useVaultStore((s) => s.pulseShake)

  const isThisActive = activeId === spec.id
  const isOtherActive = Boolean(activeId && activeId !== spec.id)
  const isHovered = hoveredId === spec.id
  const isFocused = focusedIndex === index && phase === "idle"
  const isUnlocked = unlocked.includes(spec.id)
  const highlighted = isThisActive || isHovered || isFocused

  // Thick beveled octagon tablet geometry & synchronized bump/emissive maps
  const medallionGeo = useMemo(() => createOctagonMedallionGeometry(), [])
  const stoneTex = useMemo(() => getCarvedStoneTextures(), [])
  const talismanTex = useMemo(() => getTalismanTextureBundle(spec.imageUrl), [spec.imageUrl])

  // Slight inward angle so peripheral stones show off their 3D beveled stone edge
  const restYaw = useMemo(() => -Math.atan2(basePosition[0], 12) * 0.65, [basePosition])

  // Intro rise entrance when `phase === "intro"`
  useEffect(() => {
    const grp = rootRef.current
    if (!grp) return
    if (phase === "intro" && !reduced) {
      grp.position.set(basePosition[0], basePosition[1] - 5.5, basePosition[2])
      grp.scale.setScalar(0.35)
      gsap.to(grp.position, {
        y: basePosition[1],
        duration: 0.72,
        delay: 0.45 + index * 0.14,
        ease: "back.out(1.6)",
      })
      gsap.to(grp.scale, {
        x: 1,
        y: 1,
        z: 1,
        duration: 0.68,
        delay: 0.45 + index * 0.14,
        ease: "back.out(1.6)",
      })
    } else if (phase === "idle" && !activeId) {
      grp.position.set(basePosition[0], basePosition[1], basePosition[2])
    }
  }, [phase, activeId, basePosition, index, reduced])

  // Dim & drift back when another stone is inspected
  useEffect(() => {
    const grp = rootRef.current
    if (!grp || isThisActive) return
    if (isOtherActive) {
      gsap.to(grp.position, {
        x: basePosition[0] * 1.25,
        y: basePosition[1] - 0.5,
        z: basePosition[2] - 2.6,
        duration: 0.55,
        ease: "power2.out",
      })
      gsap.to(grp.scale, { x: 0.72, y: 0.72, z: 0.72, duration: 0.45 })
    } else if (phase === "idle") {
      gsap.to(grp.position, {
        x: basePosition[0],
        y: basePosition[1],
        z: basePosition[2],
        duration: 0.6,
        ease: "back.out(1.3)",
      })
      gsap.to(grp.scale, { x: 1, y: 1, z: 1, duration: 0.5 })
    }
  }, [isOtherActive, isThisActive, phase, basePosition])

  // Reverse sequence when closing active scroll
  useEffect(() => {
    if (!isThisActive || phase !== "returning") return
    const grp = rootRef.current
    const spin = stoneSpinRef.current
    const cracks = cracksRef.current
    if (!grp || !spin) return

    playSfx("whoosh", 0.35)
    const tl = gsap.timeline({
      onComplete: () => {
        setActiveId(null)
        setPhase("idle")
      },
    })
    if (cracks) {
      tl.to(cracks.material as THREE.MeshBasicMaterial, { opacity: 0, duration: 0.2 }, 0)
    }
    tl.to(spin.rotation, { y: restYaw, x: 0, duration: 0.45, ease: "power2.out" }, 0)
    tl.to(
      grp.position,
      {
        x: basePosition[0],
        y: basePosition[1],
        z: basePosition[2],
        duration: 0.55,
        ease: "back.out(1.2)",
      },
      0,
    )
    tl.to(grp.scale, { x: 1, y: 1, z: 1, duration: 0.5 }, 0)
  }, [phase, isThisActive, basePosition, restYaw, setActiveId, setPhase])

  // Hover 3D tilt, emissive relief boost & Unlock-All Finale spin
  useFrame(({ clock, pointer }, dt) => {
    const spin = stoneSpinRef.current
    if (!spin) return

    const lerpRate = Math.min(1, dt * 7)
    const targetFaceGlow = isThisActive ? 1.5 : highlighted ? 0.92 : isUnlocked ? 0.36 : 0.16
    const targetRimGlow = isThisActive ? 0.52 : highlighted ? 0.24 : isUnlocked ? 0.1 : 0.04
    if (faceMatRef.current) {
      faceMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        faceMatRef.current.emissiveIntensity,
        targetFaceGlow,
        lerpRate,
      )
    }
    if (rimMatRef.current) {
      rimMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        rimMatRef.current.emissiveIntensity,
        targetRimGlow,
        lerpRate,
      )
    }

    if (finaleActive && beamRef.current) {
      spin.rotation.y += dt * 3.8
      beamRef.current.visible = true
      const bMat = beamRef.current.material as THREE.MeshBasicMaterial
      bMat.opacity = 0.65 + Math.sin(clock.getElapsedTime() * 8 + index) * 0.25
    } else if (beamRef.current) {
      beamRef.current.visible = false
    }

    if (phase === "idle" && !activeId) {
      const idleRock = Math.sin(clock.getElapsedTime() * 1.4 + index * 0.8) * 0.12
      const targetRotY = highlighted
        ? restYaw + pointer.x * 0.26 + Math.sin(clock.getElapsedTime() * 2.1) * 0.16
        : restYaw + idleRock
      const targetRotX = highlighted && !reduced ? -pointer.y * 0.18 : 0

      spin.rotation.y = THREE.MathUtils.lerp(spin.rotation.y, targetRotY, Math.min(1, dt * 6))
      spin.rotation.x = THREE.MathUtils.lerp(spin.rotation.x, targetRotX, Math.min(1, dt * 6))

      const targetScale = highlighted ? 1.14 : 1
      spin.scale.x = THREE.MathUtils.lerp(spin.scale.x, targetScale, Math.min(1, dt * 10))
      spin.scale.y = spin.scale.x
      spin.scale.z = spin.scale.x
    }
  })

  // Keyboard Enter / Mobile carousel programmatic activation
  useEffect(() => {
    if (triggerId === spec.id && phase === "idle" && !activeId) {
      clearTrigger()
      void handleClick()
    }
  })

  async function handleClick() {
    if (phase !== "idle" || activeId) return
    const grp = rootRef.current
    const spin = stoneSpinRef.current
    const cracks = cracksRef.current
    if (!grp || !spin) return

    setPhase("animating")
    setActiveId(spec.id)
    setFocusedIndex(index)
    onSelect(spec)

    if (reduced) {
      markUnlocked(spec.id)
      setPhase("open")
      return
    }

    playSfx("whoosh", 0.48)

    // 1. Fly stone to showcase center + anticipation squash & stretch + 3D flip spin + glow rim
    await new Promise<void>((resolve) => {
      const tl = gsap.timeline({ onComplete: resolve })
      tl.to(spin.scale, { x: 1.24, y: 0.78, z: 1.18, duration: 0.14, ease: "power2.in" })
      tl.to(
        grp.position,
        { x: 0, y: 0.18, z: 2.35, duration: 0.55, ease: "back.out(1.4)" },
        ">",
      )
      tl.to(spin.scale, { x: 1.16, y: 1.22, z: 1.16, duration: 0.3, ease: "elastic.out(1, 0.55)" }, "<")
      tl.to(spin.scale, { x: 1.1, y: 1.1, z: 1.1, duration: 0.2 })
      tl.to(spin.rotation, { x: 0, y: Math.PI * 2, duration: 0.65, ease: "power2.inOut" }, "<")
      if (cracks) {
        tl.to(
          cracks.material as THREE.MeshBasicMaterial,
          { opacity: 0.92, duration: 0.25 },
          "-=0.25",
        )
      }
    })

    // 2. Camera pulse + crack flash + unleash lazy-loaded talisman power!
    pulseShake(0.28)
    if (powerRef.current) {
      await powerRef.current.play()
    }

    // 3. Ink-brush wipe transition & unroll the scroll!
    triggerScreenOverlay("ink", spec.accent, 520)
    await new Promise((r) => setTimeout(r, 220))
    markUnlocked(spec.id)
    setPhase("open")
  }

  return (
    <group ref={rootRef} position={basePosition}>
      <Float
        speed={reduced ? 0 : 1.7 + (index % 3) * 0.3}
        rotationIntensity={reduced || isThisActive ? 0 : 0.14}
        floatIntensity={reduced || isThisActive ? 0 : 0.34}
        floatingRange={[-0.14, 0.14]}
      >
        <group
          ref={stoneSpinRef}
          rotation={[0, restYaw, 0]}
          onPointerOver={(e) => {
            e.stopPropagation()
            if (phase === "idle") {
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
            void handleClick()
          }}
        >
          {/* Chunky Chamfered 3D Octagonal Stone Medallion with Relief Bump + Selective Glow */}
          <mesh geometry={medallionGeo} castShadow receiveShadow>
            <meshStandardMaterial
              ref={faceMatRef}
              attach="material-0"
              map={talismanTex.map}
              bumpMap={talismanTex.bumpMap}
              bumpScale={0.068}
              emissive="#ffffff"
              emissiveMap={talismanTex.emissiveMap}
              emissiveIntensity={0.16}
              roughness={0.62}
              metalness={0.08}
            />
            <meshStandardMaterial
              ref={rimMatRef}
              attach="material-1"
              color="#888e98"
              map={stoneTex.map}
              bumpMap={stoneTex.bumpMap}
              bumpScale={0.042}
              emissive={spec.accent}
              emissiveIntensity={0.05}
              roughness={0.54}
              metalness={0.16}
            />
            <Outlines thickness={0.036} color="#050814" />
          </mesh>

          {/* Glowing Carved Energy Halo Around Outer Bevel (ignites on activation) */}
          <mesh ref={cracksRef} position={[0, 0, 0.02]} rotation={[0, 0, Math.PI / 8]}>
            <ringGeometry args={[0.74, 0.86, 8]} />
            <meshBasicMaterial
              color={spec.accent}
              transparent
              opacity={isThisActive ? 0.85 : 0}
              side={THREE.DoubleSide}
              toneMapped={false}
            />
          </mesh>

          {/* Gold Unlocked Seal Ring Around Outer Edge */}
          {isUnlocked && (
            <mesh position={[0, 0, -0.02]} rotation={[0, 0, Math.PI / 8]}>
              <ringGeometry args={[0.77, 0.82, 8]} />
              <meshBasicMaterial
                color="#e2b857"
                transparent
                opacity={0.75}
                side={THREE.DoubleSide}
                toneMapped={false}
              />
            </mesh>
          )}

          {/* Hover / Keyboard-Focus Whisper Tooltip */}
          {(isHovered || isFocused) && phase === "idle" && !activeId && (
            <Html position={[0, -1.06, 0.25]} center distanceFactor={8} zIndexRange={[20, 0]}>
              <div className="pointer-events-none whitespace-nowrap rounded-xl border border-gold/55 bg-ink-void/95 px-3 py-1.5 text-center shadow-[0_12px_28px_-6px_rgba(12,18,44,0.85)] backdrop-blur-md">
                <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-gold">
                  {spec.hanzi} {spec.animal} · {spec.talismanName}
                </p>
                <p className="text-xs font-semibold text-parchment">{spec.sectionTitle}</p>
                <p className="mt-0.5 font-mono text-[9px] text-jade-bright">{spec.whisper}</p>
              </div>
            </Html>
          )}
        </group>

        {/* Lazy-Loaded Power Effect Stage */}
        <PowerStage
          ref={powerRef}
          id={spec.id}
          accent={spec.accent}
          stoneGroupRef={stoneSpinRef}
        />
      </Float>

      {/* Finale Sky Beam when all 12 stones are unlocked */}
      <mesh ref={beamRef} position={[0, 8, 0]} visible={false}>
        <cylinderGeometry args={[0.08, 0.28, 18, 10]} />
        <meshBasicMaterial color={spec.accent} transparent opacity={0.7} toneMapped={false} />
      </mesh>
    </group>
  )
}
