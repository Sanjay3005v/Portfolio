import { useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { useReducedMotion } from "framer-motion"
import * as THREE from "three"
import { useOmnitrixStore } from "../store/useOmnitrixStore"
import { useInkTheme } from "../../../ink/theme"

const GRID_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const GRID_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform float uIsLight;
  varying vec2 vUv;
  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    float fade = 1.0 - smoothstep(0.15, 1.0, r);

    // Subtle Galvan concentric tech rings + radial ticks
    float ring1 = smoothstep(0.012, 0.0, abs(r - 0.28));
    float ring2 = smoothstep(0.010, 0.0, abs(r - 0.52));
    float ring3 = smoothstep(0.008, 0.0, abs(r - 0.76));
    float pulse = 0.5 + 0.5 * sin(r * 18.0 - uTime * 2.8);

    float alpha = (ring1 * 0.32 + ring2 * 0.22 + ring3 * 0.14 + pulse * 0.06) * fade * uIntensity;
    vec3 green = mix(vec3(0.22, 1.0, 0.18), vec3(0.08, 0.48, 0.05), uIsLight);
    gl_FragColor = vec4(green, clamp(alpha * mix(1.0, 0.68, uIsLight), 0.0, 0.55));
  }
`

/**
 * Galvan / Plumber Tech Chamber Stage — switches cleanly between Midnight Matrix and Cleanroom Lab.
 */
export function OmnitrixStage() {
  const reduced = useReducedMotion()
  const phase = useOmnitrixStore((s) => s.phase)
  const isLight = useInkTheme() === "light"
  const matRef = useRef<THREE.ShaderMaterial>(null)

  const gridUniforms = useMemo(
    () => ({ uTime: { value: 0 }, uIntensity: { value: 0.75 }, uIsLight: { value: 0 } }),
    [],
  )

  useFrame(({ clock }, dt) => {
    const lightFlag = isLight ? 1 : 0
    if (!matRef.current) return
    if (!reduced) {
      matRef.current.uniforms.uTime.value = clock.getElapsedTime()
    }
    matRef.current.uniforms.uIsLight.value = lightFlag
    const targetIntensity =
      phase === "selecting" ? 1.25 : phase === "transforming" ? 1.8 : 0.75
    matRef.current.uniforms.uIntensity.value = THREE.MathUtils.lerp(
      matRef.current.uniforms.uIntensity.value,
      targetIntensity,
      1 - Math.exp(-6 * dt),
    )
  })

  return (
    <group>
      <mesh position={[0, -2.35, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[18, 18]} />
        <shaderMaterial
          ref={matRef}
          vertexShader={GRID_VERT}
          fragmentShader={GRID_FRAG}
          uniforms={gridUniforms}
          transparent
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}
