import { useEffect, useMemo, useRef, type MutableRefObject } from "react"
import { useFrame, type ThreeEvent } from "@react-three/fiber"
import { useGLTF } from "@react-three/drei"
import * as THREE from "three"
import type { OmnitrixPhase } from "../store/useOmnitrixStore"

const AF_MODEL_URL = "/models/alien-force-omnitrix.glb"
export const AF_MODEL_SCALE = 1.76

let cachedToonGradient: THREE.DataTexture | null = null

/** 3-tone stepped NearestFilter gradient map matching Ben 10: Alien Force cel-shading. */
function getToonGradientMap(): THREE.DataTexture {
  if (cachedToonGradient) return cachedToonGradient
  // 4 stepped texels: shadow, mid, mid-bright, bright cel highlight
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

interface AlienForceWatchModelProps {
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
 * Show-accurate 3D Alien Force (Recalibrated) Omnitrix loaded from Blender GLB
 * with 3-tone cartoon cel-shading, inverted-hull ink outlines, and synced dial/bezel animation.
 */
export function AlienForceWatchModel({
  dialHeadRef,
  bezelRef,
  phase,
  recharging,
  reduced,
  hoveredPart,
  setHoveredPart,
  onFaceClick,
  onButtonClick,
}: AlienForceWatchModelProps) {
  const gltf = useGLTF(AF_MODEL_URL)
  const dialAssemblyRef = useRef<THREE.Object3D | null>(null)
  const circuitCoreRef = useRef<THREE.Object3D | null>(null)
  const dialBezelRef = useRef<THREE.Object3D | null>(null)
  const hourglassRef = useRef<THREE.Object3D | null>(null)
  const hourglassMatRef = useRef<THREE.MeshStandardMaterial | null>(null)
  const circuitMatRef = useRef<THREE.MeshStandardMaterial | null>(null)

  const rig = useMemo(() => {
    const scene = gltf.scene.clone(true)
    const gradientMap = getToonGradientMap()

    // Blender Solidify with use_flip_normals=True already exports CW-flipped winding,
    // so FrontSide culls front faces and renders only the inverted-hull ink outline.
    const outlineMat = new THREE.MeshBasicMaterial({
      color: "#050708",
      side: THREE.FrontSide,
    })
    const greenMat = new THREE.MeshToonMaterial({ color: "#009f18", gradientMap })
    const greenDarkMat = new THREE.MeshToonMaterial({ color: "#005c0d", gradientMap })
    const strapBlackMat = new THREE.MeshToonMaterial({ color: "#121619", gradientMap })
    const inkBlackMat = new THREE.MeshBasicMaterial({ color: "#060809" })
    const bezelMetalMat = new THREE.MeshToonMaterial({ color: "#76828e", gradientMap })
    const silverMetalMat = new THREE.MeshToonMaterial({ color: "#b6c0ca", gradientMap })
    const hourglassMat = new THREE.MeshStandardMaterial({
      color: "#54be12",
      emissive: "#6ad81a",
      emissiveIntensity: 0.55,
      roughness: 0.25,
      metalness: 0.05,
    })
    let circuitMat: THREE.MeshStandardMaterial | null = null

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

      if (matName.startsWith("Mat_AF_Green_Dark")) {
        child.material = greenDarkMat
      } else if (matName.startsWith("Mat_AF_Green")) {
        child.material = greenMat
      } else if (matName.startsWith("Mat_AF_Strap_Black")) {
        child.material = strapBlackMat
      } else if (matName.startsWith("Mat_AF_Ink_Black")) {
        child.material = inkBlackMat
      } else if (matName.startsWith("Mat_AF_Metal_Bezel")) {
        child.material = bezelMetalMat
      } else if (matName.startsWith("Mat_AF_Metal_Silver")) {
        child.material = silverMetalMat
      } else if (matName.startsWith("Mat_AF_Hourglass")) {
        child.material = hourglassMat
      } else if (matName.startsWith("Mat_AF_Circuit_Core")) {
        circuitMat = new THREE.MeshStandardMaterial({
          map: srcMat?.map ?? null,
          emissiveMap: srcMat?.emissiveMap ?? srcMat?.map ?? null,
          emissive: new THREE.Color("#ffffff"),
          emissiveIntensity: 0.7,
          roughness: 0.3,
          metalness: 0.15,
        })
        child.material = circuitMat
      }
    })

    const dialAssembly = scene.getObjectByName("Dial_Assembly") ?? null
    const circuitCore = scene.getObjectByName("AF_Circuit_Core") ?? null
    const dialBezel = scene.getObjectByName("AF_Dial_Bezel") ?? null
    const dialFace = scene.getObjectByName("AF_Dial_Face") ?? null
    const hourglass = scene.getObjectByName("Hourglass_Symbol") ?? null

    return {
      scene,
      dialAssembly,
      circuitCore,
      dialBezel,
      dialFace,
      hourglass,
      hourglassMat,
      circuitMat,
    }
  }, [gltf.scene])

  useEffect(() => {
    dialAssemblyRef.current = rig.dialAssembly
    circuitCoreRef.current = rig.circuitCore
    dialBezelRef.current = rig.dialBezel
    hourglassRef.current = rig.hourglass
    hourglassMatRef.current = rig.hourglassMat
    circuitMatRef.current = rig.circuitMat
  }, [rig])

  useFrame(({ clock }, dt) => {
    const smooth = reduced ? 1 : 1 - Math.exp(-10 * dt)
    const dialY = dialHeadRef.current?.position.y ?? 0
    const bezelRotY = bezelRef.current?.rotation.y ?? 0

    if (dialAssemblyRef.current) {
      dialAssemblyRef.current.position.y = 0.05 + (dialY / AF_MODEL_SCALE) * 1.15
    }
    if (circuitCoreRef.current) {
      // Compress circuit cylinder cleanly into housing well when idle so it stays hidden
      const popRatio = THREE.MathUtils.clamp(dialY / 0.64, 0, 1)
      circuitCoreRef.current.scale.y = THREE.MathUtils.lerp(0.15, 1.0, popRatio)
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
          ? 0.85
          : phase === "transforming"
            ? 2.2
            : recharging
              ? 1.45 * (0.65 + 0.35 * Math.sin(clock.getElapsedTime() * 16))
              : hoveredPart === "core"
                ? 0.72
                : 0.55 * pulse
      hgMat.emissiveIntensity = THREE.MathUtils.lerp(hgMat.emissiveIntensity, targetHgGlow, smooth)
      if (recharging) {
        hgMat.color.set("#ff3b47")
        hgMat.emissive.set("#ff2e3b")
      } else {
        hgMat.color.set("#54be12")
        hgMat.emissive.set("#6ad81a")
      }
    }

    const circMat = circuitMatRef.current
    if (circMat) {
      const targetCircuit =
        phase === "selecting" ? 2.1 * pulse : phase === "transforming" ? 3.8 : 0.6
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
      "AF_Dial_Face",
      "AF_Side_Button_Left",
      "AF_Side_Button_Right",
    ])
    if (!hit) return
    e.stopPropagation()
    setHoveredPart(hit === "AF_Dial_Face" ? "core" : "button")
    document.body.style.cursor = "pointer"
  }

  function handlePointerOut() {
    setHoveredPart("none")
    document.body.style.cursor = "auto"
  }

  function handleClick(e: ThreeEvent<MouseEvent>) {
    const hit = findAncestorName(e.object, [
      "AF_Dial_Face",
      "AF_Side_Button_Left",
      "AF_Side_Button_Right",
    ])
    if (!hit) return
    if (hit === "AF_Dial_Face") {
      onFaceClick(e)
    } else {
      onButtonClick(e)
    }
  }

  return (
    <primitive
      object={rig.scene}
      scale={AF_MODEL_SCALE}
      position={[0, 0.04, 0]}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    />
  )
}

useGLTF.preload(AF_MODEL_URL)
