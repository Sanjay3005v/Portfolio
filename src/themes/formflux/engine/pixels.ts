import { clamp } from "./geometry"
import type { RGB } from "./types"

function buildBayer8(): Float32Array {
  let m = [0]
  let size = 1
  while (size < 8) {
    const next = new Array<number>(size * 2 * size * 2)
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const v = m[y * size + x] * 4
        const nSize = size * 2
        next[y * nSize + x] = v
        next[y * nSize + x + size] = v + 2
        next[(y + size) * nSize + x] = v + 3
        next[(y + size) * nSize + x + size] = v + 1
      }
    }
    m = next
    size *= 2
  }
  const out = new Float32Array(64)
  for (let i = 0; i < 64; i++) out[i] = (m[i] + 0.5) / 64
  return out
}

const BAYER_8 = buildBayer8()

export function hexPalette(codes: string[]): RGB[] {
  return codes.map((c) => [
    parseInt(c.slice(1, 3), 16),
    parseInt(c.slice(3, 5), 16),
    parseInt(c.slice(5, 7), 16),
  ])
}

/**
 * Ordered Bayer 8x8 dithering of a [rows * cols] 0..1 intensity field into RGBA Uint8Array.
 */
export function ditherField(
  values: Float32Array,
  width: number,
  height: number,
  palette: RGB[],
  strength = 1.0,
  alpha?: Float32Array,
): Uint8Array {
  const rgba = new Uint8Array(width * height * 4)
  const maxIdx = palette.length - 1
  for (let y = 0; y < height; y++) {
    const by = y & 7
    for (let x = 0; x < width; x++) {
      const idx = y * width + x
      const grid = 0.5 + (BAYER_8[by * 8 + (x & 7)] - 0.5) * strength
      const val = clamp(values[idx], 0, 1) * maxIdx + grid
      const pIdx = clamp(Math.floor(val), 0, maxIdx)
      const [r, g, b] = palette[pIdx]
      const out = idx * 4
      rgba[out] = r
      rgba[out + 1] = g
      rgba[out + 2] = b
      rgba[out + 3] = alpha ? clamp(Math.round(alpha[idx] * 255), 0, 255) : 255
    }
  }
  return rgba
}
