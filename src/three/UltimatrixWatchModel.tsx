import { useEffect, useMemo, useRef, type MutableRefObject } from "react"
import { useFrame, type ThreeEvent } from "@react-three/fiber"
import { useGLTF } from "@react-three/drei"
import * as THREE from "three"
import type { OmnitrixPhase } from "../store/useOmnitrixStore"
import { getCoreCircuitTextures } from "./omnitrixTextures"

const ULTI_MODEL_URL = "/models/ultimatrix-omnitrix.glb"
export const ULT_MODEL_SCALE = 1.65
export const ULT_MODEL_Y = -0.78

let cachedToonGradient: THREE.DataTexture | null = null

/** 4-tone stepped NearestFilter gradient map matching Ben 10: Ultimate Alien cel-shading. */
function getToonGradientMap(): THREE.DataTexture {
  if (cachedToonGradient) return cachedToonGradient
  const data = new Uint8Array([
    82, 82, 82, 255,
    168, 168, 168, 255,
    220, 220, 220, 255,
    255, 255, 255, 255,
  ])
  const tex = new THREE.DataTexture(data, 4, 1, THREE.RGBAFormat)
  tex.minFilter = THREE.NearestFilter
  tex.magFilter = THREE.NearestFilter
  tex.generateMipmaps = false
  tex.needsUpdate = true
  cachedToonGradient = tex
  return tex
}

function findAncestorName(obj: THREE.Object3D | null, names: string[]): string | null {
  let cur: THREE.Object3D | null = obj
  while (cur) {
    if (names.includes(cur.name)) return cur.name
    cur = cur.parent
  }
  return null
}

interface UltimatrixWatchModelProps {
  dialHeadRef: MutableRefObject<THREE.Group | null>
  bezelRef: MutableRefObject<THREE.Group | null>
  phase: OmnitrixPhase
  recharging: boolean
  reduced: boolean | null
  hoveredPart: "none" | "button" | "core"
  setHoveredPart: (part: "none" | "button" | "core") => void
  onFaceClick: (e: { stopPropagation: () => void }) => void
  onButtonClick: (e: { stopPropagation: () => void }) => void
}

/**
 * Show-accurate 3D Ultimatrix Gauntlet loaded from Blender GLB
 * with cel-shading, inverted-hull ink outlines, glowing conduits, and synced dial/bezel animation.
 */
export function UltimatrixWatchModel({
  dialHeadRef,
  bezelRef,
  phase,
  recharging,
  reduced,
  hoveredPart,
  setHoveredPart,
  onFaceClick,
  onButtonClick,
}: UltimatrixWatchModelProps) {
  const gltf = useGLTF(ULTI_MODEL_URL)
  const dialAssemblyRef = useRef<THREE.Object3D | null>(null)
  const circuitCoreRef = useRef<THREE.Object3D | null>(null)
  const dialBezelRef = useRef<THREE.Object3D | null>(null)
  const hourglassRef = useRef<THREE.Object3D | null>(null)
  const hourglassMatRef = useRef<THREE.MeshStandardMaterial | null>(null)
  const tubeMatRef = useRef<THREE.MeshStandardMaterial | null>(null)
  const circuitMatRef = useRef<THREE.MeshStandardMaterial | null>(null)

  const rig = useMemo(() => {
    const scene = gltf.scene.clone(true)
    const gradientMap = getToonGradientMap()
    const circuitTextures = getCoreCircuitTextures()

    // Blender Solidify with use_flip_normals=True exports CW-flipped winding,
    // so FrontSide culls front faces and renders only the inverted-hull ink outline.
    const outlineMat = new THREE.MeshBasicMaterial({
      color: "#050708",
      side: THREE.FrontSide,
    })
    const greenMat = new THREE.MeshToonMaterial({ color: "#00aa1c", gradientMap })
    const greenInnerMat = new THREE.MeshToonMaterial({ color: "#0d3d14", gradientMap })
    const inkBlackMat = new THREE.MeshBasicMaterial({ color: "#060809" })
    const bayDarkMat = new THREE.MeshToonMaterial({ color: "#121820", gradientMap })
    const visorMat = new THREE.MeshToonMaterial({ color: "#273342", gradientMap })
    const bezelMetalMat = new THREE.MeshToonMaterial({ color: "#76828e", gradientMap })
    const silverMat = new THREE.MeshToonMaterial({ color: "#b6c0ca", gradientMap })

    const hourglassMat = new THREE.MeshStandardMaterial({
      color: "#5ee014",
      emissive: "#6ee81c",
      emissiveIntensity: 0.55,
      roughness: 0.24,
      metalness: 0.05,
    })
    const tubeMat = new THREE.MeshStandardMaterial({
      color: "#72ef24",
      emissive: "#65e619",
      emissiveIntensity: 0.65,
      roughness: 0.22,
      metalness: 0.05,
    })
    const circuitMat = new THREE.MeshStandardMaterial({
      map: circuitTextures.map,
      emissiveMap: circuitTextures.emissiveMap,
      emissive: new THREE.Color("#ffffff"),
      emissiveIntensity: 0.75,
      roughness: 0.3,
      metalness: 0.15,
    })

    scene.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return
      const srcMat = child.material as THREE.MeshStandardMaterial | undefined
      const matName = srcMat?.name ?? ""

      if (matName.startsWith("Mat_Cartoon_Outline")) {
        child.material = outlineMat
        child.castShadow = false
        child.receiveShadow = false
        return
      }

      child.castShadow = true
      child.receiveShadow = true

      if (matName.startsWith("Mat_Ult_Green_Inner")) {
        child.material = greenInnerMat
      } else if (matName.startsWith("Mat_Ult_Green")) {
        child.material = greenMat
      } else if (matName.startsWith("Mat_Ult_Ink_Black")) {
        child.material = inkBlackMat
      } else if (matName.startsWith("Mat_Ult_Bay_Dark")) {
        child.material = bayDarkMat
      } else if (matName.startsWith("Mat_Ult_Visor_Screen")) {
        child.material = visorMat
      } else if (matName.startsWith("Mat_Ult_Metal_Bezel")) {
        child.material = bezelMetalMat
      } else if (matName.startsWith("Mat_Ult_Metal_Silver")) {
        child.material = silverMat
      } else if (matName.startsWith("Mat_Ult_Hourglass")) {
        child.material = hourglassMat
      } else if (matName.startsWith("Mat_Ult_Tube_Glow")) {
        child.material = tubeMat
      } else if (matName.startsWith("Mat_Ult_Circuit_Core")) {
        child.material = circuitMat
      }
    })

    const dialAssembly = scene.getObjectByName("Dial_Assembly") ?? null
    const circuitCore = scene.getObjectByName("Ult_Circuit_Core") ?? null
    const dialBezel = scene.getObjectByName("Ult_Dial_Bezel") ?? null
    const hourglass = scene.getObjectByName("Hourglass_Symbol") ?? null

    return {
      scene,
      dialAssembly,
      circuitCore,
      dialBezel,
      hourglass,
      hourglassMat,
      tubeMat,
      circuitMat,
    }
  }, [gltf.scene])

  useEffect(() => {
    dialAssemblyRef.current = rig.dialAssembly
    circuitCoreRef.current = rig.circuitCore
    dialBezelRef.current = rig.dialBezel
    hourglassRef.current = rig.hourglass
    hourglassMatRef.current = rig.hourglassMat
    tubeMatRef.current = rig.tubeMat
    circuitMatRef.current = rig.circuitMat
  }, [rig])

  useFrame(({ clock }, dt) => {
    const smooth = reduced ? 1 : 1 - Math.exp(-10 * dt)
    const dialY = dialHeadRef.current?.position.y ?? 0
    const bezelRotY = bezelRef.current?.rotation.y ?? 0

    if (dialAssemblyRef.current) {
      dialAssemblyRef.current.position.y = 0.012 + (dialY / ULT_MODEL_SCALE) * 0.85
    }
    if (circuitCoreRef.current) {
      const popRatio = THREE.MathUtils.clamp(dialY / 0.34, 0, 1)
      circuitCoreRef.current.scale.y = THREE.MathUtils.lerp(0.2, 1.0, popRatio)
    }
    if (dialBezelRef.current) {
      dialBezelRef.current.rotation.y = bezelRotY
    }
    if (hourglassRef.current) {
      hourglassRef.current.visible = phase !== "transformed"
    }

    const pulse = reduced ? 0.92 : 0.9 + Math.sin(clock.getElapsedTime() * 3.5) * 0.12
    const hgMat = hourglassMatRef.current
    if (hgMat) {
      const targetHgGlow =
        phase === "selecting"
          ? 0.9
          : phase === "transforming"
            ? 2.2
            : recharging
              ? 1.45 * (0.65 + 0.35 * Math.sin(clock.getElapsedTime() * 16))
              : hoveredPart === "core"
                ? 0.78
                : 0.55 * pulse
      hgMat.emissiveIntensity = THREE.MathUtils.lerp(hgMat.emissiveIntensity, targetHgGlow, smooth)
      if (recharging) {
        hgMat.color.set("#ff3b47")
        hgMat.emissive.set("#ff2e3b")
      } else {
        hgMat.color.set("#5ee014")
        hgMat.emissive.set("#6ee81c")
      }
    }

    const tubeMat = tubeMatRef.current
    if (tubeMat) {
      const targetTubeGlow =
        phase === "selecting"
          ? 0.95
          : phase === "transforming"
            ? 1.85
            : recharging
              ? 1.35 * (0.65 + 0.35 * Math.sin(clock.getElapsedTime() * 16))
              : 0.65 * pulse
      tubeMat.emissiveIntensity = THREE.MathUtils.lerp(
        tubeMat.emissiveIntensity,
        targetTubeGlow,
        smooth,
      )
      if (recharging) {
        tubeMat.color.set("#ff3b47")
        tubeMat.emissive.set("#dc2626")
      } else {
        tubeMat.color.set("#72ef24")
        tubeMat.emissive.set("#65e619")
      }
    }

    const circMat = circuitMatRef.current
    if (circMat) {
      const targetCircuit =
        phase === "selecting" ? 2.1 * pulse : phase === "transforming" ? 3.8 : 0.65
      circMat.emissiveIntensity = THREE.MathUtils.lerp(
        circMat.emissiveIntensity,
        targetCircuit,
        smooth,
      )
      circMat.emissive.set(recharging ? "#ff3b47" : "#ffffff")
    }
  })

  function handlePointerOver(e: ThreeEvent<PointerEvent>) {
    const hit = findAncestorName(e.object, [
      "Ult_Dial_Face",
      "Ult_Dial_Bezel",
      "Ult_Side_Button",
      "Ult_Side_Button_Collar",
    ])
    if (!hit) return
    e.stopPropagation()
    const isBtn = hit === "Ult_Side_Button" || hit === "Ult_Side_Button_Collar"
    setHoveredPart(isBtn ? "button" : "core")
    document.body.style.cursor = "pointer"
  }

  function handlePointerOut() {
    setHoveredPart("none")
    document.body.style.cursor = "auto"
  }

  function handleClick(e: ThreeEvent<MouseEvent>) {
    const hit = findAncestorName(e.object, [
      "Ult_Dial_Face",
      "Ult_Dial_Bezel",
      "Ult_Side_Button",
      "Ult_Side_Button_Collar",
    ])
    if (!hit) return
    if (hit === "Ult_Side_Button" || hit === "Ult_Side_Button_Collar") {
      onButtonClick(e)
    } else {
      onFaceClick(e)
    }
  }

  return (
    <primitive
      object={rig.scene}
      scale={ULT_MODEL_SCALE}
      position={[0, ULT_MODEL_Y, 0]}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    />
  )
}

useGLTF.preload(ULTI_MODEL_URL)
