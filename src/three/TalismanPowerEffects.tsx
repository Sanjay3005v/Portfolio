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

const PIG_EYE_FLARE_FRAG = /* glsl */ `
  uniform float uIntensity;
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);

    // Tight incandescent eye core + fiery crimson-orange glow
    float core = exp(-r * r * 90.0);
    float halo = exp(-r * r * 14.0);

    // Crisp 4-point anime lens glint
    float hSpike = exp(-abs(p.y) * 24.0) * exp(-abs(p.x) * 3.0);
    float vSpike = exp(-abs(p.x) * 24.0) * exp(-abs(p.y) * 3.0);
    float crossFlare = (hSpike + vSpike) * (0.85 + 0.15 * sin(uTime * 24.0));

    float edgeFade = 1.0 - smoothstep(0.6, 1.0, r);
    float alpha = (core * 0.95 + halo * 0.58 + crossFlare * 0.68) * edgeFade * uIntensity;

    vec3 crimson = vec3(0.96, 0.10, 0.12);
    vec3 gold = vec3(1.0, 0.58, 0.12);
    vec3 whiteHot = vec3(1.0, 0.96, 0.78);

    vec3 col = mix(crimson, gold, clamp(halo * 0.85 + crossFlare * 0.55, 0.0, 1.0));
    col = mix(col, whiteHot, clamp(core * 1.15 + crossFlare * 0.3, 0.0, 1.0));

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.96));
  }
`

const PIG_BEAM_FRAG = /* glsl */ `
  uniform float uExtend;
  uniform float uFade;
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    float x = vUv.x;
    float y = abs(vUv.y - 0.5) * 2.0;

    // Smooth origin feather + razor-sharp dynamic tip extension
    float originMask = smoothstep(0.0, 0.025, x);
    float tipMask = 1.0 - smoothstep(max(0.01, uExtend - 0.10), max(0.02, uExtend), x);
    float farFade = 1.0 - smoothstep(0.72, 1.0, x);
    float axialMask = originMask * tipMask * farFade;

    // High-contrast fiery anime beam: sharp white-gold needle spine + crimson thermal sheath
    float wobble = 1.0 + 0.12 * sin(x * 26.0 - uTime * 34.0);
    float spine = exp(-y * y * 92.0 * wobble);
    float jacket = exp(-y * y * 24.0);
    float aura = exp(-y * y * 7.5);

    // Rapid energy shock pulses racing away from the eye
    float wave = 0.78 + 0.22 * sin(x * 38.0 - uTime * 32.0);
    float rings = pow(max(0.0, sin(x * 22.0 - uTime * 20.0)), 6.0) * exp(-y * y * 10.0) * 0.45;
    float alpha = (spine * 0.62 + jacket * 0.42 * wave + aura * 0.20 + rings) * axialMask * uFade;

    vec3 crimson = vec3(0.96, 0.08, 0.10);
    vec3 orange = vec3(1.0, 0.46, 0.08);
    vec3 whiteGold = vec3(1.0, 0.96, 0.75);

    vec3 col = mix(crimson, orange, clamp(jacket * 1.15, 0.0, 1.0));
    col = mix(col, whiteGold, clamp(spine * 1.1, 0.0, 1.0));

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.95));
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

  const accentColor = useMemo(() => new THREE.Color(accent), [accent])
  const burstColor = useMemo(() => {
    if (id === "dragon" || id === "pig") return new THREE.Color("#fb923c")
    if (id === "snake") return new THREE.Color("#6ee7b7")
    if (id === "rooster") return new THREE.Color("#93c5fd")
    if (id === "horse") return new THREE.Color("#fef08a")
    return new THREE.Color("#fde68a")
  }, [id])

  useFrame(() => {
    const t = powerElapsedRef.current
    const active = isThisActive && t >= 0

    // 1. Classic Show Sunburst Flash (shorter for Pig so the optical beam reads clearly)
    if (burstMatRef.current) {
      const burstDur = id === "pig" ? 0.34 : 0.62
      const p = active && t < burstDur ? t / burstDur : 0
      burstMatRef.current.uniforms.uProgress.value = p
    }

    // 2. Radial Power Wave Ring
    if (ringMatRef.current) {
      const hasRing = ["ox", "dragon", "horse", "rooster", "dog", "snake", "pig"].includes(id)
      const p = active && hasRing && t > 0.08 && t < 1.05 ? (t - 0.08) / 0.97 : 0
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
    </group>
  )
}

interface PigHeatVisionProps {
  powerElapsedRef: { current: number }
  isThisActive: boolean
}

const PIG_EYE_LOCAL_X = 0.054
const PIG_EYE_LOCAL_Y = 0.147
const PIG_EYE_LOCAL_Z = 0.196
const BEAM_LENGTH = 3.25
const BEAM_WIDTH = 0.28
const BLADE_ANGLES = [0, Math.PI / 3, (2 * Math.PI) / 3] as const

/**
 * Mounted inside the spinning stone group so the glowing eye flare and
 * tapered thermal beam stay locked directly onto the Pig's carved eye.
 */
export function PigHeatVision({ powerElapsedRef, isThisActive }: PigHeatVisionProps) {
  const groupRef = useRef<THREE.Group>(null)
  const flareMatRef = useRef<THREE.ShaderMaterial>(null)
  const beamMatRefs = useRef<(THREE.ShaderMaterial | null)[]>([])

  const flareUniforms = useMemo(
    () => ({
      uIntensity: { value: 0 },
      uTime: { value: 0 },
    }),
    [],
  )

  const beamUniformsList = useMemo(
    () =>
      BLADE_ANGLES.map(() => ({
        uExtend: { value: 0 },
        uFade: { value: 0 },
        uTime: { value: 0 },
      })),
    [],
  )

  useFrame(({ clock }) => {
    const grp = groupRef.current
    if (!grp) return

    const t = powerElapsedRef.current
    const active = isThisActive && t >= 0.04 && t < 2.0

    grp.visible = active
    if (!active) return

    const elapsed = clock.getElapsedTime()

    // Stage 1: Carved eye ignites cleanly before the beam fires
    let flareIntensity = 0
    if (t < 0.22) {
      flareIntensity = (t - 0.04) / 0.18
    } else if (t < 1.62) {
      flareIntensity = 1.0 + Math.sin((t - 0.22) * 26.0) * 0.12
    } else {
      flareIntensity = Math.max(0, 1.0 - (t - 1.62) / 0.38)
    }

    if (flareMatRef.current) {
      flareMatRef.current.uniforms.uIntensity.value = flareIntensity
      flareMatRef.current.uniforms.uTime.value = elapsed
    }

    // Stage 2: Precision thermal beam shoots outward along the Pig's gaze (0.14s .. 1.92s)
    let extend = 0
    let fade = 0
    if (t >= 0.14 && t < 1.92) {
      extend = Math.min(1, (t - 0.14) / 0.22)
      if (t < 0.24) {
        fade = (t - 0.14) / 0.1
      } else if (t < 1.54) {
        fade = 1.0
      } else {
        fade = Math.max(0, 1.0 - (t - 1.54) / 0.38)
      }
    }

    for (const mat of beamMatRefs.current) {
      if (!mat) continue
      mat.uniforms.uExtend.value = extend
      mat.uniforms.uFade.value = fade
      mat.uniforms.uTime.value = elapsed
    }
  })

  return (
    <group
      ref={groupRef}
      visible={false}
      position={[PIG_EYE_LOCAL_X, PIG_EYE_LOCAL_Y, PIG_EYE_LOCAL_Z]}
    >
      {/* Blazing 4-point optical charge flare seated flush on the carved Pig eye */}
      <mesh>
        <planeGeometry args={[0.52, 0.52]} />
        <shaderMaterial
          ref={flareMatRef}
          vertexShader={BURST_VERT}
          fragmentShader={PIG_EYE_FLARE_FRAG}
          uniforms={flareUniforms}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* 3-blade star prism beam aimed forward & down-left along the carved Pig's line of sight */}
      <group rotation={[0.18, -0.58, 0]}>
        {BLADE_ANGLES.map((angle, idx) => (
          <group key={angle} rotation={[0, 0, angle]}>
            <mesh position={[0, 0, BEAM_LENGTH / 2]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[BEAM_LENGTH, BEAM_WIDTH]} />
              <shaderMaterial
                ref={(el) => {
                  beamMatRefs.current[idx] = el
                }}
                vertexShader={BURST_VERT}
                fragmentShader={PIG_BEAM_FRAG}
                uniforms={beamUniformsList[idx]}
                transparent
                side={THREE.DoubleSide}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}
