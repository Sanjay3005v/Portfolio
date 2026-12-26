import { useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { useReducedMotion } from "framer-motion"
import * as THREE from "three"
import { INFINITY_STONES } from "../data/gauntlet"
import { useGauntletStore } from "../store/useGauntletStore"
import { useInkTheme } from "../../../ink/theme"
import { getEmberParticleTexture } from "./gauntletTextures"

const SKY_VERT = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`

const SKY_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uPulse;
  uniform float uIsLight;
  varying vec3 vWorldPos;

  vec3 hash33(vec3 p) {
    p = fract(p * vec3(443.897, 441.423, 437.195));
    p += dot(p, p.yxz + 19.19);
    return fract((p.xxy + p.yxx) * p.zyx);
  }

  // Smooth circular pinpoint stars inside 3D directional cells (no blocky squares)
  float starLayer(vec3 dir, float scale, float density, float time) {
    vec3 p = dir * scale;
    vec3 id = floor(p);
    vec3 f = fract(p) - 0.5;
    vec3 rnd = hash33(id);
    float mask = step(density, rnd.x);
    vec3 offset = (rnd - 0.5) * 0.45;
    float d = length(f - offset);
    float twinkle = 0.68 + 0.32 * sin(time * (1.8 + rnd.y * 2.5) + rnd.z * 25.0);
    float core = smoothstep(0.16, 0.015, d);
    return mask * core * twinkle;
  }

  void main() {
    vec3 dir = normalize(vWorldPos);
    float h = clamp((dir.y + 0.4) * 0.72, 0.0, 1.0);

    // Deep cosmic obsidian -> imperial nebula violet -> subtle forge horizon
    vec3 horizon = vec3(0.12, 0.06, 0.17);
    vec3 mid = vec3(0.042, 0.022, 0.088);
    vec3 zenith = vec3(0.012, 0.008, 0.026);

    vec3 col = mix(horizon, mid, smoothstep(0.0, 0.48, h));
    col = mix(col, zenith, smoothstep(0.48, 1.0, h));

    // Soft cosmic purple-violet nebula clouds (inspired by Reference Image 3)
    float n1 = sin(dir.x * 3.6 + dir.z * 2.8 + uTime * 0.06) * cos(dir.y * 4.2 - dir.x * 1.9);
    float n2 = cos(dir.x * 6.0 - dir.y * 3.5) * sin(dir.z * 5.0 + uTime * 0.04);
    float nebula = smoothstep(0.05, 0.95, (n1 * 0.6 + n2 * 0.4) * 0.5 + 0.5);
    col += vec3(0.15, 0.045, 0.22) * nebula * 0.55;
    col += vec3(0.13, 0.08, 0.02) * smoothstep(0.55, 1.0, -dir.y * 0.5 + 0.5) * 0.35;

    // Two layers of crisp circular stars
    float s1 = starLayer(dir, 55.0, 0.955, uTime);
    float s2 = starLayer(dir + vec3(0.37, 0.19, 0.71), 95.0, 0.965, uTime * 0.8);
    col += vec3(0.95, 0.92, 1.0) * (s1 * 0.85 + s2 * 0.55);

    // Subtle golden pulse during Snap impact
    col += vec3(0.24, 0.18, 0.05) * uPulse;

    vec3 lHorizon = vec3(0.955, 0.922, 0.855);
    vec3 lMid = vec3(0.925, 0.885, 0.805);
    vec3 lZenith = vec3(0.885, 0.840, 0.745);
    vec3 lightCol = mix(lHorizon, lMid, smoothstep(0.0, 0.48, h));
    lightCol = mix(lightCol, lZenith, smoothstep(0.48, 1.0, h));
    lightCol += vec3(0.04, 0.025, 0.0) * nebula * 0.65;
    lightCol -= vec3(0.25, 0.22, 0.18) * s1 * 0.18;
    lightCol += vec3(0.18, 0.12, 0.02) * uPulse;

    gl_FragColor = vec4(mix(col, lightCol, uIsLight), 1.0);
  }
`

const FLOOR_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const FLOOR_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uAccent;
  uniform float uSnapBoost;
  uniform float uIsLight;
  varying vec2 vUv;
  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    float a = atan(p.y, p.x);
    float fade = 1.0 - smoothstep(0.14, 1.0, r);

    float ring1 = smoothstep(0.011, 0.0, abs(r - 0.26));
    float ring2 = smoothstep(0.008, 0.0, abs(r - 0.46));
    float ring3 = smoothstep(0.008, 0.0, abs(r - 0.68));
    float ticks = smoothstep(0.92, 0.99, cos(a * 24.0 + uTime * 0.2)) * smoothstep(0.025, 0.0, abs(r - 0.36));
    float wave = 0.5 + 0.5 * sin(r * 18.0 - uTime * 2.6);

    float alpha = (ring1 * 0.4 + ring2 * 0.26 + ring3 * 0.16 + ticks * 0.32 + wave * 0.06) * fade * (1.0 + uSnapBoost);
    vec3 ringCol = mix(uAccent, uAccent * 0.55, uIsLight);
    gl_FragColor = vec4(ringCol, clamp(alpha * mix(1.0, 0.72, uIsLight), 0.0, 0.68));
  }
`

/**
 * Cosmic Nidavellir Nebula Backdrop: smooth circular starfield, purple nebula, rune rings & soft glow embers.
 */
export function GauntletStage() {
  const reduced = useReducedMotion()
  const isLight = useInkTheme() === "light"
  const skyMatRef = useRef<THREE.ShaderMaterial>(null)
  const floorMatRef = useRef<THREE.ShaderMaterial>(null)
  const dustRef = useRef<THREE.Points>(null)
  const burstRef = useRef<THREE.Points>(null)
  const burstScale = useRef(1)

  const emberTex = useMemo(() => getEmberParticleTexture(), [])
  const activeStoneId = useGauntletStore((s) => s.activeStoneId)
  const hoveredStoneId = useGauntletStore((s) => s.hoveredStoneId)
  const snapPhase = useGauntletStore((s) => s.snapPhase)

  const targetColor = useMemo(() => new THREE.Color("#facc15"), [])
  const skyUniforms = useMemo(() => ({ uTime: { value: 0 }, uPulse: { value: 0 }, uIsLight: { value: 0 } }), [])
  const floorUniforms = useMemo(
    () => ({ uTime: { value: 0 }, uAccent: { value: new THREE.Color("#facc15") }, uSnapBoost: { value: 0 }, uIsLight: { value: 0 } }),
    [],
  )

  const { dustGeo, burstGeo } = useMemo(() => {
    const count = 110
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const angle = (i * 2.39996) % (Math.PI * 2)
      const radius = 2.4 + ((i * 73) % 100) * 0.055
      pos[i * 3] = Math.cos(angle) * radius
      pos[i * 3 + 1] = -2.2 + ((i * 41) % 100) * 0.052
      pos[i * 3 + 2] = Math.sin(angle) * radius - 1.4
    }
    const dg = new THREE.BufferGeometry()
    dg.setAttribute("position", new THREE.BufferAttribute(pos, 3))

    const bCount = 220
    const bPos = new Float32Array(bCount * 3)
    for (let i = 0; i < bCount; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / bCount)
      const theta = Math.PI * (1 + Math.sqrt(5)) * i
      const r = 0.65 + ((i * 37) % 100) * 0.012
      bPos[i * 3] = Math.sin(phi) * Math.cos(theta) * r
      bPos[i * 3 + 1] = Math.cos(phi) * r
      bPos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r
    }
    const bg = new THREE.BufferGeometry()
    bg.setAttribute("position", new THREE.BufferAttribute(bPos, 3))

    return { dustGeo: dg, burstGeo: bg }
  }, [])

  useFrame(({ clock }, dt) => {
    const t = clock.getElapsedTime()
    const highlightId = activeStoneId ?? hoveredStoneId
    const stone = INFINITY_STONES.find((s) => s.id === highlightId)
    targetColor.set(stone ? stone.color : "#facc15")

    const smooth = 1 - Math.exp(-6 * dt)
    const isImpact = snapPhase === "impact"
    const lightFlag = isLight ? 1 : 0

    if (skyMatRef.current) {
      if (!reduced) skyMatRef.current.uniforms.uTime.value = t
      skyMatRef.current.uniforms.uPulse.value = THREE.MathUtils.lerp(
        skyMatRef.current.uniforms.uPulse.value,
        isImpact ? 1.0 : snapPhase === "cock" ? 0.35 : 0.0,
        smooth,
      )
      skyMatRef.current.uniforms.uIsLight.value = lightFlag
    }

    if (floorMatRef.current) {
      if (!reduced) floorMatRef.current.uniforms.uTime.value = t
      ;(floorMatRef.current.uniforms.uAccent.value as THREE.Color).lerp(targetColor, smooth)
      floorMatRef.current.uniforms.uSnapBoost.value = THREE.MathUtils.lerp(
        floorMatRef.current.uniforms.uSnapBoost.value,
        isImpact ? 1.1 : 0.0,
        smooth,
      )
      floorMatRef.current.uniforms.uIsLight.value = lightFlag
    }

    if (dustRef.current && !reduced) {
      dustRef.current.rotation.y += dt * (isImpact ? 0.9 : 0.05)
    }

    if (burstRef.current) {
      if (snapPhase === "impact" || snapPhase === "aftermath") {
        burstScale.current = THREE.MathUtils.lerp(burstScale.current, 6.8, 1 - Math.exp(-3.2 * dt))
        burstRef.current.visible = true
        burstRef.current.scale.setScalar(burstScale.current)
        if (!reduced) burstRef.current.rotation.y += dt * 0.45
        const mat = burstRef.current.material as THREE.PointsMaterial
        mat.opacity = Math.max(0, 1 - (burstScale.current - 1) / 5.6)
      } else {
        burstScale.current = 0.8
        burstRef.current.visible = false
      }
    }
  })

  return (
    <group>
      <mesh scale={48}>
        <sphereGeometry args={[1, 32, 24]} />
        <shaderMaterial
          ref={skyMatRef}
          vertexShader={SKY_VERT}
          fragmentShader={SKY_FRAG}
          uniforms={skyUniforms}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      <mesh position={[0, -2.55, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[18, 18]} />
        <shaderMaterial
          ref={floorMatRef}
          vertexShader={FLOOR_VERT}
          fragmentShader={FLOOR_FRAG}
          uniforms={floorUniforms}
          transparent
          depthWrite={false}
        />
      </mesh>

      <points ref={dustRef} geometry={dustGeo}>
        <pointsMaterial
          map={emberTex}
          color={isLight ? "#b45309" : "#fde68a"}
          size={0.14}
          transparent
          opacity={isLight ? 0.25 : 0.55}
          blending={isLight ? THREE.NormalBlending : THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation
        />
      </points>

      <points ref={burstRef} geometry={burstGeo} position={[0, 0.35, 0]} visible={false}>
        <pointsMaterial
          map={emberTex}
          color="#fef08a"
          size={0.22}
          transparent
          opacity={0.9}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation
        />
      </points>
    </group>
  )
}
