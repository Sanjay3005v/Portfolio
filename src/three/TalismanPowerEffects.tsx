import { useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import type { ZodiacId } from "../data/zodiac"

const BURST_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

/**
 * Iconic Jackie Chan Adventures Talisman Activation Sunburst (from reference GIF frames 12-18):
 * Sharp golden-white cartoon ray beams bursting radially from the medallion center.
 */
const BURST_FRAG = /* glsl */ `
  uniform float uProgress;
  uniform vec3 uColor;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    float a = atan(p.y, p.x);

    // 14 crisp cartoon rays with secondary thinner beams
    float ray1 = pow(max(0.0, cos(a * 7.0 + uProgress * 1.4)), 4.0);
    float ray2 = pow(max(0.0, sin(a * 11.0 - uProgress * 0.9)), 6.0) * 0.65;
    float rays = ray1 + ray2;

    float reach = 0.25 + uProgress * 0.95;
    float radialFade = (1.0 - smoothstep(0.15, reach, r)) * smoothstep(0.02, 0.12, r);
    float core = exp(-r * r * 14.0);

    float env = sin(clamp(uProgress, 0.0, 1.0) * 3.14159);
    float alpha = (rays * radialFade * 0.95 + core * 0.85) * env;
    vec3 col = mix(uColor, vec3(1.0, 0.98, 0.90), clamp(core + rays * 0.4, 0.0, 1.0));
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.95));
  }
`

const RING_FRAG = /* glsl */ `
  uniform float uProgress;
  uniform vec3 uColor;
  varying vec2 vUv;
  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    float ringPos = 0.28 + uProgress * 0.68;
    float band = exp(-pow((r - ringPos) * 16.0, 2.0));
    float env = (1.0 - smoothstep(0.55, 1.0, uProgress)) * (1.0 - smoothstep(0.84, 1.0, r));
    gl_FragColor = vec4(uColor, band * env * 0.85);
  }
`

const SMOKE_FRAG = /* glsl */ `
  uniform float uProgress;
  uniform vec3 uColor;
  varying vec2 vUv;
  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    float a = atan(p.y, p.x);
    float puffs = 0.0;
    for (int i = 0; i < 6; i++) {
      float ang = float(i) * 1.0472 + uProgress * 1.4;
      float dist = 0.22 + uProgress * 0.46;
      vec2 c = vec2(cos(ang), sin(ang)) * dist;
      float d = length(p - c);
      puffs += smoothstep(0.32, 0.05, d);
    }
    float env = sin(clamp(uProgress, 0.0, 1.0) * 3.14159);
    gl_FragColor = vec4(uColor, clamp(puffs * 0.48 * env, 0.0, 0.72));
  }
`

interface TalismanPowerEffectsProps {
  id: ZodiacId
  accent: string
  geometry: THREE.BufferGeometry
  talismanMap: THREE.Texture
  powerElapsedRef: { current: number }
  isThisActive: boolean
}

/**
 * Renders each Talisman's canonical Jackie Chan Adventures activation starburst + signature power VFX.
 */
export function TalismanPowerEffects({
  id,
  accent,
  geometry,
  talismanMap,
  powerElapsedRef,
  isThisActive,
}: TalismanPowerEffectsProps) {
  const burstMatRef = useRef<THREE.ShaderMaterial>(null)
  const ringMatRef = useRef<THREE.ShaderMaterial>(null)
  const smokeMatRef = useRef<THREE.ShaderMaterial>(null)

  const ghostARef = useRef<THREE.Mesh>(null)
  const ghostAMatRef = useRef<THREE.MeshBasicMaterial>(null)
  const ghostBRef = useRef<THREE.Mesh>(null)
  const ghostBMatRef = useRef<THREE.MeshBasicMaterial>(null)
  const ghostCRef = useRef<THREE.Mesh>(null)
  const ghostCMatRef = useRef<THREE.MeshBasicMaterial>(null)
  const beamsRef = useRef<THREE.Group>(null)
  const beamMatARef = useRef<THREE.MeshBasicMaterial>(null)
  const beamMatBRef = useRef<THREE.MeshBasicMaterial>(null)

  const accentColor = useMemo(() => new THREE.Color(accent), [accent])
  const burstColor = useMemo(() => {
    if (id === "dragon") return new THREE.Color("#fb923c")
    if (id === "snake") return new THREE.Color("#6ee7b7")
    if (id === "rooster") return new THREE.Color("#93c5fd")
    if (id === "horse") return new THREE.Color("#fef08a")
    return new THREE.Color("#fde68a")
  }, [id])

  useFrame(() => {
    const t = powerElapsedRef.current
    const active = isThisActive && t >= 0

    // 1. Classic Show Sunburst Flash (0.0s .. 0.62s)
    if (burstMatRef.current) {
      const p = active && t < 0.62 ? t / 0.62 : 0
      burstMatRef.current.uniforms.uProgress.value = p
    }

    // 2. Radial Power Wave Ring (Ox, Dragon, Horse, Rooster, Dog, Snake)
    if (ringMatRef.current) {
      const hasRing = ["ox", "dragon", "horse", "rooster", "dog", "snake"].includes(id)
      const p = active && hasRing && t > 0.08 && t < 1.25 ? (t - 0.08) / 1.17 : 0
      ringMatRef.current.uniforms.uProgress.value = p
    }

    // 3. Monkey Shapeshifting Smoke Puff (0.08s .. 1.15s)
    if (smokeMatRef.current) {
      const p = active && id === "monkey" && t > 0.08 && t < 1.15 ? (t - 0.08) / 1.07 : 0
      smokeMatRef.current.uniforms.uProgress.value = p
    }

    // 4. Ghost Clones: Tiger Yin-Yang Split / Rabbit Speed Afterimages / Goat Astral Projection
    const gA = ghostARef.current
    const gB = ghostBRef.current
    const gC = ghostCRef.current
    const mA = ghostAMatRef.current
    const mB = ghostBMatRef.current
    const mC = ghostCMatRef.current

    if (gA && gB && gC && mA && mB && mC) {
      gA.visible = false
      gB.visible = false
      gC.visible = false

      if (active && id === "tiger" && t > 0.12 && t < 1.75) {
        // Yin (dark slate) & Yang (bright ivory) split left & right then reunite
        const env = Math.sin(((t - 0.12) / 1.63) * Math.PI)
        const offset = env * 0.72
        gA.visible = true
        gB.visible = true
        gA.position.set(-offset, 0, 0.06)
        gB.position.set(offset, 0, 0.06)
        mA.color.set("#1e293b")
        mB.color.set("#f8fafc")
        mA.opacity = env * 0.72
        mB.opacity = env * 0.72
      } else if (active && id === "rabbit" && t > 0.02 && t < 0.92) {
        // 3 Violet-white supersonic afterimage trails whipping in behind the stone
        const rem = 1 - (t - 0.02) / 0.9
        gA.visible = true
        gB.visible = true
        gC.visible = true
        gA.position.set(rem * 0.55, 0, -0.18)
        gB.position.set(rem * 1.15, 0, -0.36)
        gC.position.set(rem * 1.85, 0, -0.54)
        mA.color.set("#d8b4fe")
        mB.color.set("#a855f7")
        mC.color.set("#7e22ce")
        mA.opacity = rem * 0.55
        mB.opacity = rem * 0.38
        mC.opacity = rem * 0.22
      } else if (active && id === "goat" && t > 0.18 && t < 2.2) {
        // Translucent glowing astral spirit floats upward and forward out of the physical stone
        const env = Math.sin(((t - 0.18) / 2.02) * Math.PI)
        gA.visible = true
        gA.position.set(env * 0.14, env * 0.44, env * 0.62)
        mA.color.set("#5eead4")
        mA.opacity = env * 0.55
      }
    }

    // 5. Pig Heat Vision Twin Beams (0.15s .. 1.15s)
    if (beamsRef.current && beamMatARef.current && beamMatBRef.current) {
      if (active && id === "pig" && t > 0.15 && t < 1.15) {
        const env = Math.sin(((t - 0.15) / 1.0) * Math.PI)
        beamsRef.current.visible = true
        beamMatARef.current.opacity = env * 0.85
        beamMatBRef.current.opacity = env * 0.85
      } else {
        beamsRef.current.visible = false
      }
    }
  })

  return (
    <group>
      {/* Reference Show Activation Starburst Rays */}
      <mesh position={[0, 0, 0.26]}>
        <planeGeometry args={[3.5, 3.5]} />
        <shaderMaterial
          ref={burstMatRef}
          vertexShader={BURST_VERT}
          fragmentShader={BURST_FRAG}
          uniforms={{
            uProgress: { value: 0 },
            uColor: { value: burstColor },
          }}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Expanding Power Shockwave / Aura Ring */}
      <mesh position={[0, 0, -0.08]}>
        <planeGeometry args={[4.2, 4.2]} />
        <shaderMaterial
          ref={ringMatRef}
          vertexShader={BURST_VERT}
          fragmentShader={RING_FRAG}
          uniforms={{
            uProgress: { value: 0 },
            uColor: { value: accentColor },
          }}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Monkey Shapeshifting Smoke Puff */}
      <mesh position={[0, 0, 0.22]}>
        <planeGeometry args={[3.1, 3.1]} />
        <shaderMaterial
          ref={smokeMatRef}
          vertexShader={BURST_VERT}
          fragmentShader={SMOKE_FRAG}
          uniforms={{
            uProgress: { value: 0 },
            uColor: { value: new THREE.Color("#f0abfc") },
          }}
          transparent
          depthWrite={false}
        />
      </mesh>

      {/* Ghost / Split / Speed Clones (Tiger Yin-Yang, Rabbit Afterimages, Goat Astral) */}
      <mesh ref={ghostARef} geometry={geometry} visible={false}>
        <meshBasicMaterial ref={ghostAMatRef} map={talismanMap} transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh ref={ghostBRef} geometry={geometry} visible={false}>
        <meshBasicMaterial ref={ghostBMatRef} map={talismanMap} transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh ref={ghostCRef} geometry={geometry} visible={false}>
        <meshBasicMaterial ref={ghostCMatRef} map={talismanMap} transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Pig Heat Vision Twin Laser Beams */}
      <group ref={beamsRef} visible={false}>
        <mesh position={[-0.14, 0.14, 0.95]} rotation={[Math.PI / 2 + 0.16, 0, 0]}>
          <cylinderGeometry args={[0.025, 0.065, 1.8, 12]} />
          <meshBasicMaterial ref={beamMatARef} color="#fb7185" transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
        <mesh position={[0.14, 0.14, 0.95]} rotation={[Math.PI / 2 + 0.16, 0, 0]}>
          <cylinderGeometry args={[0.025, 0.065, 1.8, 12]} />
          <meshBasicMaterial ref={beamMatBRef} color="#fb7185" transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      </group>
    </group>
  )
}
