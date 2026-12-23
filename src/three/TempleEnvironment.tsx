import { useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { getCarvedStoneTextures, getVaultBackdropTexture } from "./toonMaterials"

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
    float h = clamp((normalize(vWorldPos).y + 0.18) * 1.08, 0.0, 1.0);
    vec3 abyss = vec3(0.022, 0.032, 0.085);
    vec3 indigo = vec3(0.055, 0.085, 0.21);
    vec3 mist = vec3(0.11, 0.095, 0.19);
    vec3 base = mix(mist, indigo, smoothstep(0.0, 0.42, h));
    base = mix(base, abyss, smoothstep(0.42, 0.95, h));
    gl_FragColor = vec4(base, 1.0);
  }
`

const BACKDROP_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const BACKDROP_FRAG = /* glsl */ `
  uniform sampler2D uTex;
  varying vec2 vUv;
  void main() {
    // Flip horizontal UV on BackSide concave cylinder so artwork reads naturally left-to-right
    vec2 uv = vec2(1.0 - vUv.x, vUv.y);
    vec3 col = texture2D(uTex, uv).rgb;
    float edgeX = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
    float edgeY = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.82, vUv.y);
    float alpha = edgeX * edgeY * 0.92;
    gl_FragColor = vec4(col, alpha);
  }
`

/**
 * Hand-Painted Twilight Pagoda Mountain Cyclorama Backdrop, Octagonal Jade-Gold
 * Sanctuary Dais, and Instanced Drifting Lantern Embers + Falling Petals.
 */
export function TempleEnvironment({ isMobile }: { isMobile: boolean }) {
  const backdropTex = useMemo(() => getVaultBackdropTexture(), [])
  const stoneTex = useMemo(() => getCarvedStoneTextures(), [])

  const lanternCount = isMobile ? 16 : 30
  const petalCount = isMobile ? 28 : 56

  const lanternsRef = useRef<THREE.InstancedMesh>(null)
  const petalsRef = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const backdropUniforms = useMemo(
    () => ({
      uTex: { value: backdropTex },
    }),
    [backdropTex],
  )

  const lanternSeeds = useMemo(
    () =>
      Array.from({ length: lanternCount }, (_, i) => ({
        angle: Math.PI * 1.15 + (i / lanternCount) * Math.PI * 0.7,
        r: 13.5 + (i % 5) * 2.4,
        yBase: -1.5 + (i % 6) * 1.4,
        speed: 0.14 + (i % 4) * 0.05,
        scale: 0.06 + (i % 3) * 0.025,
      })),
    [lanternCount],
  )

  const petalSeeds = useMemo(
    () =>
      Array.from({ length: petalCount }, (_, i) => ({
        x: ((i % 13) - 6) * 1.65,
        yOff: (i / petalCount) * 10,
        z: ((i % 9) - 4) * 1.5 - 1.5,
        sway: 0.5 + (i % 5) * 0.3,
        scale: 0.045 + (i % 3) * 0.018,
      })),
    [petalCount],
  )

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()

    if (lanternsRef.current) {
      for (let i = 0; i < lanternCount; i++) {
        const s = lanternSeeds[i]
        const y = ((s.yBase + t * s.speed + 4) % 9) - 3
        const a = s.angle + t * 0.04
        dummy.position.set(
          Math.cos(a) * s.r,
          y + Math.sin(t * 1.3 + i) * 0.18,
          Math.sin(a) * s.r - 1.5,
        )
        dummy.rotation.set(0, a, 0)
        dummy.scale.set(s.scale, s.scale * 1.45, s.scale)
        dummy.updateMatrix()
        lanternsRef.current.setMatrixAt(i, dummy.matrix)
      }
      lanternsRef.current.instanceMatrix.needsUpdate = true
    }

    if (petalsRef.current) {
      for (let i = 0; i < petalCount; i++) {
        const s = petalSeeds[i]
        const y = 6.5 - ((s.yOff + t * 0.42) % 10.5)
        dummy.position.set(
          s.x + Math.sin(t * 0.9 + i) * s.sway,
          y,
          s.z + Math.cos(t * 0.7 + i) * 0.35,
        )
        dummy.rotation.set(t + i, t * 1.3, i * 0.5)
        dummy.scale.set(s.scale * 1.4, s.scale * 0.65, s.scale * 0.3)
        dummy.updateMatrix()
        petalsRef.current.setMatrixAt(i, dummy.matrix)
      }
      petalsRef.current.instanceMatrix.needsUpdate = true
    }
  })

  return (
    <group>
      {/* Seamless Midnight Indigo Sky Dome */}
      <mesh scale={54}>
        <sphereGeometry args={[1, 24, 16]} />
        <shaderMaterial
          vertexShader={SKY_VERT}
          fragmentShader={SKY_FRAG}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Curved Sumi-e Pagoda Twilight Panoramic Backdrop */}
      <mesh position={[0, 1.4, 2]}>
        <cylinderGeometry
          args={[26, 26, 17, 48, 1, true, Math.PI * 0.66, Math.PI * 0.68]}
        />
        <shaderMaterial
          vertexShader={BACKDROP_VERT}
          fragmentShader={BACKDROP_FRAG}
          uniforms={backdropUniforms}
          side={THREE.BackSide}
          transparent
          depthWrite={false}
        />
      </mesh>

      {/* Sculpted Octagonal Obsidian & Jade Sanctuary Dais */}
      <group position={[0, -3.15, 0]}>
        <mesh receiveShadow>
          <cylinderGeometry args={[6.2, 6.9, 0.45, 8]} />
          <meshStandardMaterial
            color="#121932"
            map={stoneTex.map}
            bumpMap={stoneTex.bumpMap}
            bumpScale={0.03}
            roughness={0.78}
            metalness={0.14}
          />
        </mesh>
        <mesh position={[0, 0.24, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 8]}>
          <ringGeometry args={[3.15, 3.35, 8]} />
          <meshBasicMaterial color="#2ec492" transparent opacity={0.48} />
        </mesh>
        <mesh position={[0, 0.24, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 8]}>
          <ringGeometry args={[5.4, 5.56, 8]} />
          <meshBasicMaterial color="#e2b857" transparent opacity={0.34} />
        </mesh>
      </group>

      {/* Distant Background Temple Lantern Embers (strictly behind the orbit ring) */}
      <instancedMesh ref={lanternsRef} args={[undefined, undefined, lanternCount]}>
        <sphereGeometry args={[0.75, 8, 8]} />
        <meshBasicMaterial color="#fb923c" transparent opacity={0.5} />
      </instancedMesh>

      {/* Instanced Slow-Falling Sakura / Jade Ink Petals */}
      <instancedMesh ref={petalsRef} args={[undefined, undefined, petalCount]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          color="#fda4af"
          transparent
          opacity={0.72}
          side={THREE.DoubleSide}
        />
      </instancedMesh>
    </group>
  )
}
