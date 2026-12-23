import { forwardRef, useImperativeHandle, useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import gsap from "gsap"
import type { PowerHandle, PowerProps } from "./types"
import { playSfx } from "../utils/sound"

const HAZE_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uStrength;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  void main() {
    vUv = uv;
    float wave = sin(position.y * 7.0 + uTime * 9.0) * 0.08 * uStrength;
    vec3 displaced = position + normal * wave;
    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    vViewPos = -mvPos.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`

const HAZE_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uStrength;
  uniform vec3 uColor;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  void main() {
    vec3 viewDir = normalize(vViewPos);
    float fresnel = pow(1.0 - max(0.0, dot(viewDir, normalize(vNormal))), 2.2);
    float shimmer = 0.55 + 0.45 * sin(vUv.y * 28.0 - uTime * 11.0 + vUv.x * 8.0);
    float alpha = clamp((fresnel * 0.9 + 0.15) * shimmer * uStrength, 0.0, 0.92);
    vec3 col = mix(uColor, vec3(0.75, 1.0, 0.92), fresnel * 0.65);
    gl_FragColor = vec4(col, alpha);
  }
`

/**
 * Snake — Veilscale Stone Power:
 * Stealth refraction: custom GLSL heat-haze shader ripples around the stone as it fades out and snaps back.
 */
const SnakePower = forwardRef<PowerHandle, PowerProps>(function SnakePower(
  { accent, stoneGroupRef },
  ref,
) {
  const hazeRef = useRef<THREE.Mesh>(null)
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uStrength: { value: 0 },
      uColor: { value: new THREE.Color(accent) },
    }),
    [accent],
  )

  useFrame(({ clock }) => {
    const mat = hazeRef.current?.material as THREE.ShaderMaterial | undefined
    if (mat?.uniforms?.uTime) {
      mat.uniforms.uTime.value = clock.getElapsedTime()
    }
  })

  useImperativeHandle(ref, () => ({
    play: () =>
      new Promise<void>((resolve) => {
        const mesh = hazeRef.current
        const stone = stoneGroupRef?.current
        if (!mesh) {
          resolve()
          return
        }
        const mat = mesh.material as THREE.ShaderMaterial
        mesh.visible = true
        mat.uniforms.uStrength.value = 0
        playSfx("whoosh", 0.45)

        const tl = gsap.timeline({
          onComplete: () => {
            if (stone) stone.scale.setScalar(1)
            mesh.visible = false
            resolve()
          },
        })

        tl.to(mat.uniforms.uStrength, { value: 1.25, duration: 0.35, ease: "power2.out" })
        if (stone) {
          tl.to(stone.scale, { x: 0.12, y: 0.12, z: 0.12, duration: 0.32, ease: "power3.in" }, "<")
          tl.to(stone.scale, { x: 1.08, y: 1.08, z: 1.08, duration: 0.38, ease: "back.out(2.2)" })
          tl.to(stone.scale, { x: 1, y: 1, z: 1, duration: 0.16 })
        }
        tl.to(mat.uniforms.uStrength, { value: 0, duration: 0.45, ease: "power2.in" }, "-=0.35")
      }),
  }))

  return (
    <mesh ref={hazeRef} visible={false}>
      <icosahedronGeometry args={[1.05, 3]} />
      <shaderMaterial
        vertexShader={HAZE_VERT}
        fragmentShader={HAZE_FRAG}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
})

export default SnakePower
