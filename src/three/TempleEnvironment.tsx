import * as THREE from "three"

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
    float h = clamp((normalize(vWorldPos).y + 0.25) * 0.85, 0.0, 1.0);
    vec3 low = vec3(0.055, 0.078, 0.135);
    vec3 mid = vec3(0.036, 0.052, 0.098);
    vec3 top = vec3(0.018, 0.025, 0.052);
    vec3 col = mix(low, mid, smoothstep(0.0, 0.45, h));
    col = mix(col, top, smoothstep(0.45, 1.0, h));
    gl_FragColor = vec4(col, 1.0);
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
  varying vec2 vUv;
  void main() {
    float d = length(vUv - vec2(0.5)) * 2.0;
    float alpha = (1.0 - smoothstep(0.1, 1.0, d)) * 0.55;
    gl_FragColor = vec4(0.015, 0.02, 0.04, alpha);
  }
`

/**
 * Clean Minimal Dark Studio Stage — deep slate sky gradient + soft ambient ground vignette
 * so the 12 orbiting stone medallions stay front and center with zero visual clutter.
 */
export function TempleEnvironment() {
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

      <mesh position={[0, -2.55, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[18, 18]} />
        <shaderMaterial
          vertexShader={FLOOR_VERT}
          fragmentShader={FLOOR_FRAG}
          transparent
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}
