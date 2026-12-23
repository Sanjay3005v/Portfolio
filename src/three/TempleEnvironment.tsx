import { Suspense, useMemo, useRef } from "react"
import { useFrame, useLoader } from "@react-three/fiber"
import { useGLTF } from "@react-three/drei"
import * as THREE from "three"

const PROP_URLS = [
  "/models/props/altar-stone.glb",
  "/models/props/pillar-large.glb",
  "/models/props/lantern-candle.glb",
  "/models/props/rocks-tall.glb",
] as const

PROP_URLS.forEach((u) => useGLTF.preload(u, false, true))

function ClonedProp({
  url,
  position,
  rotation = [0, 0, 0],
  scale = 1,
}: {
  url: string
  position: [number, number, number]
  rotation?: [number, number, number]
  scale?: number
}) {
  const { scene } = useGLTF(url, false, true)
  const cloned = useMemo(() => scene.clone(), [scene])
  return <primitive object={cloned} position={position} rotation={rotation} scale={scale} />
}

const SKY_VERT = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`

const SKY_FRAG = /* glsl */ `
  uniform sampler2D uRefTex;
  varying vec3 vWorldPos;
  varying vec2 vUv;
  void main() {
    float h = clamp((normalize(vWorldPos).y + 0.15) * 1.1, 0.0, 1.0);
    vec3 abyss = vec3(0.025, 0.038, 0.098);
    vec3 indigo = vec3(0.055, 0.088, 0.215);
    vec3 mist = vec3(0.16, 0.11, 0.22);
    vec3 texSample = texture2D(uRefTex, vec2(vUv.x * 1.5, clamp(h * 0.8 + 0.1, 0.0, 1.0))).rgb;
    vec3 base = mix(mist, indigo, smoothstep(0.0, 0.45, h));
    base = mix(base, abyss, smoothstep(0.45, 0.95, h));
    // Subtle atmospheric reference tint from Poly Haven twilight sky
    vec3 finalCol = mix(base, base * (0.75 + texSample * 0.45), 0.35);
    gl_FragColor = vec4(finalCol, 1.0);
  }
`

/**
 * Twilight Ink & Jade Temple Courtyard with Misty Mountain Silhouette, Kenney CC0 Stone Props,
 * and Instanced Drifting Lantern Embers + Falling Petals.
 */
export function TempleEnvironment({ isMobile }: { isMobile: boolean }) {
  const refTex = useLoader(THREE.TextureLoader, "/textures/mountain-ref.png")
  const lanternCount = isMobile ? 16 : 30
  const petalCount = isMobile ? 28 : 60

  const lanternsRef = useRef<THREE.InstancedMesh>(null)
  const petalsRef = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const skyUniforms = useMemo(
    () => ({
      uRefTex: { value: refTex },
    }),
    [refTex],
  )

  const lanternSeeds = useMemo(
    () =>
      Array.from({ length: lanternCount }, (_, i) => ({
        angle: (i / lanternCount) * Math.PI * 2,
        r: 7.5 + (i % 5) * 2.2,
        yBase: -2.2 + (i % 6) * 1.4,
        speed: 0.18 + (i % 4) * 0.07,
        scale: 0.09 + (i % 3) * 0.035,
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

  // Mountain ridge ring silhouettes built as paper-cut ink layers
  const ridges = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2
        const dist = 20 + (i % 3) * 3.5
        return {
          pos: [Math.cos(a) * dist, -3.5 + (i % 2) * 0.9, Math.sin(a) * dist] as [
            number,
            number,
            number,
          ],
          rotY: -a + Math.PI / 2,
          scaleX: 4.8 + (i % 4) * 1.3,
          scaleY: 5.5 + (i % 3) * 2.4,
          col: i % 2 === 0 ? "#0c132b" : "#121b3b",
        }
      }),
    [],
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
      {/* Celestial Sky Gradient Dome */}
      <mesh scale={46}>
        <sphereGeometry args={[1, 24, 16]} />
        <shaderMaterial
          vertexShader={SKY_VERT}
          fragmentShader={SKY_FRAG}
          uniforms={skyUniforms}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Distant Ink-Paper Misty Mountain Silhouette Ring */}
      {ridges.map((r, i) => (
        <mesh
          key={i}
          position={r.pos}
          rotation={[0, r.rotY, 0]}
          scale={[r.scaleX, r.scaleY, 1.5]}
        >
          <coneGeometry args={[1, 1.6, 4]} />
          <meshBasicMaterial color={r.col} transparent opacity={0.85} />
        </mesh>
      ))}

      {/* Temple Courtyard Sanctuary Floor */}
      <mesh position={[0, -3.15, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[15, 36]} />
        <meshToonMaterial color="#0b1126" />
      </mesh>
      <mesh position={[0, -3.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.4, 3.62, 48]} />
        <meshBasicMaterial color="#2ec492" transparent opacity={0.35} />
      </mesh>
      <mesh position={[0, -3.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[5.8, 5.95, 48]} />
        <meshBasicMaterial color="#e2b857" transparent opacity={0.25} />
      </mesh>

      {/* Real Kenney CC0 Temple Props inside Suspense */}
      <Suspense fallback={null}>
        <group position={[0, -3.1, 0]}>
          <ClonedProp url="/models/props/altar-stone.glb" position={[0, 0, 0]} scale={1.7} />
          {[0, 1, 2, 3, 4, 5].map((idx) => {
            const a = (idx / 6) * Math.PI * 2 + Math.PI / 6
            return (
              <group key={idx}>
                <ClonedProp
                  url="/models/props/pillar-large.glb"
                  position={[Math.cos(a) * 6.8, 0, Math.sin(a) * 6.8]}
                  rotation={[0, -a, 0]}
                  scale={1.85}
                />
                <ClonedProp
                  url="/models/props/lantern-candle.glb"
                  position={[Math.cos(a + 0.28) * 5.2, 0, Math.sin(a + 0.28) * 5.2]}
                  scale={1.25}
                />
              </group>
            )
          })}
          {[0.4, 2.3, 4.1, 5.5].map((ang, idx) => (
            <ClonedProp
              key={idx}
              url="/models/props/rocks-tall.glb"
              position={[Math.cos(ang) * 9.5, -0.2, Math.sin(ang) * 9.5]}
              rotation={[0, ang, 0]}
              scale={2.4}
            />
          ))}
        </group>
      </Suspense>

      {/* Instanced Floating Temple Lantern Embers */}
      <instancedMesh ref={lanternsRef} args={[undefined, undefined, lanternCount]}>
        <cylinderGeometry args={[0.85, 0.72, 1, 8]} />
        <meshBasicMaterial color="#fb923c" transparent opacity={0.82} toneMapped={false} />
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
