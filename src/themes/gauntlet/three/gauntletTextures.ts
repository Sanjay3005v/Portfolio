import * as THREE from "three"

export interface ArmorTextureBundle {
  map: THREE.CanvasTexture
  roughnessMap: THREE.CanvasTexture
  bumpMap: THREE.CanvasTexture
}

let cachedBracer: ArmorTextureBundle | null = null
let cachedHand: ArmorTextureBundle | null = null
let cachedFinger: ArmorTextureBundle | null = null
let cachedMesh: ArmorTextureBundle | null = null
let cachedFlare: THREE.CanvasTexture | null = null
let cachedEmber: THREE.CanvasTexture | null = null

function hash2d(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123
  return n - Math.floor(n)
}

function makeTriCanvas(size: number) {
  const m = document.createElement("canvas")
  const r = document.createElement("canvas")
  const b = document.createElement("canvas")
  m.width = r.width = b.width = size
  m.height = r.height = b.height = size
  return {
    m,
    r,
    b,
    mCtx: m.getContext("2d")!,
    rCtx: r.getContext("2d")!,
    bCtx: b.getContext("2d")!,
  }
}

function addUruPatina(
  mCtx: CanvasRenderingContext2D,
  rCtx: CanvasRenderingContext2D,
  bCtx: CanvasRenderingContext2D,
  size: number,
  seedOffset = 0,
) {
  // Base warm antique champagne-bronze Uru gold (matched to Reference Images 1, 2, 4, 5)
  const g = mCtx.createLinearGradient(0, 0, size, size)
  g.addColorStop(0, "#be914d")
  g.addColorStop(0.45, "#a77938")
  g.addColorStop(1, "#845b23")
  mCtx.fillStyle = g
  mCtx.fillRect(0, 0, size, size)

  rCtx.fillStyle = "#585858"
  rCtx.fillRect(0, 0, size, size)

  bCtx.fillStyle = "#888888"
  bCtx.fillRect(0, 0, size, size)

  // Forged Uru hammered grain & weathered darkening
  for (let i = 0; i < 650; i++) {
    const x = hash2d(i + seedOffset, 1.3) * size
    const y = hash2d(i + seedOffset, 2.7) * size
    const rad = (size / 512) * (3 + hash2d(i + seedOffset, 3.1) * 14)
    const v = hash2d(i + seedOffset, 4.9)

    mCtx.fillStyle =
      v > 0.52 ? "rgba(245, 210, 145, 0.065)" : "rgba(42, 26, 10, 0.095)"
    mCtx.beginPath()
    mCtx.arc(x, y, rad, 0, Math.PI * 2)
    mCtx.fill()

    const bVal = Math.floor(115 + v * 42)
    bCtx.fillStyle = `rgba(${bVal}, ${bVal}, ${bVal}, 0.25)`
    bCtx.beginPath()
    bCtx.arc(x, y, rad, 0, Math.PI * 2)
    bCtx.fill()

    const rVal = Math.floor(68 + (1 - v) * 65)
    rCtx.fillStyle = `rgba(${rVal}, ${rVal}, ${rVal}, 0.28)`
    rCtx.beginPath()
    rCtx.arc(x, y, rad, 0, Math.PI * 2)
    rCtx.fill()
  }

  // Fine brushed scratches
  for (let i = 0; i < 320; i++) {
    const x = hash2d(i + seedOffset, 7.1) * size
    const y = hash2d(i + seedOffset, 8.3) * size
    const len = (size / 512) * (14 + hash2d(i + seedOffset, 9.2) * 48)
    const angle = (hash2d(i + seedOffset, 10.4) - 0.5) * 0.35
    const a = 0.05 + hash2d(i + seedOffset, 11.8) * 0.09

    mCtx.strokeStyle =
      i % 2 === 0 ? `rgba(255, 228, 175, ${a})` : `rgba(48, 28, 10, ${a})`
    mCtx.lineWidth = Math.max(1, size / 512)
    mCtx.beginPath()
    mCtx.moveTo(x, y)
    mCtx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len)
    mCtx.stroke()
  }
}

function carveGroove(
  mCtx: CanvasRenderingContext2D,
  rCtx: CanvasRenderingContext2D,
  bCtx: CanvasRenderingContext2D,
  drawFn: (ctx: CanvasRenderingContext2D) => void,
  width: number,
) {
  // Deep dark bronze patina inside crevice + bright highlight lip
  for (const [ctx, stroke, lw] of [
    [mCtx, "#38230c", width + 2],
    [rCtx, "#c8c8c8", width + 2],
    [bCtx, "#181818", width + 2],
  ] as [CanvasRenderingContext2D, string, number][]) {
    ctx.save()
    ctx.strokeStyle = stroke
    ctx.lineWidth = lw
    ctx.lineCap = "round"
    ctx.lineJoin = "round"
    drawFn(ctx)
    ctx.stroke()
    ctx.restore()
  }

  // Subtle bright raised rim alongside the groove
  mCtx.save()
  mCtx.strokeStyle = "rgba(250, 218, 152, 0.38)"
  mCtx.lineWidth = Math.max(1.5, width * 0.38)
  drawFn(mCtx)
  mCtx.stroke()
  mCtx.restore()
}

function toBundle(
  m: HTMLCanvasElement,
  r: HTMLCanvasElement,
  b: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
): ArmorTextureBundle {
  const map = new THREE.CanvasTexture(m)
  map.colorSpace = THREE.SRGBColorSpace
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.repeat.set(repeatX, repeatY)
  map.anisotropy = 8

  const roughnessMap = new THREE.CanvasTexture(r)
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping
  roughnessMap.repeat.set(repeatX, repeatY)

  const bumpMap = new THREE.CanvasTexture(b)
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping
  bumpMap.repeat.set(repeatX, repeatY)

  return { map, roughnessMap, bumpMap }
}

/**
 * UV-mapped Forearm Bracer Texture (Reference Images 1, 3, 4, 5):
 * Front center (u=0.5) has the iconic tapered vertical shield with chevron spine grooves,
 * flanked by curved wrist collar plates & ribbed side armor panels.
 */
export function getBracerArmorTextures(): ArmorTextureBundle {
  if (cachedBracer) return cachedBracer
  const size = 1024
  const { m, r, b, mCtx, rCtx, bCtx } = makeTriCanvas(size)
  addUruPatina(mCtx, rCtx, bCtx, size, 17)

  const cx = size * 0.5 // Front center of CylinderGeometry (theta = 0 faces +Z at u = 0.5 when rotated properly)

  // Raised gold tone on center front shield & collar plates
  mCtx.save()
  mCtx.fillStyle = "rgba(222, 176, 98, 0.25)"
  mCtx.beginPath()
  mCtx.moveTo(cx - 115, size * 0.9)
  mCtx.lineTo(cx - 72, size * 0.26)
  mCtx.quadraticCurveTo(cx, size * 0.19, cx + 72, size * 0.26)
  mCtx.lineTo(cx + 115, size * 0.9)
  mCtx.closePath()
  mCtx.fill()
  mCtx.restore()

  // Center front shield frame (Images 1, 4, 5)
  carveGroove(
    mCtx,
    rCtx,
    bCtx,
    (ctx) => {
      ctx.beginPath()
      ctx.moveTo(cx - 112, size * 0.89)
      ctx.lineTo(cx - 68, size * 0.27)
      ctx.quadraticCurveTo(cx, size * 0.2, cx + 68, size * 0.27)
      ctx.lineTo(cx + 112, size * 0.89)
      ctx.quadraticCurveTo(cx, size * 0.93, cx - 112, size * 0.89)
      ctx.closePath()
    },
    10,
  )

  // Inner shield chevron spine & angled ribs (Images 1, 3, 4, 5)
  carveGroove(
    mCtx,
    rCtx,
    bCtx,
    (ctx) => {
      ctx.beginPath()
      ctx.moveTo(cx, size * 0.24)
      ctx.lineTo(cx, size * 0.89)
      for (let y = size * 0.31; y <= size * 0.84; y += 34) {
        const t = (y - size * 0.28) / (size * 0.6)
        const span = 26 + t * 28
        ctx.moveTo(cx - span, y - 14)
        ctx.lineTo(cx, y)
        ctx.lineTo(cx + span, y - 14)
      }
    },
    6,
  )

  // Top curved collar armor sweeping left & right (Images 1, 4, 5)
  for (const dir of [-1, 1]) {
    carveGroove(
      mCtx,
      rCtx,
      bCtx,
      (ctx) => {
        ctx.beginPath()
        ctx.moveTo(cx + dir * 24, size * 0.2)
        ctx.quadraticCurveTo(cx + dir * 135, size * 0.14, cx + dir * 235, size * 0.27)
        ctx.lineTo(cx + dir * 255, size * 0.43)
        ctx.quadraticCurveTo(cx + dir * 145, size * 0.31, cx + dir * 68, size * 0.26)
      },
      9,
    )

    // Side ribbed armor panel (seen on right flank in Images 1, 3, 4)
    const sx = cx + dir * 225
    carveGroove(
      mCtx,
      rCtx,
      bCtx,
      (ctx) => {
        ctx.beginPath()
        ctx.moveTo(sx - dir * 55, size * 0.86)
        ctx.lineTo(sx - dir * 25, size * 0.38)
        ctx.lineTo(sx + dir * 55, size * 0.44)
        ctx.lineTo(sx + dir * 65, size * 0.86)
        ctx.closePath()
        for (let y = size * 0.44; y <= size * 0.82; y += 28) {
          ctx.moveTo(sx - dir * 32, y)
          ctx.lineTo(sx + dir * 48, y + 10)
        }
      },
      6,
    )
  }

  // Bottom decorative beaded trim border along cuff base
  carveGroove(
    mCtx,
    rCtx,
    bCtx,
    (ctx) => {
      ctx.beginPath()
      ctx.moveTo(0, size * 0.94)
      ctx.lineTo(size, size * 0.94)
    },
    10,
  )

  cachedBracer = toBundle(m, r, b)
  return cachedBracer
}

/**
 * Hand Carapace Texture with symmetrical Mind Stone wing filigree & knuckle socket grooves.
 */
export function getHandCarapaceTextures(): ArmorTextureBundle {
  if (cachedHand) return cachedHand
  const size = 1024
  const { m, r, b, mCtx, rCtx, bCtx } = makeTriCanvas(size)
  addUruPatina(mCtx, rCtx, bCtx, size, 83)

  const cx = size * 0.5
  const cy = size * 0.52

  // Symmetrical swept Uru filigree wings flanking Mind Stone (Images 1, 2, 4, 5)
  for (const dir of [-1, 1]) {
    carveGroove(
      mCtx,
      rCtx,
      bCtx,
      (ctx) => {
        ctx.beginPath()
        ctx.moveTo(cx + dir * 95, cy - 110)
        ctx.lineTo(cx + dir * 215, cy - 165)
        ctx.lineTo(cx + dir * 235, cy - 60)
        ctx.lineTo(cx + dir * 135, cy - 35)

        ctx.moveTo(cx + dir * 110, cy + 5)
        ctx.lineTo(cx + dir * 235, cy + 25)
        ctx.lineTo(cx + dir * 205, cy + 125)
        ctx.lineTo(cx + dir * 105, cy + 90)

        ctx.moveTo(cx + dir * 75, cy + 115)
        ctx.lineTo(cx + dir * 165, cy + 205)
        ctx.lineTo(cx + dir * 75, cy + 235)
        ctx.lineTo(cx + dir * 35, cy + 145)
      },
      9,
    )
  }

  // Carved seam lines framing the upper knuckle arc & wrist edge
  carveGroove(
    mCtx,
    rCtx,
    bCtx,
    (ctx) => {
      ctx.beginPath()
      ctx.moveTo(size * 0.1, size * 0.24)
      ctx.quadraticCurveTo(cx, size * 0.17, size * 0.9, size * 0.24)
      ctx.moveTo(size * 0.14, size * 0.88)
      ctx.quadraticCurveTo(cx, size * 0.94, size * 0.86, size * 0.88)
    },
    8,
  )

  cachedHand = toBundle(m, r, b)
  return cachedHand
}

/**
 * Articulated Finger Armor Engraving Texture (vertical dorsal ribs & weathered Uru gold).
 */
export function getFingerArmorTextures(): ArmorTextureBundle {
  if (cachedFinger) return cachedFinger
  const size = 512
  const { m, r, b, mCtx, rCtx, bCtx } = makeTriCanvas(size)
  addUruPatina(mCtx, rCtx, bCtx, size, 141)

  // Vertical dorsal armor seam grooves
  for (const x of [165, 256, 347]) {
    carveGroove(
      mCtx,
      rCtx,
      bCtx,
      (ctx) => {
        ctx.beginPath()
        ctx.moveTo(x, 36)
        ctx.lineTo(x, size - 36)
      },
      6,
    )
  }

  // Horizontal segment bands
  for (const y of [60, size - 60]) {
    carveGroove(
      mCtx,
      rCtx,
      bCtx,
      (ctx) => {
        ctx.beginPath()
        ctx.moveTo(20, y)
        ctx.lineTo(size - 20, y)
      },
      8,
    )
  }

  cachedFinger = toBundle(m, r, b)
  return cachedFinger
}

/**
 * Dark bronze-gunmetal chainmail-ribbed texture for inner palm & thumb inner flex pad (Images 2 & 5).
 */
export function getMeshUnderlayTextures(): ArmorTextureBundle {
  if (cachedMesh) return cachedMesh
  const size = 256
  const { m, r, b, mCtx, rCtx, bCtx } = makeTriCanvas(size)

  mCtx.fillStyle = "#2b2017"
  mCtx.fillRect(0, 0, size, size)
  rCtx.fillStyle = "#8c8c8c"
  rCtx.fillRect(0, 0, size, size)
  bCtx.fillStyle = "#686868"
  bCtx.fillRect(0, 0, size, size)

  // Diamond cross-hatch chainmail weave
  for (const [ctx, stroke] of [
    [mCtx, "#160f0a"],
    [bCtx, "#2a2a2a"],
  ] as [CanvasRenderingContext2D, string][]) {
    ctx.strokeStyle = stroke
    ctx.lineWidth = 3
    for (let i = -size; i < size * 2; i += 18) {
      ctx.beginPath()
      ctx.moveTo(i, 0)
      ctx.lineTo(i + size, size)
      ctx.moveTo(i, size)
      ctx.lineTo(i + size, 0)
      ctx.stroke()
    }
  }

  cachedMesh = toBundle(m, r, b, 2.5, 2.5)
  return cachedMesh
}

/**
 * Anamorphic Lens-Flare Starlight Texture for the 6 Infinity Stones (Images 2 & 3).
 */
export function getStarFlareTexture(): THREE.CanvasTexture {
  if (cachedFlare) return cachedFlare
  const size = 256
  const c = size / 2
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = size
  const ctx = canvas.getContext("2d")!

  const rad = ctx.createRadialGradient(c, c, 2, c, c, c)
  rad.addColorStop(0, "rgba(255,255,255,1)")
  rad.addColorStop(0.18, "rgba(255,255,255,0.65)")
  rad.addColorStop(0.45, "rgba(255,255,255,0.16)")
  rad.addColorStop(1, "rgba(255,255,255,0)")
  ctx.fillStyle = rad
  ctx.fillRect(0, 0, size, size)

  // Crisp horizontal & vertical crystal glint spikes
  const hGrad = ctx.createLinearGradient(0, c, size, c)
  hGrad.addColorStop(0, "rgba(255,255,255,0)")
  hGrad.addColorStop(0.5, "rgba(255,255,255,0.92)")
  hGrad.addColorStop(1, "rgba(255,255,255,0)")
  ctx.fillStyle = hGrad
  ctx.fillRect(4, c - 3, size - 8, 6)

  const vGrad = ctx.createLinearGradient(c, 0, c, size)
  vGrad.addColorStop(0, "rgba(255,255,255,0)")
  vGrad.addColorStop(0.5, "rgba(255,255,255,0.75)")
  vGrad.addColorStop(1, "rgba(255,255,255,0)")
  ctx.fillStyle = vGrad
  ctx.fillRect(c - 2.5, 22, 5, size - 44)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  cachedFlare = tex
  return cachedFlare
}

/**
 * Soft circular radial glow sprite for cosmic stars & golden embers (prevents square point artifacts).
 */
export function getEmberParticleTexture(): THREE.CanvasTexture {
  if (cachedEmber) return cachedEmber
  const size = 64
  const c = size / 2
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = size
  const ctx = canvas.getContext("2d")!

  const rad = ctx.createRadialGradient(c, c, 0, c, c, c)
  rad.addColorStop(0, "rgba(255, 255, 255, 1)")
  rad.addColorStop(0.28, "rgba(255, 240, 185, 0.85)")
  rad.addColorStop(0.65, "rgba(250, 204, 21, 0.25)")
  rad.addColorStop(1, "rgba(250, 204, 21, 0)")
  ctx.fillStyle = rad
  ctx.fillRect(0, 0, size, size)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  cachedEmber = tex
  return cachedEmber
}

/**
 * Generates an HDRI-style Studio + Cosmic Reflection Environment Map via PMREMGenerator
 * so metallic Uru gold gleams like real sculpted metal instead of flat plastic.
 */
export function createGauntletStudioEnv(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer)
  pmrem.compileEquirectangularShader()

  const envScene = new THREE.Scene()
  envScene.background = new THREE.Color("#140d20")

  // Bright warm studio softbox panels for crisp gold metallic highlights
  const panels: { pos: [number, number, number]; scale: [number, number, number]; color: string }[] = [
    { pos: [6, 8, 8], scale: [8, 8, 1], color: "#fff0c8" },
    { pos: [-8, 5, 6], scale: [6, 10, 1], color: "#d8b4fe" },
    { pos: [0, 12, 0], scale: [14, 1, 14], color: "#fffae6" },
    { pos: [0, -8, 6], scale: [10, 4, 1], color: "#92400e" },
    { pos: [8, 0, -6], scale: [6, 10, 1], color: "#fde047" },
    { pos: [-7, -2, -7], scale: [8, 8, 1], color: "#7c3aed" },
  ]

  for (const p of panels) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshBasicMaterial({ color: p.color }),
    )
    mesh.position.set(...p.pos)
    mesh.scale.set(...p.scale)
    mesh.lookAt(0, 0, 0)
    envScene.add(mesh)
  }

  const rt = pmrem.fromScene(envScene, 0.035)
  pmrem.dispose()
  return rt.texture
}
