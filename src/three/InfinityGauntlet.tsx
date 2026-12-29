import { useEffect, useMemo, useRef, type MutableRefObject } from "react"
import { createPortal, useFrame, useThree } from "@react-three/fiber"
import { Float, useGLTF } from "@react-three/drei"
import { useReducedMotion } from "framer-motion"
import * as THREE from "three"
import { getStoneSpec, type StoneId } from "../data/gauntlet"
import { useGauntletStore } from "../store/useGauntletStore"
import { getStarFlareTexture } from "./gauntletTextures"

const GAUNTLET_MODEL_URL = "/models/infinity-gauntlet.glb"

useGLTF.preload(GAUNTLET_MODEL_URL)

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

const X_AXIS = new THREE.Vector3(1, 0, 0)

const FINGER_BINDINGS: {
  stoneId: StoneId
  prefix: "Pinky" | "Ring" | "Middle" | "Index"
}[] = [
  { stoneId: "soul", prefix: "Pinky" },
  { stoneId: "reality", prefix: "Ring" },
  { stoneId: "space", prefix: "Middle" },
  { stoneId: "power", prefix: "Index" },
]

const STONE_NODE_BINDINGS: {
  stoneId: StoneId
  nodeName: string
  isMind?: boolean
}[] = [
  { stoneId: "mind", nodeName: "Stone_Mind", isMind: true },
  { stoneId: "soul", nodeName: "Stone_Soul" },
  { stoneId: "reality", nodeName: "Stone_Reality" },
  { stoneId: "space", nodeName: "Stone_Space" },
  { stoneId: "power", nodeName: "Stone_Power" },
  { stoneId: "time", nodeName: "Stone_Time" },
]

// Calibrated glTF Y-up quaternions matching the Blender Thumb_Saddle/Prox/Tip poses
const THUMB_POSES = {
  cock: {
    saddle: new THREE.Quaternion(-0.25226, 0.1912, -0.07468, 0.94564),
    prox: new THREE.Quaternion(-0.16905, 0.00677, -0.03941, 0.9848),
    tip: new THREE.Quaternion(-0.13954, 0.0, 0.0, 0.99022),
  },
  impact: {
    saddle: new THREE.Quaternion(-0.08043, -0.00096, -0.25813, 0.96276),
    prox: new THREE.Quaternion(-0.01992, -0.0018, 0.08986, 0.99575),
    tip: new THREE.Quaternion(-0.02499, -0.0005, 0.01999, 0.99949),
  },
  inspect: {
    saddle: new THREE.Quaternion(-0.025, -0.055, -0.375, 0.925).normalize(),
    prox: new THREE.Quaternion(-0.02, -0.004, 0.07, 0.997).normalize(),
    tip: new THREE.Quaternion(-0.04, -0.002, 0.03, 0.998).normalize(),
  },
}

interface StoneOverlayProps {
  stoneId: StoneId
  stoneMesh: THREE.Mesh
  isMind?: boolean
  dragMovedRef: MutableRefObject<boolean>
}

function StoneInteractiveOverlay({
  stoneId,
  stoneMesh,
  isMind = false,
  dragMovedRef,
}: StoneOverlayProps) {
  const reduced = useReducedMotion()
  const flareRef = useRef<THREE.Sprite>(null)
  const lightRef = useRef<THREE.PointLight>(null)
  const haloRef = useRef<THREE.Mesh>(null)
  const meshRef = useRef<THREE.Mesh | null>(null)
  const baseScaleRef = useRef(new THREE.Vector3(1, 1, 1))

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

  const ringRx = isMind ? 0.21 : 0.125
  const ringRy = isMind ? 0.275 : 0.168

  useEffect(() => {
    meshRef.current = stoneMesh
    baseScaleRef.current.copy(stoneMesh.scale)
  }, [stoneMesh])

  useFrame(({ clock }, dt) => {
    const smooth = reduced ? 1 : 1 - Math.exp(-10 * dt)
    const pulse = reduced ? 1 : 0.92 + Math.sin(clock.getElapsedTime() * 3.1 + spec.order) * 0.1

    const mesh = meshRef.current
    if (mesh) {
      const sMult = lit ? 1.13 : isCollected ? 1.04 : 1.0
      const baseS = baseScaleRef.current
      mesh.scale.set(
        THREE.MathUtils.lerp(mesh.scale.x, baseS.x * sMult, smooth),
        THREE.MathUtils.lerp(mesh.scale.y, baseS.y * sMult, smooth),
        THREE.MathUtils.lerp(mesh.scale.z, baseS.z * sMult, smooth),
      )

      const mat = mesh.material
      if (mat instanceof THREE.MeshStandardMaterial) {
        const targetEm =
          snapPhase === "impact"
            ? 3.8
            : snapPhase === "cock"
              ? 2.2
              : isActive
                ? 2.2
                : isHovered
                  ? 1.85
                  : isCollected
                    ? 0.95 * pulse
                    : 0.68 * pulse
        mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, targetEm, smooth)
      }
    }

    if (flareRef.current) {
      const flareSize =
        snapPhase === "impact"
          ? isMind
            ? 1.5
            : 1.05
          : lit
            ? isMind
              ? 0.84
              : 0.58
            : (isMind ? 0.42 : 0.26) * pulse
      flareRef.current.scale.set(flareSize, flareSize * 0.82, 1)
      flareRef.current.material.opacity = THREE.MathUtils.lerp(
        flareRef.current.material.opacity,
        snapPhase === "impact" ? 0.92 : lit ? 0.7 : 0.26,
        smooth,
      )
    }

    if (lightRef.current) {
      const targetLight =
        snapPhase === "impact" ? 3.2 : lit ? 1.8 : isMind ? 0.8 : 0.32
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

  // In glTF Y-up space, local +Z points outward from every stone bezel
  return createPortal(
    <>
      <sprite ref={flareRef} position={[0, 0, 0.11]}>
        <spriteMaterial
          map={flareTex}
          color={spec.glowColor}
          transparent
          opacity={0.26}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>

      <pointLight
        ref={lightRef}
        position={[0, 0, 0.26]}
        color={spec.glowColor}
        intensity={isMind ? 0.8 : 0.32}
        distance={2.4}
        decay={2}
      />

      <mesh
        ref={haloRef}
        position={[0, 0, 0.055]}
        scale={[ringRx * 1.4, ringRy * 1.38, 1]}
        visible={false}
      >
        <ringGeometry args={[0.92, 1.05, 32]} />
        <meshBasicMaterial
          color={spec.glowColor}
          transparent
          opacity={0.9}
          side={THREE.DoubleSide}
        />
      </mesh>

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
        <sphereGeometry args={[isMind ? 0.36 : 0.23, 16, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </>,
    stoneMesh,
  )
}

interface JointBinding {
  obj: THREE.Object3D
  restQuat: THREE.Quaternion
}

interface FingerRig {
  stoneId: StoneId
  prox: JointBinding | null
  mid: JointBinding | null
  tip: JointBinding | null
}

interface InfinityGauntletProps {
  isMobile: boolean
  orbitRef: MutableRefObject<{ yaw: number; pitch: number }>
  dragMovedRef: MutableRefObject<boolean>
}

/**
 * High-Detail Blender-Sculpted & Baked-PBR MCU Infinity Gauntlet:
 * - Loaded from `/models/infinity-gauntlet.glb` (2K baked Uru gold/copper/knurl PBR maps + AO/normal wear)
 * - Hierarchical articulated fingers & thumb performing a true Finger Snap + soft shader shockwave
 * - Interactive glowing faceted Infinity Stones bound directly to the glTF stone sockets
 */
export function InfinityGauntlet({
  isMobile,
  orbitRef,
  dragMovedRef,
}: InfinityGauntletProps) {
  const { size } = useThree()
  const reduced = useReducedMotion()

  const gltf = useGLTF(GAUNTLET_MODEL_URL)

  const rootRef = useRef<THREE.Group>(null)
  const shock1Ref = useRef<THREE.Mesh>(null)
  const shock1MatRef = useRef<THREE.ShaderMaterial>(null)
  const shock2Ref = useRef<THREE.Mesh>(null)
  const shock2MatRef = useRef<THREE.ShaderMaterial>(null)
  const shockProgress = useRef(0)

  const tempDeltaQuat = useMemo(() => new THREE.Quaternion(), [])
  const tempTargetQuat = useMemo(() => new THREE.Quaternion(), [])

  const activeStoneId = useGauntletStore((s) => s.activeStoneId)
  const hoveredStoneId = useGauntletStore((s) => s.hoveredStoneId)
  const snapPhase = useGauntletStore((s) => s.snapPhase)

  const { clonedScene, fingerRigs, thumbRig, stoneOverlays } = useMemo(() => {
    const sceneCopy = gltf.scene.clone(true)
    const byName = new Map<string, THREE.Object3D>()
    const clonedMats: THREE.Material[] = []

    sceneCopy.traverse((obj) => {
      if (obj.name) byName.set(obj.name, obj)
      if (!(obj instanceof THREE.Mesh)) return

      obj.castShadow = true
      obj.receiveShadow = true

      const isStone = obj.name.startsWith("Stone_")
      if (isStone) {
        const specId = obj.name.replace("Stone_", "").toLowerCase() as StoneId
        const spec = getStoneSpec(specId)
        const srcMat = obj.material instanceof THREE.MeshStandardMaterial ? obj.material : null
        const bakedTex = srcMat?.map ?? null
        const gemMat = new THREE.MeshPhysicalMaterial({
          color: spec.color,
          map: bakedTex,
          emissive: new THREE.Color(spec.color),
          emissiveMap: bakedTex,
          emissiveIntensity: 0.68,
          roughness: 0.08,
          metalness: 0.06,
          clearcoat: 1.0,
          clearcoatRoughness: 0.04,
          reflectivity: 1.0,
          envMapIntensity: 1.3,
        })
        obj.material = gemMat
        clonedMats.push(gemMat)
      } else if (obj.material instanceof THREE.MeshStandardMaterial) {
        const matCopy = obj.material.clone()
        matCopy.envMapIntensity = 1.3
        obj.material = matCopy
        clonedMats.push(matCopy)
      }
    })

    const bind = (name: string): JointBinding | null => {
      const obj = byName.get(name)
      return obj ? { obj, restQuat: obj.quaternion.clone() } : null
    }

    const fRigs: FingerRig[] = FINGER_BINDINGS.map((fb) => ({
      stoneId: fb.stoneId,
      prox: bind(`Finger_${fb.prefix}_Prox`),
      mid: bind(`Finger_${fb.prefix}_Mid`),
      tip: bind(`Finger_${fb.prefix}_Tip`),
    }))

    const tRig = {
      saddle: bind("Thumb_Saddle"),
      prox: bind("Thumb_Prox"),
      tip: bind("Thumb_Tip"),
    }

    const sOverlays = STONE_NODE_BINDINGS.map((sb) => {
      const mesh = byName.get(sb.nodeName)
      return mesh instanceof THREE.Mesh
        ? { stoneId: sb.stoneId, stoneMesh: mesh, isMind: sb.isMind }
        : null
    }).filter((x): x is NonNullable<typeof x> => x !== null)

    return {
      clonedScene: sceneCopy,
      fingerRigs: fRigs,
      thumbRig: tRig,
      stoneOverlays: sOverlays,
      _clonedMats: clonedMats,
    }
  }, [gltf.scene])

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
    const baseYaw = activeStoneId ? (isPortrait ? 0 : 0.2) : -0.14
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

    // 3. Articulated 3-Joint Finger Curl & True Finger Snap (delta relative to Blender rest)
    fingerRigs.forEach((f, idx) => {
      const isTarget = activeStoneId === f.stoneId || hoveredStoneId === f.stoneId
      const breath = reduced ? 0 : Math.sin(clock.getElapsedTime() * 1.4 + idx * 0.7) * 0.022

      let pDelta = breath
      let mDelta = breath * 0.8
      let tDelta = breath * 0.5
      let speed = smooth

      if (snapPhase === "cock") {
        speed = cockSmooth
        if (f.stoneId === "space") {
          pDelta = -0.48
          mDelta = -0.62
          tDelta = -0.24
        } else {
          pDelta = -0.82
          mDelta = -0.92
          tDelta = -0.62
        }
      } else if (snapPhase === "impact") {
        speed = snapSpring
        if (f.stoneId === "space") {
          pDelta = -1.14
          mDelta = -1.06
          tDelta = -0.66
        } else {
          pDelta = -0.86
          mDelta = -0.94
          tDelta = -0.64
        }
      } else if (isTarget) {
        pDelta = 0.09
        mDelta = 0.12
        tDelta = 0.09
      }

      const applyJoint = (joint: JointBinding | null, delta: number) => {
        if (!joint) return
        tempDeltaQuat.setFromAxisAngle(X_AXIS, delta)
        tempTargetQuat.copy(joint.restQuat).multiply(tempDeltaQuat)
        joint.obj.quaternion.slerp(tempTargetQuat, speed)
      }

      applyJoint(f.prox, pDelta)
      applyJoint(f.mid, mDelta)
      applyJoint(f.tip, tDelta)
    })

    // 4. Thumb Articulation (Thumb_Saddle -> Thumb_Prox -> Thumb_Tip)
    if (thumbRig.saddle && thumbRig.prox && thumbRig.tip) {
      const isTimeTarget = activeStoneId === "time" || hoveredStoneId === "time"
      let speed = smooth
      let tSaddle = thumbRig.saddle.restQuat
      let tProx = thumbRig.prox.restQuat
      let tTip = thumbRig.tip.restQuat

      if (snapPhase === "cock") {
        speed = cockSmooth
        tSaddle = THUMB_POSES.cock.saddle
        tProx = THUMB_POSES.cock.prox
        tTip = THUMB_POSES.cock.tip
      } else if (snapPhase === "impact") {
        speed = snapSpring
        tSaddle = THUMB_POSES.impact.saddle
        tProx = THUMB_POSES.impact.prox
        tTip = THUMB_POSES.impact.tip
      } else if (isTimeTarget) {
        tSaddle = THUMB_POSES.inspect.saddle
        tProx = THUMB_POSES.inspect.prox
        tTip = THUMB_POSES.inspect.tip
      }

      thumbRig.saddle.obj.quaternion.slerp(tSaddle, speed)
      thumbRig.prox.obj.quaternion.slerp(tProx, speed)
      thumbRig.tip.obj.quaternion.slerp(tTip, speed)
    }

    // 5. Soft Radial Shader Shockwaves on Snap Impact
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
        <group position={[-0.08, 0, 0]}>
          <primitive object={clonedScene} />
        </group>

        {stoneOverlays.map((ov) => (
          <StoneInteractiveOverlay
            key={ov.stoneId}
            stoneId={ov.stoneId}
            stoneMesh={ov.stoneMesh}
            isMind={ov.isMind}
            dragMovedRef={dragMovedRef}
          />
        ))}

        {/* Feathered Shader Shockwave Planes on Snap Impact */}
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
