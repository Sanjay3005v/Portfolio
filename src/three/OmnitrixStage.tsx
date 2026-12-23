import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { useReducedMotion } from "framer-motion"
import * as THREE from "three"
import { useOmnitrixStore } from "../store/useOmnitrixStore"

const SKY_VERT = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`

const SKY_FRAG = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    float h = clamp((normalize(vWorldPos).y + 0.35) * 0.75, 0.0, 1.0);
    vec3 low = vec3(0.025, 0.068, 0.042);
    vec3 mid = vec3(0.014, 0.032, 0.026);
    vec3 top = vec3(0.008, 0.014, 0.016);
    vec3 col = mix(low, mid, smoothstep(0.0, 0.45, h));
    col = mix(col, top, smoothstep(0.45, 1.0, h));
    gl_FragColor = vec4(col, 1.0);
  }
`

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
    vec3 green = vec3(0.22, 1.0, 0.18);
    gl_FragColor = vec4(green, clamp(alpha, 0.0, 0.55));
  }
`

/**
 * Galvan / Plumber Tech Chamber Stage — clean obsidian-emerald dome + subtle concentric hologram floor rings.
 */
export function OmnitrixStage() {
  const reduced = useReducedMotion()
  const phase = useOmnitrixStore((s) => s.phase)
  const matRef = useRef<THREE.ShaderMaterial>(null)

  useFrame(({ clock }, dt) => {
    if (!matRef.current) return
    if (!reduced) {
      matRef.current.uniforms.uTime.value = clock.getElapsedTime()
    }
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
      <mesh scale={48}>
        <sphereGeometry args={[1, 24, 16]} />
        <shaderMaterial
          vertexShader={SKY_VERT}
          fragmentShader={SKY_FRAG}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      <mesh position={[0, -2.35, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[18, 18]} />
        <shaderMaterial
          ref={matRef}
          vertexShader={GRID_VERT}
          fragmentShader={GRID_FRAG}
          uniforms={{
            uTime: { value: 0 },
            uIntensity: { value: 0.75 },
          }}
          transparent
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}
