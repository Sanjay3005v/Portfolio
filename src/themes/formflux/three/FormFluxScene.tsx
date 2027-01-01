import { useEffect, useMemo, useRef } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { OrbitControls } from "@react-three/drei"
import { Bloom, EffectComposer } from "@react-three/postprocessing"
import * as THREE from "three"
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib"
import { useInkTheme } from "../../../ink/theme"
import {
  DENSE_CHARS,
  RAMP_CHARS,
  SPARSE_CHARS,
  SYMBOLS,
  createGlyphAtlasTexture,
  stringToLayers,
} from "../engine/atlas"
import { buildGridIndices, frames, mulberry32, smooth } from "../engine/geometry"
import { Typeset } from "../engine/sampling"
import type { Episode, EpisodeId, PixelLayerSpec } from "../engine/types"
import { instantiateEpisode } from "../episodes"
import { useFormFluxStore } from "../store/useFormFluxStore"
import { attachWebGLContextLossHandler } from "../../../utils/webgl"
import { GLYPH_FRAG, GLYPH_VERT, SHEET_FRAG, SHEET_VERT } from "./shaders"

interface PreparedEpisode {
  episode: Episode
  typeset: Typeset
  sheetPositions: Float32Array
  sheetInfo: Float32Array
  sheetIndices: Uint32Array
  vertexBirths: Float32Array
  vertexParts: Float32Array
  glyphPos: Float32Array
  glyphTan: Float32Array
  glyphNrm: Float32Array
  glyphSource: Float32Array
  glyphInfoA: Float32Array
  glyphInfoB: Float32Array
  baseGain: Float32Array
  baseLoose: Float32Array
  flatP: Float32Array
  flatT: Float32Array
  flatN: Float32Array
  partOffsets: number[]
  paletteFlat: number[]
  glossFlat: number[]
  rampedFlat: number[]
  reliefFlat: number[]
  cues: ReturnType<Episode["cues"]>
}

function prepareEpisode(episode: Episode, isMobile: boolean): PreparedEpisode {
  const restPose = episode.pose(episode.restTime)
  const births = episode.births()
  const tones = episode.tones()
  const cues = episode.cues()

  const glyphScaleMult = isMobile ? 1.24 : 1.0
  const typeset = new Typeset(episode.parts, restPose, births, glyphScaleMult)
  const rng = mulberry32(7)

  const count = typeset.count
  const seed = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    seed[i] = rng()
    typeset.birth[i] += 0.22 * seed[i]
  }

  let totalVerts = 0
  for (const part of episode.parts) {
    const s = restPose[part.name]
    totalVerts += s.n * s.nu * s.nv
  }

  const flatTones = new Float32Array(totalVerts)
  const vertexBirths = new Float32Array(totalVerts)
  const vertexParts = new Float32Array(totalVerts)
  const partOffsets: number[] = []
  let vCursor = 0

  for (let pIdx = 0; pIdx < episode.parts.length; pIdx++) {
    partOffsets.push(vCursor)
    const part = episode.parts[pIdx]
    const bArr = births[part.name]
    const tArr = tones[part.name]
    flatTones.set(tArr, vCursor)
    vertexBirths.set(bArr, vCursor)
    vertexParts.fill(pIdx, vCursor, vCursor + bArr.length)
    vCursor += bArr.length
  }

  const gatheredTone = typeset.gatherScalar(flatTones)
  const baseGain = new Float32Array(count)
  const baseLoose = new Float32Array(count)
  const release = new Float32Array(count)
  const chars = new Float32Array(count)
  const glyphSource = new Float32Array(count * 3)

  for (let i = 0; i < count; i++) {
    baseGain[i] = episode.parts[typeset.part[i]].lift ?? 1.0
    if (episode.driftShare > 0 && rng() < episode.driftShare) {
      release[i] = episode.driftFrom + rng() * (episode.driftUntil - episode.driftFrom)
    } else {
      release[i] = 1e6
    }
  }

  // Assign real code characters per row from the active cue at that birth moment
  const allowedSym = new Set((SYMBOLS + "()._:,*-/").split(""))
  const rowEnds = [...typeset.rowStart.slice(1), count]
  const cam0 = episode.camera(episode.restTime)

  for (let r = 0; r < typeset.rowStart.length; r++) {
    const a = typeset.rowStart[r]
    const b = rowEnds[r]
    const moment = episode.formed ? rng() * episode.duration : Math.max(0, typeset.birth[a])

    let cueIdx = 0
    for (let c = 0; c < cues.length; c++) {
      if (moment >= cues[c].start) cueIdx = c
    }
    const cue = cues[cueIdx]
    const cueEnd = cueIdx + 1 < cues.length ? cues[cueIdx + 1].start : episode.duration
    const k = clampVal((moment - cue.start) / Math.max(cueEnd - cue.start, 0.1), 0, 1)
    const lineFloat = Math.min(k * 1.06, 1.0) * (cue.codeLines.length - 1)
    const lineIdx = Math.min(cue.codeLines.length - 1, Math.round(lineFloat))
    const rawLine = cue.codeLines[lineIdx] ?? "return pose"

    let text = ""
    const cols: number[] = []
    for (let chI = 0; chI < rawLine.length; chI++) {
      const ch = rawLine[chI]
      if (ch === " ") continue
      if (episode.formed) {
        if (/[a-zA-Z0-9]/.test(ch) || allowedSym.has(ch)) {
          text += ch
          cols.push(chI)
        }
      } else {
        text += ch
        cols.push(chI)
      }
    }
    if (!text) {
      text = "#"
      cols.push(0)
    }

    const partChars = episode.parts[typeset.part[a]].chars
    const finalStr = partChars || text
    const layers = stringToLayers(finalStr)

    for (let idx = a; idx < b; idx++) {
      const pick = typeset.column[idx] % layers.length
      chars[idx] = layers[pick]
      const col = cols[pick % cols.length] ?? pick
      // Place origin along bottom code line below camera target
      const sx = -2.2 + (col / 58) * 4.4
      const sy = cam0.target[1] - 3.6 - rng() * 0.4
      const sz = cam0.target[2] + (rng() - 0.5) * 0.6
      glyphSource[idx * 3] = sx
      glyphSource[idx * 3 + 1] = sy
      glyphSource[idx * 3 + 2] = sz
    }
  }

  // Sheet index buffer
  const indexChunks: Uint32Array[] = []
  let totalIdxLen = 0
  for (let pIdx = 0; pIdx < episode.parts.length; pIdx++) {
    const [n, nu, nv] = typeset.shapes[episode.parts[pIdx].name]
    const chunk = buildGridIndices(n, nu, nv, partOffsets[pIdx])
    indexChunks.push(chunk)
    totalIdxLen += chunk.length
  }
  const sheetIndices = new Uint32Array(totalIdxLen)
  let idxOffset = 0
  for (const ch of indexChunks) {
    sheetIndices.set(ch, idxOffset)
    idxOffset += ch.length
  }

  const glyphInfoA = new Float32Array(count * 4)
  const glyphInfoB = new Float32Array(count * 4)
  for (let i = 0; i < count; i++) {
    glyphInfoA[i * 4] = typeset.scale[i]
    glyphInfoA[i * 4 + 1] = chars[i]
    glyphInfoA[i * 4 + 2] = typeset.part[i]
    glyphInfoA[i * 4 + 3] = gatheredTone[i]

    glyphInfoB[i * 4] = typeset.birth[i]
    glyphInfoB[i * 4 + 1] = seed[i]
    glyphInfoB[i * 4 + 2] = baseGain[i]
    glyphInfoB[i * 4 + 3] = release[i]
  }

  const paletteFlat = new Array<number>(48 * 3).fill(0)
  const glossFlat = new Array<number>(16).fill(0)
  const rampedFlat = new Array<number>(16).fill(0)
  const reliefFlat = new Array<number>(16).fill(0)

  for (let i = 0; i < Math.min(16, episode.parts.length); i++) {
    const p = episode.parts[i]
    const pal = episode.palette[p.material]
    for (let j = 0; j < 3; j++) {
      const base = (i * 3 + j) * 3
      paletteFlat[base] = pal[j][0]
      paletteFlat[base + 1] = pal[j][1]
      paletteFlat[base + 2] = pal[j][2]
    }
    glossFlat[i] = p.gloss ?? 0
    rampedFlat[i] = p.ramp ?? 0
    reliefFlat[i] = p.relief ?? 0
  }

  return {
    episode,
    typeset,
    sheetPositions: new Float32Array(totalVerts * 3),
    sheetInfo: new Float32Array(totalVerts * 3),
    sheetIndices,
    vertexBirths,
    vertexParts,
    glyphPos: new Float32Array(count * 3),
    glyphTan: new Float32Array(count * 3),
    glyphNrm: new Float32Array(count * 3),
    glyphSource,
    glyphInfoA,
    glyphInfoB,
    baseGain,
    baseLoose,
    flatP: new Float32Array(totalVerts * 3),
    flatT: new Float32Array(totalVerts * 3),
    flatN: new Float32Array(totalVerts * 3),
    partOffsets,
    paletteFlat,
    glossFlat,
    rampedFlat,
    reliefFlat,
    cues,
  }
}

function clampVal(x: number, lo: number, hi: number): number {
  return x < lo ? lo : x > hi ? hi : x
}

function PixelBackdropPlane({
  layers,
  isLight,
}: {
  layers: PixelLayerSpec[] | null
  isLight: boolean
}) {
  const texture = useMemo(() => {
    if (!layers || layers.length === 0 || isLight) return null
    const canvas = document.createElement("canvas")
    canvas.width = 256
    canvas.height = 384
    const ctx = canvas.getContext("2d")
    if (ctx) {
      for (const layer of layers) {
        const tmp = document.createElement("canvas")
        tmp.width = layer.width
        tmp.height = layer.height
        const tCtx = tmp.getContext("2d")
        if (!tCtx) continue
        const imgData = tCtx.createImageData(layer.width, layer.height)
        imgData.data.set(layer.data)
        tCtx.putImageData(imgData, 0, 0)

        const isFull = layer.width >= 100 && layer.height >= 150
        if (isFull) {
          ctx.drawImage(tmp, 0, 0, canvas.width, canvas.height)
        } else {
          const dx = layer.x * canvas.width
          const dy = layer.y * canvas.height
          const dw = (layer.width / 216) * canvas.width * 1.4
          const dh = (layer.height / 384) * canvas.height * 1.4
          ctx.imageSmoothingEnabled = false
          ctx.drawImage(tmp, dx - dw * 0.5, dy - dh * 0.5, dw, dh)
        }
      }
    }
    const tex = new THREE.CanvasTexture(canvas)
    tex.minFilter = THREE.NearestFilter
    tex.magFilter = THREE.NearestFilter
    tex.needsUpdate = true
    return tex
  }, [layers, isLight])

  useEffect(() => {
    return () => {
      texture?.dispose()
    }
  }, [texture])

  if (!texture) return null

  return (
    <mesh position={[0, 0.7, -14]} renderOrder={-10}>
      <planeGeometry args={[14, 21]} />
      <meshBasicMaterial map={texture} transparent opacity={0.88} depthWrite={false} />
    </mesh>
  )
}

function SculptureStage({
  episodeId,
  isMobile,
  isLight,
}: {
  episodeId: EpisodeId
  isMobile: boolean
  isLight: boolean
}) {
  const { camera } = useThree()
  const controlsRef = useRef<OrbitControlsImpl | null>(null)
  const userInteractingRef = useRef(false)

  const atlas = useMemo(() => createGlyphAtlasTexture(96), [])
  useEffect(() => () => atlas.dispose(), [atlas])

  const prepared = useMemo(() => {
    const ep = instantiateEpisode(episodeId)
    return prepareEpisode(ep, isMobile)
  }, [episodeId, isMobile])

  const timeRef = useRef(0)
  const lastUiSyncRef = useRef(0)
  const panFactorRef = useRef(useFormFluxStore.getState().chapterOpen && !isMobile ? 1 : 0)
  const camEyeVec = useRef(new THREE.Vector3())
  const camAimVec = useRef(new THREE.Vector3())
  const preparedRef = useRef<PreparedEpisode | null>(null)
  const sheetMeshRef = useRef<THREE.Mesh | null>(null)
  const glyphMeshRef = useRef<THREE.Mesh | null>(null)

  const seekNonce = useFormFluxStore((s) => s.seekNonce)
  const seekTarget = useFormFluxStore((s) => s.seekTarget)

  useEffect(() => {
    timeRef.current = seekTarget
  }, [seekNonce, seekTarget])

  useEffect(() => {
    preparedRef.current = prepared
    timeRef.current = 0
    const ep = prepared.episode
    const cam0 = ep.camera(0)
    const shouldPan = useFormFluxStore.getState().chapterOpen && !isMobile ? 1 : 0
    panFactorRef.current = shouldPan
    const fx = cam0.target[0] - cam0.eye[0]
    const fy = cam0.target[1] - cam0.eye[1]
    const fz = cam0.target[2] - cam0.eye[2]
    const dist = Math.hypot(fx, fy, fz) || 1
    const rLen = Math.hypot(-fz, fx) || 1
    const shift = shouldPan * dist * 0.165
    const sx = (-fz / rLen) * shift
    const sz = (fx / rLen) * shift

    camera.position.set(cam0.eye[0] + sx, cam0.eye[1], cam0.eye[2] + sz)
    if (controlsRef.current) {
      controlsRef.current.target.set(cam0.target[0] + sx, cam0.target[1], cam0.target[2] + sz)
      controlsRef.current.update()
    }
    useFormFluxStore.getState().setRuntimeStats(0, ep.duration, 0, prepared.typeset.count)
  }, [prepared, camera, isMobile])

  // Build Sheet Geometry & Material
  const { sheetGeo, sheetMat, glyphGeo, glyphMat } = useMemo(() => {
    const sGeo = new THREE.BufferGeometry()
    const posAttr = new THREE.BufferAttribute(prepared.sheetPositions, 3)
    posAttr.setUsage(THREE.DynamicDrawUsage)
    const infoAttr = new THREE.BufferAttribute(prepared.sheetInfo, 3)
    infoAttr.setUsage(THREE.DynamicDrawUsage)
    sGeo.setAttribute("position", posAttr)
    sGeo.setAttribute("iInfo", infoAttr)
    sGeo.setIndex(new THREE.BufferAttribute(prepared.sheetIndices, 1))

    const ep = prepared.episode
    const sMat = new THREE.ShaderMaterial({
      vertexShader: SHEET_VERT,
      fragmentShader: SHEET_FRAG,
      side: THREE.DoubleSide,
      uniforms: {
        uPalette: { value: prepared.paletteFlat },
        uKey: { value: ep.lights.key },
        uFill: { value: ep.fill },
        uRelief: { value: prepared.reliefFlat },
        uEye: { value: [0, 0, 10] },
        uIsLight: { value: isLight ? 1.0 : 0.0 },
      },
    })

    // Instanced Glyph Geometry
    const gGeo = new THREE.InstancedBufferGeometry()
    const quad = new Float32Array([
      -0.5, -0.5, 0,
      0.5, -0.5, 0,
      -0.5, 0.5, 0,
      0.5, 0.5, 0,
    ])
    gGeo.setAttribute("position", new THREE.BufferAttribute(quad, 3))
    gGeo.setIndex([0, 1, 2, 2, 1, 3])
    gGeo.instanceCount = prepared.typeset.count

    const iPosAttr = new THREE.InstancedBufferAttribute(prepared.glyphPos, 3)
    iPosAttr.setUsage(THREE.DynamicDrawUsage)
    const iTanAttr = new THREE.InstancedBufferAttribute(prepared.glyphTan, 3)
    iTanAttr.setUsage(THREE.DynamicDrawUsage)
    const iNrmAttr = new THREE.InstancedBufferAttribute(prepared.glyphNrm, 3)
    iNrmAttr.setUsage(THREE.DynamicDrawUsage)
    const iInfoBAttr = new THREE.InstancedBufferAttribute(prepared.glyphInfoB, 4)
    iInfoBAttr.setUsage(THREE.DynamicDrawUsage)

    gGeo.setAttribute("iPos", iPosAttr)
    gGeo.setAttribute("iTan", iTanAttr)
    gGeo.setAttribute("iNrm", iNrmAttr)
    gGeo.setAttribute("iSource", new THREE.InstancedBufferAttribute(prepared.glyphSource, 3))
    gGeo.setAttribute("iInfoA", new THREE.InstancedBufferAttribute(prepared.glyphInfoA, 4))
    gGeo.setAttribute("iInfoB", iInfoBAttr)

    const gMat = new THREE.ShaderMaterial({
      vertexShader: GLYPH_VERT,
      fragmentShader: GLYPH_FRAG,
      transparent: true,
      depthTest: true,
      depthWrite: false,
      blending: isLight ? THREE.NormalBlending : THREE.AdditiveBlending,
      uniforms: {
        uAtlas: { value: atlas },
        uCols: { value: 16.0 },
        uRows: { value: 6.0 },
        uEye: { value: [0, 0, 10] },
        uPalette: { value: prepared.paletteFlat },
        uGloss: { value: prepared.glossFlat },
        uRamped: { value: prepared.rampedFlat },
        uTime: { value: 0.0 },
        uCell: { value: 1.32 },
        uKey: { value: ep.lights.key },
        uGain: {
          value: [ep.lights.keyGain, ep.lights.ambient, ep.lights.rim, ep.lights.through],
        },
        uSwap: { value: ep.swap },
        uLife: { value: ep.sparkle },
        uRampMode: { value: 0.0 },
        uDense: { value: stringToLayers(DENSE_CHARS) },
        uSparse: { value: stringToLayers(SPARSE_CHARS) },
        uRamp: { value: stringToLayers(RAMP_CHARS) },
        uIsLight: { value: isLight ? 1.0 : 0.0 },
      },
    })

    return { sheetGeo: sGeo, sheetMat: sMat, glyphGeo: gGeo, glyphMat: gMat }
  }, [prepared, atlas, isLight])

  useEffect(() => {
    return () => {
      sheetGeo.dispose()
      sheetMat.dispose()
      glyphGeo.dispose()
      glyphMat.dispose()
    }
  }, [sheetGeo, sheetMat, glyphGeo, glyphMat])

  useFrame((_, delta) => {
    const prep = preparedRef.current
    const sMesh = sheetMeshRef.current
    const gMesh = glyphMeshRef.current
    if (!prep || !sMesh || !gMesh) return

    const store = useFormFluxStore.getState()
    const ep = prep.episode

    if (store.playing) {
      timeRef.current += Math.min(delta, 0.05)
      if (timeRef.current > ep.duration) {
        timeRef.current = 0
      }
    }
    const t = timeRef.current

    // Smoothly shift sculpture left when portfolio side panel is open on desktop/tablet
    const wantPan = store.chapterOpen && !isMobile ? 1.0 : 0.0
    panFactorRef.current += (wantPan - panFactorRef.current) * Math.min(1, delta * 5.0)

    // Gentle camera tracking unless user is orbiting
    if (!userInteractingRef.current && controlsRef.current) {
      const camPose = ep.camera(t)
      const follow = Math.min(1, delta * 3.8)
      const fx = camPose.target[0] - camPose.eye[0]
      const fy = camPose.target[1] - camPose.eye[1]
      const fz = camPose.target[2] - camPose.eye[2]
      const dist = Math.hypot(fx, fy, fz) || 1
      const rLen = Math.hypot(-fz, fx) || 1
      const shift = panFactorRef.current * dist * 0.165
      const sx = (-fz / rLen) * shift
      const sz = (fx / rLen) * shift

      camEyeVec.current.set(camPose.eye[0] + sx, camPose.eye[1], camPose.eye[2] + sz)
      camAimVec.current.set(camPose.target[0] + sx, camPose.target[1], camPose.target[2] + sz)
      camera.position.lerp(camEyeVec.current, follow)
      controlsRef.current.target.lerp(camAimVec.current, follow)
      controlsRef.current.update()
    }

    // Evaluate pose(t)
    const pose = ep.pose(t)
    for (let pIdx = 0; pIdx < ep.parts.length; pIdx++) {
      const part = ep.parts[pIdx]
      const stack = pose[part.name]
      const vOff = prep.partOffsets[pIdx]
      const { T, N } = frames(stack)
      prep.flatP.set(stack.data, vOff * 3)
      prep.flatT.set(T, vOff * 3)
      prep.flatN.set(N, vOff * 3)
    }

    prep.typeset.gatherVec3(prep.flatP, prep.glyphPos)
    prep.typeset.gatherVec3(prep.flatT, prep.glyphTan)
    prep.typeset.gatherVec3(prep.flatN, prep.glyphNrm)

    const sGeo = sMesh.geometry
    const gGeo = gMesh.geometry
    const sMat = sMesh.material as THREE.ShaderMaterial
    const gMat = gMesh.material as THREE.ShaderMaterial

    // Optional per-frame episode finish() (e.g. cherry blossom petals + stars, astronaut lights)
    if (ep.finish) {
      const fin = ep.finish(t, prep.baseGain, prep.baseLoose, prep.typeset.part)
      for (let i = 0; i < prep.typeset.count; i++) {
        prep.glyphInfoB[i * 4 + 2] = fin.gain[i]
      }
      (gGeo.getAttribute("iInfoB") as THREE.InstancedBufferAttribute).needsUpdate = true
    }

    // Update sheet occluder vertices
    prep.sheetPositions.set(prep.flatP)
    for (let i = 0; i < prep.vertexBirths.length; i++) {
      const solid = smooth(ep.settle[0], ep.settle[1], t - prep.vertexBirths[i])
      prep.sheetInfo[i * 3] = solid
      prep.sheetInfo[i * 3 + 1] = prep.vertexParts[i]
    }
    (sGeo.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true
    ;(sGeo.getAttribute("iInfo") as THREE.BufferAttribute).needsUpdate = true

    ;(gGeo.getAttribute("iPos") as THREE.InstancedBufferAttribute).needsUpdate = true
    ;(gGeo.getAttribute("iTan") as THREE.InstancedBufferAttribute).needsUpdate = true
    ;(gGeo.getAttribute("iNrm") as THREE.InstancedBufferAttribute).needsUpdate = true

    const eyeArr = [camera.position.x, camera.position.y, camera.position.z]
    sMat.uniforms.uEye.value = eyeArr
    sMat.uniforms.uIsLight.value = isLight ? 1.0 : 0.0

    gMat.uniforms.uEye.value = eyeArr
    gMat.uniforms.uTime.value = t
    gMat.uniforms.uIsLight.value = isLight ? 1.0 : 0.0
    gMat.uniforms.uRampMode.value =
      store.rampMode === "auto" ? 0.0 : store.rampMode === "code" ? 1.0 : 2.0

    // Throttled UI sync (~15 Hz)
    if (performance.now() - lastUiSyncRef.current > 66) {
      lastUiSyncRef.current = performance.now()
      let cueIdx = 0
      for (let c = 0; c < prep.cues.length; c++) {
        if (t >= prep.cues[c].start) cueIdx = c
      }
      store.setRuntimeStats(t, ep.duration, cueIdx, prep.typeset.count)
    }
  })

  return (
    <>
      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.06}
        enablePan={false}
        minDistance={3.5}
        maxDistance={22}
        onStart={() => {
          userInteractingRef.current = true
        }}
        onEnd={() => {
          setTimeout(() => {
            userInteractingRef.current = false
          }, 1800)
        }}
      />

      <PixelBackdropPlane layers={prepared.episode.backdrop ? prepared.episode.backdrop(0) : null} isLight={isLight} />

      <mesh ref={sheetMeshRef} geometry={sheetGeo} material={sheetMat} frustumCulled={false} renderOrder={0} />
      <mesh ref={glyphMeshRef} geometry={glyphGeo} material={glyphMat} frustumCulled={false} renderOrder={1} />

      {!isLight && (
        <EffectComposer multisampling={0}>
          <Bloom
            intensity={prepared.episode.glow * 2.2}
            luminanceThreshold={0.28}
            luminanceSmoothing={0.5}
            mipmapBlur
          />
        </EffectComposer>
      )}
    </>
  )
}

export function FormFluxScene({ isMobile }: { isMobile: boolean }) {
  const episodeId = useFormFluxStore((s) => s.episodeId)
  const inkTheme = useInkTheme()
  const isLight = inkTheme === "light"

  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ fov: 26, near: 0.2, far: 60, position: [0, 0.2, 9] }}
      gl={{ antialias: true, powerPreference: "high-performance", alpha: true }}
      onCreated={({ gl }) => {
        attachWebGLContextLossHandler(gl, () => useFormFluxStore.getState().setClassicView(true))
      }}
      style={{ background: isLight ? "#f4f1ea" : "#030408" }}
    >
      <SculptureStage episodeId={episodeId} isMobile={isMobile} isLight={isLight} />
    </Canvas>
  )
}
