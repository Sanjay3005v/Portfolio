import * as THREE from "three"

export interface TalismanTextureBundle {
  map: THREE.CanvasTexture
  bumpMap: THREE.CanvasTexture
  emissiveMap: THREE.CanvasTexture
}

const bundleCache = new Map<string, TalismanTextureBundle>()

function makeBlankCanvas(size: number, fill: string): HTMLCanvasElement {
  const c = document.createElement("canvas")
  c.width = size
  c.height = size
  const ctx = c.getContext("2d")
  if (ctx) {
    ctx.fillStyle = fill
    ctx.fillRect(0, 0, size, size)
  }
  return c
}

/**
 * Generates synchronized albedo (`map`), carved relief (`bumpMap`), and
 * selective pigment luminescence (`emissiveMap`) textures from a 2D talisman image.
 *
 * Dark ink contours and the outer octagon groove carve deep inward in `bumpMap`,
 * while the central animal mineral pigment gently embosses and selectively glows
 * in `emissiveMap` on hover/click without washing out the surrounding granite.
 */
export function getTalismanTextureBundle(imageUrl: string): TalismanTextureBundle {
  const cached = bundleCache.get(imageUrl)
  if (cached) return cached

  const size = 512
  const mapCanvas = makeBlankCanvas(size, "#92969c")
  const bumpCanvas = makeBlankCanvas(size, "#888888")
  const emissiveCanvas = makeBlankCanvas(size, "#000000")

  const map = new THREE.CanvasTexture(mapCanvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  map.needsUpdate = true

  const bumpMap = new THREE.CanvasTexture(bumpCanvas)
  bumpMap.anisotropy = 4
  bumpMap.needsUpdate = true

  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas)
  emissiveMap.colorSpace = THREE.SRGBColorSpace
  emissiveMap.anisotropy = 4
  emissiveMap.needsUpdate = true

  const bundle: TalismanTextureBundle = { map, bumpMap, emissiveMap }
  bundleCache.set(imageUrl, bundle)

  const img = new Image()
  img.crossOrigin = "anonymous"
  img.onload = () => {
    const mapCtx = mapCanvas.getContext("2d")
    const bumpCtx = bumpCanvas.getContext("2d")
    const emCtx = emissiveCanvas.getContext("2d")
    if (!mapCtx || !bumpCtx || !emCtx) return

    mapCtx.drawImage(img, 0, 0, size, size)
    const src = mapCtx.getImageData(0, 0, size, size)
    const d = src.data

    const bumpData = bumpCtx.createImageData(size, size)
    const emData = emCtx.createImageData(size, size)
    const bOut = bumpData.data
    const eOut = emData.data
    const half = size * 0.5

    for (let y = 0; y < size; y++) {
      const dy = Math.abs(y - half) / half
      for (let x = 0; x < size; x++) {
        const dx = Math.abs(x - half) / half
        // Normalized flat-top octagon distance (1.0 ≈ outer rim of image)
        const octDist = Math.max(dx, dy, (dx + dy) * 0.7071)

        const idx = (y * size + x) * 4
        const r = d[idx]
        const g = d[idx + 1]
        const b = d[idx + 2]

        const lum = 0.299 * r + 0.587 * g + 0.114 * b
        const maxC = Math.max(r, g, b)
        const minC = Math.min(r, g, b)
        const sat = maxC - minC

        // Carve dark ink contours & octagonal grooves sharply inward; raise painted pigment gently
        let heightVal: number
        if (lum < 112) {
          // Chiseled dark sumi-e ink strokes and octagon groove borders
          heightVal = Math.max(8, (lum / 112) * 102)
        } else if (octDist < 0.78 && (sat > 18 || lum > 186)) {
          // Slightly raised painted / glazed mineral inlay
          heightVal = Math.min(248, 166 + sat * 0.45 + Math.max(0, lum - 180) * 0.45)
        } else {
          // Fine granite micro-relief
          heightVal = 136 + (lum - 154) * 0.48
        }
        const hByte = Math.max(0, Math.min(255, heightVal | 0))
        bOut[idx] = hByte
        bOut[idx + 1] = hByte
        bOut[idx + 2] = hByte
        bOut[idx + 3] = 255

        // Selective emissive mask inside the inner carved octagon
        let er = 0
        let eg = 0
        let eb = 0
        if (octDist < 0.82 && lum > 55) {
          if (sat > 20) {
            const k = Math.min(1, (sat - 16) / 34)
            er = Math.min(255, (r * k) | 0)
            eg = Math.min(255, (g * k) | 0)
            eb = Math.min(255, (b * k) | 0)
          } else if (octDist < 0.68 && lum > 194) {
            // Soft warm mineral shimmer for ivory/white carved highlights (Tiger/Rabbit/Rat)
            const w = Math.min(1, (lum - 194) / 48) * 0.72
            er = (r * w) | 0
            eg = (g * w) | 0
            eb = (b * w) | 0
          }
        }
        eOut[idx] = er
        eOut[idx + 1] = eg
        eOut[idx + 2] = eb
        eOut[idx + 3] = 255
      }
    }

    bumpCtx.putImageData(bumpData, 0, 0)
    emCtx.putImageData(emData, 0, 0)

    map.needsUpdate = true
    bumpMap.needsUpdate = true
    emissiveMap.needsUpdate = true
  }
  img.src = imageUrl

  return bundle
}
