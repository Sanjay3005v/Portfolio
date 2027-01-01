import { useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { useReducedMotion } from "framer-motion"
import * as THREE from "three"
import { useInkTheme } from "../../../ink/theme"

const SKY_VERT = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`

const SKY_FRAG = /* glsl */ `
  uniform float uIsLight;
  varying vec3 vWorldPos;
  void main() {
    float h = clamp((normalize(vWorldPos).y + 0.25) * 0.85, 0.0, 1.0);
    vec3 darkLow = vec3(0.055, 0.078, 0.135);
    vec3 darkMid = vec3(0.036, 0.052, 0.098);
    vec3 darkTop = vec3(0.018, 0.025, 0.052);
    vec3 darkCol = mix(darkLow, darkMid, smoothstep(0.0, 0.45, h));
    darkCol = mix(darkCol, darkTop, smoothstep(0.45, 1.0, h));

    vec3 lightLow = vec3(0.955, 0.930, 0.875);
    vec3 lightMid = vec3(0.915, 0.880, 0.805);
    vec3 lightTop = vec3(0.865, 0.820, 0.735);
    vec3 lightCol = mix(lightLow, lightMid, smoothstep(0.0, 0.45, h));
    lightCol = mix(lightCol, lightTop, smoothstep(0.45, 1.0, h));

    gl_FragColor = vec4(mix(darkCol, lightCol, uIsLight), 1.0);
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
  uniform float uIsLight;
  varying vec2 vUv;
  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float d = length(p);
    float a = atan(p.y, p.x);

    float shadowAlpha = (1.0 - smoothstep(0.1, 1.0, d)) * mix(0.55, 0.18, uIsLight);

    // Subtle engraved zodiac compass rings on the courtyard floor
    float ring1 = smoothstep(0.008, 0.0, abs(d - 0.42));
    float ring2 = smoothstep(0.006, 0.0, abs(d - 0.68));
    float ticks = smoothstep(0.95, 0.995, cos(a * 12.0 + uTime * 0.04)) * smoothstep(0.022, 0.0, abs(d - 0.55));
    float lineAlpha = (ring1 * 0.16 + ring2 * 0.12 + ticks * 0.18) * (1.0 - smoothstep(0.45, 0.95, d));

    vec3 baseCol = mix(vec3(0.015, 0.02, 0.04), vec3(0.76, 0.70, 0.58), uIsLight);
    vec3 goldCol = mix(vec3(0.88, 0.72, 0.34), vec3(0.58, 0.40, 0.10), uIsLight);
    vec3 finalCol = mix(baseCol, goldCol, clamp(lineAlpha * 2.4, 0.0, 1.0));
    gl_FragColor = vec4(finalCol, clamp(shadowAlpha + lineAlpha, 0.0, 0.7));
  }
`

function makeSoftDustTexture(): THREE.CanvasTexture {
  const size = 64
  const c = size / 2
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = size
  const ctx = canvas.getContext("2d")!
  const g = ctx.createRadialGradient(c, c, 0, c, c, c)
  g.addColorStop(0, "rgba(245, 228, 185, 0.9)")
  g.addColorStop(0.4, "rgba(226, 184, 87, 0.35)")
  g.addColorStop(1, "rgba(226, 184, 87, 0)")
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/**
 * Clean Minimal Dark Studio Stage — deep slate sky gradient, subtle engraved floor compass,
 * and gentle warm dust motes so the 12 orbiting stone medallions stay front and center.
 */
export function TempleEnvironment() {
  const reduced = useReducedMotion()
  const isLight = useInkTheme() === "light"
  const skyMatRef = useRef<THREE.ShaderMaterial>(null)
  const floorMatRef = useRef<THREE.ShaderMaterial>(null)
  const dustRef = useRef<THREE.Points>(null)

  const skyUniforms = useMemo(() => ({ uIsLight: { value: 0 } }), [])
  const floorUniforms = useMemo(() => ({ uTime: { value: 0 }, uIsLight: { value: 0 } }), [])

  const { dustGeo, dustTex } = useMemo(() => {
    const count = 36
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const ang = (i * 2.39996) % (Math.PI * 2)
      const rad = 2.6 + ((i * 53) % 100) * 0.045
      pos[i * 3] = Math.cos(ang) * rad
      pos[i * 3 + 1] = -1.6 + ((i * 37) % 100) * 0.042
      pos[i * 3 + 2] = Math.sin(ang) * rad - 0.5
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3))
    return { dustGeo: geo, dustTex: makeSoftDustTexture() }
  }, [])

  useFrame(({ clock }, dt) => {
    const lightFlag = isLight ? 1 : 0
    if (skyMatRef.current) {
      skyMatRef.current.uniforms.uIsLight.value = lightFlag
    }
    if (floorMatRef.current) {
      if (!reduced) {
        floorMatRef.current.uniforms.uTime.value = clock.getElapsedTime()
      }
      floorMatRef.current.uniforms.uIsLight.value = lightFlag
    }
    if (dustRef.current && !reduced) {
      dustRef.current.rotation.y += dt * 0.035
    }
  })

  return (
    <group>
      <mesh scale={48}>
        <sphereGeometry args={[1, 24, 16]} />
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
          map={dustTex}
          color={isLight ? "#a67414" : "#f3deb0"}
          size={0.11}
          transparent
          opacity={isLight ? 0.16 : 0.32}
          blending={isLight ? THREE.NormalBlending : THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation
        />
      </points>
    </group>
  )
}
