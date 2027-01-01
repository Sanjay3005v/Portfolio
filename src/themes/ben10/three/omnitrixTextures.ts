import * as THREE from "three"
import type { AlienId, AlienSpec } from "../data/omnitrix"

export interface FaceplateTexturePair {
  map: THREE.CanvasTexture
  emissiveMap: THREE.CanvasTexture
}

let cachedIdle: FaceplateTexturePair | null = null
let cachedAfIdle: FaceplateTexturePair | null = null
let cachedAfSelecting: FaceplateTexturePair | null = null
let cachedCircuit: FaceplateTexturePair | null = null
const selectingCache = new Map<AlienId, FaceplateTexturePair>()
const transformedCache = new Map<AlienId, FaceplateTexturePair>()
const holoTextureCache = new Map<string, THREE.CanvasTexture>()

function makeCanvas(
  width: number,
  height = width,
): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")!
  return [canvas, ctx]
}

function finalizePair(
  mapCanvas: HTMLCanvasElement,
  emissiveCanvas: HTMLCanvasElement,
  repeatX = 1,
): FaceplateTexturePair {
  const map = new THREE.CanvasTexture(mapCanvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  if (repeatX !== 1) {
    map.wrapS = THREE.RepeatWrapping
    map.repeat.set(repeatX, 1)
  }
  map.needsUpdate = true

  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas)
  emissiveMap.anisotropy = 4
  if (repeatX !== 1) {
    emissiveMap.wrapS = THREE.RepeatWrapping
    emissiveMap.repeat.set(repeatX, 1)
  }
  emissiveMap.needsUpdate = true

  return { map, emissiveMap }
}

function drawHourglassPath(ctx: CanvasRenderingContext2D, c: number, halfW: number, halfH: number) {
  const waist = halfW * 0.16
  ctx.beginPath()
  ctx.moveTo(c - halfW, c - halfH)
  ctx.lineTo(c + halfW, c - halfH)
  ctx.lineTo(c + waist, c)
  ctx.lineTo(c + halfW, c + halfH)
  ctx.lineTo(c - halfW, c + halfH)
  ctx.lineTo(c - waist, c)
  ctx.closePath()
}

function drawRoundedDiamondPath(
  ctx: CanvasRenderingContext2D,
  c: number,
  halfDiag: number,
  cornerRadius: number,
) {
  const side = halfDiag * Math.SQRT2
  const halfSide = side / 2
  ctx.save()
  ctx.translate(c, c)
  ctx.rotate(Math.PI / 4)
  ctx.beginPath()
  ctx.roundRect(-halfSide, -halfSide, side, side, cornerRadius)
  ctx.restore()
}

/**
 * Galvan Circuit Column Texture:
 * Black cylindrical shaft wrapped in glowing lime-green geometric circuit traces.
 */
export function getCoreCircuitTextures(): FaceplateTexturePair {
  if (cachedCircuit) return cachedCircuit
  const w = 1024
  const h = 512
  const [mapCanvas, mCtx] = makeCanvas(w, h)
  const [emCanvas, eCtx] = makeCanvas(w, h)

  mCtx.fillStyle = "#070a08"
  mCtx.fillRect(0, 0, w, h)
  eCtx.fillStyle = "#000000"
  eCtx.fillRect(0, 0, w, h)

  const traces: [number, number][][] = [
    [[40, 40], [40, 260], [105, 260], [105, 460]],
    [[110, 40], [110, 175], [185, 175], [185, 340], [150, 340], [150, 470]],
    [[235, 50], [235, 210], [295, 210], [295, 120], [350, 120], [350, 450]],
    [[260, 290], [260, 470]],
    [[410, 40], [410, 300], [475, 300], [475, 460]],
    [[480, 50], [480, 195], [565, 195], [565, 390], [530, 390], [530, 470]],
    [[625, 40], [625, 240], [690, 240], [690, 110], [745, 110], [745, 460]],
    [[650, 315], [650, 470]],
    [[805, 40], [805, 280], [875, 280], [875, 460]],
    [[885, 50], [885, 170], [965, 170], [965, 440]],
  ]

  const drawPaths = (ctx: CanvasRenderingContext2D, color: string) => {
    ctx.strokeStyle = color
    ctx.fillStyle = color
    ctx.lineWidth = 22
    ctx.lineCap = "square"
    ctx.lineJoin = "miter"

    for (const poly of traces) {
      ctx.beginPath()
      poly.forEach(([x, y], idx) => {
        if (idx === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      })
      ctx.stroke()

      const [sx, sy] = poly[0]
      const [ex, ey] = poly[poly.length - 1]
      ctx.fillRect(sx - 16, sy - 10, 32, 24)
      ctx.fillRect(ex - 16, ey - 14, 32, 24)
    }

    const nodes: [number, number][] = [
      [185, 100],
      [350, 280],
      [565, 105],
      [745, 300],
      [965, 95],
    ]
    for (const [nx, ny] of nodes) {
      ctx.fillRect(nx - 18, ny - 18, 36, 36)
    }
  }

  drawPaths(mCtx, "#8cff3b")
  drawPaths(eCtx, "#d8ffbd")

  cachedCircuit = finalizePair(mapCanvas, emCanvas, 2)
  return cachedCircuit
}

/**
 * Classic OS Idle Faceplate:
 * Silver inner rim, dark grey triangular side wings, glowing lime-green Omnitrix hourglass.
 */
export function getIdleFaceTextures(): FaceplateTexturePair {
  if (cachedIdle) return cachedIdle
  const size = 1024
  const c = size / 2
  const [mapCanvas, mCtx] = makeCanvas(size)
  const [emCanvas, eCtx] = makeCanvas(size)

  mCtx.fillStyle = "#0a0d0f"
  mCtx.fillRect(0, 0, size, size)
  eCtx.fillStyle = "#000000"
  eCtx.fillRect(0, 0, size, size)

  const grad = mCtx.createRadialGradient(c, c, 35, c, c, 450)
  grad.addColorStop(0, "#ccff78")
  grad.addColorStop(0.5, "#83ef22")
  grad.addColorStop(1, "#44b811")

  drawHourglassPath(mCtx, c, 385, 435)
  mCtx.fillStyle = grad
  mCtx.fill()

  drawHourglassPath(eCtx, c, 385, 435)
  eCtx.fillStyle = "#dfffc2"
  eCtx.fill()

  const drawWing = (
    ctx: CanvasRenderingContext2D,
    isLeft: boolean,
    fill: string | CanvasGradient,
    stroke?: string,
  ) => {
    ctx.beginPath()
    if (isLeft) {
      ctx.moveTo(0, 50)
      ctx.lineTo(c - 58, c)
      ctx.lineTo(0, size - 50)
    } else {
      ctx.moveTo(size, 50)
      ctx.lineTo(c + 58, c)
      ctx.lineTo(size, size - 50)
    }
    ctx.closePath()
    ctx.fillStyle = fill
    ctx.fill()
    if (stroke) {
      ctx.lineWidth = 34
      ctx.strokeStyle = stroke
      ctx.stroke()
    }
  }

  const leftGrad = mCtx.createLinearGradient(70, 0, c, 0)
  leftGrad.addColorStop(0, "#505861")
  leftGrad.addColorStop(0.75, "#747e88")
  leftGrad.addColorStop(1, "#5c646d")

  const rightGrad = mCtx.createLinearGradient(c, 0, size - 70, 0)
  rightGrad.addColorStop(0, "#5c646d")
  rightGrad.addColorStop(0.25, "#747e88")
  rightGrad.addColorStop(1, "#505861")

  drawWing(mCtx, true, leftGrad, "#090c0e")
  drawWing(mCtx, false, rightGrad, "#090c0e")

  drawWing(eCtx, true, "#000000", "#000000")
  drawWing(eCtx, false, "#000000", "#000000")

  mCtx.beginPath()
  mCtx.arc(c, c, 466, 0, Math.PI * 2)
  mCtx.lineWidth = 42
  mCtx.strokeStyle = "#9aa4ae"
  mCtx.stroke()

  mCtx.beginPath()
  mCtx.arc(c, c, 496, 0, Math.PI * 2)
  mCtx.lineWidth = 26
  mCtx.strokeStyle = "#0a0d0f"
  mCtx.stroke()

  eCtx.beginPath()
  eCtx.arc(c, c, 474, 0, Math.PI * 2)
  eCtx.lineWidth = 68
  eCtx.strokeStyle = "#000000"
  eCtx.stroke()

  cachedIdle = finalizePair(mapCanvas, emCanvas)
  return cachedIdle
}

/**
 * Classic OS Pop-Up Selection Faceplate:
 * Rounded-diamond lime-green crystal viewport displaying the exact extracted alien silhouette PNG.
 */
export function getSelectingFaceTextures(spec: AlienSpec): FaceplateTexturePair {
  const cached = selectingCache.get(spec.id)
  if (cached) return cached

  const size = 1024
  const c = size / 2
  const [mapCanvas, mCtx] = makeCanvas(size)
  const [emCanvas, eCtx] = makeCanvas(size)

  mCtx.fillStyle = "#0d1310"
  mCtx.fillRect(0, 0, size, size)
  eCtx.fillStyle = "#000000"
  eCtx.fillRect(0, 0, size, size)

  mCtx.beginPath()
  mCtx.arc(c, c, 475, 0, Math.PI * 2)
  mCtx.fillStyle = "#17201b"
  mCtx.fill()

  const screenGrad = mCtx.createRadialGradient(c, c, 30, c, c, 430)
  screenGrad.addColorStop(0, "#d8ff8a")
  screenGrad.addColorStop(0.55, "#8ef224")
  screenGrad.addColorStop(0.88, "#4ec914")
  screenGrad.addColorStop(1, "#2a8c0c")

  drawRoundedDiamondPath(mCtx, c, 435, 58)
  mCtx.fillStyle = screenGrad
  mCtx.fill()
  mCtx.lineWidth = 22
  mCtx.strokeStyle = "#6fe827"
  mCtx.stroke()

  drawRoundedDiamondPath(eCtx, c, 435, 58)
  eCtx.fillStyle = "#e5ffcf"
  eCtx.fill()

  drawRoundedDiamondPath(mCtx, c, 375, 44)
  mCtx.lineWidth = 5
  mCtx.strokeStyle = "rgba(235, 255, 200, 0.36)"
  mCtx.stroke()

  const pair = finalizePair(mapCanvas, emCanvas)
  selectingCache.set(spec.id, pair)

  // Load exact extracted silhouette PNG onto both albedo & emissive mask
  const img = new Image()
  img.crossOrigin = "anonymous"
  img.onload = () => {
    const drawSize = 530
    const pos = c - drawSize / 2
    mCtx.drawImage(img, pos, pos, drawSize, drawSize)
    eCtx.drawImage(img, pos, pos, drawSize, drawSize)
    pair.map.needsUpdate = true
    pair.emissiveMap.needsUpdate = true
  }
  img.src = spec.silhouetteUrl

  return pair
}

/**
 * Transformed State Emblem:
 * Classic white-and-black Omnitrix badge with glowing lime-green hourglass + subtle exact silhouette watermark.
 */
export function getTransformedFaceTextures(spec: AlienSpec): FaceplateTexturePair {
  const cached = transformedCache.get(spec.id)
  if (cached) return cached

  const size = 1024
  const c = size / 2
  const [mapCanvas, mCtx] = makeCanvas(size)
  const [emCanvas, eCtx] = makeCanvas(size)

  mCtx.fillStyle = "#0b0e10"
  mCtx.fillRect(0, 0, size, size)
  eCtx.fillStyle = "#000000"
  eCtx.fillRect(0, 0, size, size)

  mCtx.beginPath()
  mCtx.arc(c, c, 468, 0, Math.PI * 2)
  mCtx.fillStyle = "#e6ecf0"
  mCtx.fill()
  mCtx.lineWidth = 26
  mCtx.strokeStyle = "#7cf525"
  mCtx.stroke()

  eCtx.beginPath()
  eCtx.arc(c, c, 468, 0, Math.PI * 2)
  eCtx.lineWidth = 26
  eCtx.strokeStyle = "#d4ffb8"
  eCtx.stroke()

  const grad = mCtx.createRadialGradient(c, c, 25, c, c, 400)
  grad.addColorStop(0, "#d2ff87")
  grad.addColorStop(0.5, "#83ef22")
  grad.addColorStop(1, "#3eb810")

  drawHourglassPath(mCtx, c, 325, 390)
  mCtx.fillStyle = grad
  mCtx.fill()

  drawHourglassPath(eCtx, c, 325, 390)
  eCtx.fillStyle = "#e4ffc9"
  eCtx.fill()

  mCtx.fillStyle = "#101417"
  mCtx.beginPath()
  mCtx.moveTo(45, 115)
  mCtx.lineTo(c - 48, c)
  mCtx.lineTo(45, size - 115)
  mCtx.closePath()
  mCtx.fill()

  mCtx.beginPath()
  mCtx.moveTo(size - 45, 115)
  mCtx.lineTo(c + 48, c)
  mCtx.lineTo(size - 45, size - 115)
  mCtx.closePath()
  mCtx.fill()

  const pair = finalizePair(mapCanvas, emCanvas)
  transformedCache.set(spec.id, pair)

  const img = new Image()
  img.crossOrigin = "anonymous"
  img.onload = () => {
    const drawSize = 350
    const pos = c - drawSize / 2
    mCtx.save()
    mCtx.globalAlpha = 0.28
    mCtx.drawImage(img, pos, pos, drawSize, drawSize)
    mCtx.restore()
    pair.map.needsUpdate = true
  }
  img.src = spec.silhouetteUrl

  return pair
}

/**
 * Alien Force / Ultimatrix Idle Face:
 * Vibrant lime-green hourglass clipped smoothly inside a crisp matte-black aperture
 * (matching the AF Recalibrated & Ultimatrix dial artwork).
 */
export function getAfIdleFaceTextures(): FaceplateTexturePair {
  if (cachedAfIdle) return cachedAfIdle
  const size = 1024
  const c = size / 2
  const [mapCanvas, mCtx] = makeCanvas(size)
  const [emCanvas, eCtx] = makeCanvas(size)

  mCtx.fillStyle = "#060807"
  mCtx.fillRect(0, 0, size, size)
  eCtx.fillStyle = "#000000"
  eCtx.fillRect(0, 0, size, size)

  const clipHourglass = (ctx: CanvasRenderingContext2D, fill: string | CanvasGradient) => {
    ctx.save()
    ctx.beginPath()
    ctx.arc(c, c, 446, 0, Math.PI * 2)
    ctx.clip()
    drawHourglassPath(ctx, c, 410, 465)
    ctx.fillStyle = fill
    ctx.fill()
    ctx.restore()
  }

  const grad = mCtx.createRadialGradient(c, c, 24, c, c, 450)
  grad.addColorStop(0, "#ccff75")
  grad.addColorStop(0.55, "#8ef224")
  grad.addColorStop(1, "#4ec412")
  clipHourglass(mCtx, grad)

  clipHourglass(eCtx, "#d2ffa6")

  const pair = finalizePair(mapCanvas, emCanvas)
  cachedAfIdle = pair
  return pair
}

/**
 * Alien Force / Ultimatrix Selecting Lens:
 * Matte-black emitter well with intensely glowing chartreuse-lime hourglass pad
 * under the hologram projection cone (matching the AF hologram pedestal reference).
 */
export function getAfSelectingFaceTextures(): FaceplateTexturePair {
  if (cachedAfSelecting) return cachedAfSelecting
  const size = 1024
  const c = size / 2
  const [mapCanvas, mCtx] = makeCanvas(size)
  const [emCanvas, eCtx] = makeCanvas(size)

  const bgGrad = mCtx.createRadialGradient(c, c, 20, c, c, 480)
  bgGrad.addColorStop(0, "#102812")
  bgGrad.addColorStop(0.65, "#070c08")
  bgGrad.addColorStop(1, "#040605")
  mCtx.fillStyle = bgGrad
  mCtx.fillRect(0, 0, size, size)

  eCtx.fillStyle = "#081209"
  eCtx.fillRect(0, 0, size, size)

  const drawPadHourglass = (ctx: CanvasRenderingContext2D, fill: string | CanvasGradient) => {
    ctx.save()
    ctx.beginPath()
    ctx.arc(c, c, 446, 0, Math.PI * 2)
    ctx.clip()
    drawHourglassPath(ctx, c, 410, 465)
    ctx.fillStyle = fill
    ctx.fill()
    ctx.restore()
  }

  const hgGrad = mCtx.createRadialGradient(c, c, 10, c, c, 430)
  hgGrad.addColorStop(0, "#f5ffd6")
  hgGrad.addColorStop(0.5, "#ccff78")
  hgGrad.addColorStop(1, "#7ae81a")
  drawPadHourglass(mCtx, hgGrad)
  drawPadHourglass(eCtx, "#eeffd1")

  // Subtle green rim halo
  mCtx.beginPath()
  mCtx.arc(c, c, 456, 0, Math.PI * 2)
  mCtx.strokeStyle = "rgba(130, 248, 38, 0.5)"
  mCtx.lineWidth = 14
  mCtx.stroke()

  const pair = finalizePair(mapCanvas, emCanvas)
  cachedAfSelecting = pair
  return pair
}

/**
 * Upright shaded 3D lime-green alien hologram texture (AF & Ultimatrix projection cone).
 * Uses the clean PNG cutouts extracted from the reference hologram sheets.
 */
export function getAfHologramTexture(holoUrl: string): THREE.CanvasTexture {
  const cached = holoTextureCache.get(holoUrl)
  if (cached) return cached

  const size = 1024
  const [canvas, ctx] = makeCanvas(size)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 16
  tex.generateMipmaps = true
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.magFilter = THREE.LinearFilter
  holoTextureCache.set(holoUrl, tex)

  const img = new Image()
  img.crossOrigin = "anonymous"
  img.onload = () => {
    ctx.clearRect(0, 0, size, size)
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = "high"

    const bottomPad = Math.round(size * 0.07)
    const maxW = size - 128
    const maxH = size - bottomPad - 48
    const ratio = Math.min(maxW / img.width, maxH / img.height)
    const drawW = Math.round(img.width * ratio)
    const drawH = Math.round(img.height * ratio)
    const dx = Math.round((size - drawW) / 2)
    const dy = size - bottomPad - drawH

    // Soft emerald outer hologram aura behind the crisp shaded sprite
    ctx.save()
    ctx.shadowColor = "rgba(138, 255, 52, 0.55)"
    ctx.shadowBlur = 14
    ctx.drawImage(img, dx, dy, drawW, drawH)
    ctx.restore()

    // Crisp full-detail shaded hologram pass
    ctx.drawImage(img, dx, dy, drawW, drawH)
    tex.needsUpdate = true
  }
  img.src = holoUrl

  return tex
}
