import { Suspense, useEffect, useMemo, useRef, useState } from "react"
import { useFrame } from "@react-three/fiber"
import { Float, Html, Outlines, useGLTF } from "@react-three/drei"
import { useReducedMotion } from "framer-motion"
import * as THREE from "three"
import gsap from "gsap"
import type { ZodiacSpec } from "../data/zodiac"
import { useVaultStore } from "../store/useVaultStore"
import { createCarvedStoneGeometry, loadExtrudedSvgEmblem } from "./svgEmblem"
import { getCarvedStoneTextures, getInkToonGradient } from "./toonMaterials"
import { PowerStage } from "../powers/PowerStage"
import type { PowerHandle } from "../powers/types"
import { playSfx } from "../utils/sound"

/**
 * Loads the CC0 3D animal .glb (Meshopt-compressed), clones & normalizes its bounds
 * so it sits harmoniously perched on the talisman shrine crest.
 */
function ZodiacSculptureCrest({
  url,
  accent,
  highlighted,
}: {
  url: string
  accent: string
  highlighted: boolean
}) {
  const { scene } = useGLTF(url, false, true)
  const { cloned, offset, normScale } = useMemo(() => {
    const copy = scene.clone()
    const box = new THREE.Box3().setFromObject(copy)
    const size = new THREE.Vector3()
    const center = new THREE.Vector3()
    box.getSize(size)
    box.getCenter(center)
    const maxDim = Math.max(size.x, size.y, size.z, 0.001)
    const s = 0.56 / maxDim
    return {
      cloned: copy,
      offset: [-center.x * s, -box.min.y * s, -center.z * s] as [number, number, number],
      normScale: s,
    }
  }, [scene])

  return (
    <group position={[0, 0.72, 0.04]}>
      <group position={offset} scale={normScale}>
        <primitive object={cloned} />
      </group>
      <pointLight
        position={[0, 0.25, 0.35]}
        color={accent}
        intensity={highlighted ? 1.8 : 0.45}
        distance={2.2}
      />
    </group>
  )
}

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
  const powerRef = useRef<PowerHandle>(null)
  const beamRef = useRef<THREE.Mesh>(null)

  const [emblemGeo, setEmblemGeo] = useState<THREE.BufferGeometry | null>(null)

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

  // Build beveled stone slab + load SVG ExtrudeGeometry silhouette
  const stoneGeo = useMemo(() => createCarvedStoneGeometry(spec.shape), [spec.shape])
  const toonMap = useMemo(() => getInkToonGradient(), [])
  const stoneTex = useMemo(() => getCarvedStoneTextures(), [])

  useEffect(() => {
    let alive = true
    void loadExtrudedSvgEmblem(spec.svgUrl).then((g) => {
      if (alive) setEmblemGeo(g)
    })
    return () => {
      alive = false
    }
  }, [spec.svgUrl])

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
    tl.to(spin.rotation, { y: 0, x: 0, duration: 0.45, ease: "power2.out" }, 0)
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
  }, [phase, isThisActive, basePosition, setActiveId, setPhase])

  // Hover & Unlock-All Finale subtle spin
  useFrame(({ clock }, dt) => {
    const spin = stoneSpinRef.current
    if (!spin) return
    if (finaleActive && beamRef.current) {
      spin.rotation.y += dt * 3.8
      beamRef.current.visible = true
      const bMat = beamRef.current.material as THREE.MeshBasicMaterial
      bMat.opacity = 0.65 + Math.sin(clock.getElapsedTime() * 8 + index) * 0.25
    } else if (beamRef.current) {
      beamRef.current.visible = false
    }

    if (phase === "idle" && !activeId) {
      const targetRotY = highlighted ? Math.sin(clock.getElapsedTime() * 2.2) * 0.24 : 0
      spin.rotation.y = THREE.MathUtils.lerp(spin.rotation.y, targetRotY, Math.min(1, dt * 6))
      const targetScale = highlighted ? 1.13 : 1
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

    // 1. Fly stone to showcase center + anticipation squash & stretch + spin + glow cracks
    await new Promise<void>((resolve) => {
      const tl = gsap.timeline({ onComplete: resolve })
      // Anticipation squash before launch
      tl.to(spin.scale, { x: 1.24, y: 0.78, z: 1.18, duration: 0.14, ease: "power2.in" })
      tl.to(
        grp.position,
        { x: 0, y: 0.18, z: 2.35, duration: 0.55, ease: "back.out(1.4)" },
        ">",
      )
      tl.to(spin.scale, { x: 1.15, y: 1.22, z: 1.15, duration: 0.3, ease: "elastic.out(1, 0.55)" }, "<")
      tl.to(spin.scale, { x: 1.1, y: 1.1, z: 1.1, duration: 0.2 })
      tl.to(spin.rotation, { y: Math.PI * 2, duration: 0.65, ease: "power2.inOut" }, "<")
      if (cracks) {
        tl.to(
          cracks.material as THREE.MeshBasicMaterial,
          { opacity: 0.95, duration: 0.25 },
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
        rotationIntensity={reduced || isThisActive ? 0 : 0.18}
        floatIntensity={reduced || isThisActive ? 0 : 0.36}
        floatingRange={[-0.14, 0.14]}
      >
        <group
          ref={stoneSpinRef}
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
          {/* Procedural Carved Beveled Stone Body + Poly Haven Slate + Cel Toon + Inked Outlines */}
          <mesh geometry={stoneGeo} castShadow receiveShadow>
            <meshToonMaterial
              color={highlighted ? "#3b476e" : "#252f4d"}
              map={stoneTex.map}
              gradientMap={toonMap}
              emissive={spec.accent}
              emissiveIntensity={isThisActive ? 0.32 : highlighted ? 0.18 : isUnlocked ? 0.08 : 0.02}
            />
            <Outlines thickness={0.045} color="#060916" />
          </mesh>

          {/* Glowing Etched Cracks Halo (ignites when spinning up) */}
          <mesh ref={cracksRef} position={[0, 0, 0.15]}>
            <ringGeometry args={[0.42, 0.64, spec.shape === "hex" ? 6 : 8]} />
            <meshBasicMaterial
              color={spec.accent}
              wireframe
              transparent
              opacity={isThisActive ? 0.85 : 0}
              toneMapped={false}
            />
          </mesh>

          {/* ExtrudeGeometry Glow Emblem Built From Real Game-Icons SVG Path */}
          {emblemGeo && (
            <mesh geometry={emblemGeo} position={[0, 0, 0.17]}>
              <meshStandardMaterial
                color={spec.accent}
                emissive={spec.accent}
                emissiveIntensity={highlighted ? 2.4 : isUnlocked ? 1.5 : 1.05}
                roughness={0.25}
                toneMapped={false}
              />
            </mesh>
          )}

          {/* Perched Real CC0 3D Animal Sculpture from OpenGameArt / Quaternius / Kenney */}
          <Suspense fallback={null}>
            <ZodiacSculptureCrest
              url={spec.modelUrl}
              accent={spec.accent}
              highlighted={highlighted}
            />
          </Suspense>

          {/* Subtle Jade / Gold Unlocked Seal Ring */}
          {isUnlocked && (
            <mesh position={[0, 0, -0.17]} rotation={[0, Math.PI, 0]}>
              <ringGeometry args={[0.56, 0.64, 24]} />
              <meshBasicMaterial color="#e2b857" toneMapped={false} />
            </mesh>
          )}

          {/* Hover / Keyboard-Focus Whisper Tooltip */}
          {(isHovered || isFocused) && phase === "idle" && !activeId && (
            <Html position={[0, -1.08, 0.25]} center distanceFactor={8} zIndexRange={[20, 0]}>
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
