import * as THREE from "three"

export interface TalismanTextureBundle {
  map: THREE.CanvasTexture
  bumpMap: THREE.CanvasTexture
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
 * Generates synchronized 2048px albedo (`map`) and fast 512px carved relief (`bumpMap`)
 * CanvasTextures with fixed allocation sizes and 16x anisotropy.
 */
export function getTalismanTextureBundle(imageUrl: string): TalismanTextureBundle {
  const cached = bundleCache.get(imageUrl)
  if (cached) return cached

  const mapSize = 2048
  const bumpSize = 512

  const mapCanvas = makeBlankCanvas(mapSize, "#b8bcc2")
  const bumpCanvas = makeBlankCanvas(bumpSize, "#969696")

  const map = new THREE.CanvasTexture(mapCanvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 16
  map.minFilter = THREE.LinearMipmapLinearFilter
  map.magFilter = THREE.LinearFilter
  map.needsUpdate = true

  const bumpMap = new THREE.CanvasTexture(bumpCanvas)
  bumpMap.anisotropy = 8
  bumpMap.minFilter = THREE.LinearMipmapLinearFilter
  bumpMap.magFilter = THREE.LinearFilter
  bumpMap.needsUpdate = true

  const bundle: TalismanTextureBundle = { map, bumpMap }
  bundleCache.set(imageUrl, bundle)

  const img = new Image()
  img.crossOrigin = "anonymous"
  img.onload = () => {
    const mapCtx = mapCanvas.getContext("2d")
    const bumpCtx = bumpCanvas.getContext("2d")
    if (!mapCtx || !bumpCtx) return

    mapCtx.imageSmoothingEnabled = true
    mapCtx.imageSmoothingQuality = "high"
    mapCtx.drawImage(img, 0, 0, mapSize, mapSize)
    map.needsUpdate = true

    // Fast 512px bump derivation (~16x fewer pixels than 2048px)
    bumpCtx.drawImage(img, 0, 0, bumpSize, bumpSize)
    const d = bumpCtx.getImageData(0, 0, bumpSize, bumpSize).data
    const bumpData = bumpCtx.createImageData(bumpSize, bumpSize)
    const bOut = bumpData.data
    const half = bumpSize * 0.5

    for (let y = 0; y < bumpSize; y++) {
      const dy = Math.abs(y - half) / half
      for (let x = 0; x < bumpSize; x++) {
        const dx = Math.abs(x - half) / half
        const octDist = Math.max(dx, dy, (dx + dy) * 0.7071)

        const idx = (y * bumpSize + x) * 4
        const r = d[idx]
        const g = d[idx + 1]
        const b = d[idx + 2]
        const lum = 0.299 * r + 0.587 * g + 0.114 * b
        const sat = Math.max(r, g, b) - Math.min(r, g, b)

        let heightVal = 152
        if (lum < 88 && sat < 24) {
          heightVal = 40
        } else if (octDist < 0.78 && sat > 22) {
          heightVal = 178
        }

        bOut[idx] = heightVal
        bOut[idx + 1] = heightVal
        bOut[idx + 2] = heightVal
        bOut[idx + 3] = 255
      }
    }

    bumpCtx.putImageData(bumpData, 0, 0)
    bumpMap.needsUpdate = true
  }
  img.src = imageUrl

  return bundle
}
