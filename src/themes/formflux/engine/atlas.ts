import * as THREE from "three"

export const ATLAS_COLS = 16
export const ATLAS_ROWS = 6
export const SOLID_LAYER = 95

export const DENSE_CHARS = "@#%&$8WM"
export const SPARSE_CHARS = "+=<>{}[]"
export const RAMP_CHARS = ".:=+*#%@"
export const SYMBOLS = "@#$%&*+=<>[]{}"

export function charToLayer(c: string): number {
  if (c === "█") return SOLID_LAYER
  const code = c.charCodeAt(0)
  return Math.max(0, Math.min(94, code - 32))
}

export function stringToLayers(chars: string): number[] {
  const out: number[] = []
  for (let i = 0; i < chars.length; i++) {
    out.push(charToLayer(chars[i]))
  }
  return out
}

/**
 * Generates a crisp 16x6 grid monospace glyph atlas (95 ASCII chars + solid square).
 * Uses JetBrains Mono / DejaVu Sans Mono / Consolas for authentic FORM//FLUX rendering.
 */
export function createGlyphAtlasTexture(cellSize = 96): THREE.CanvasTexture {
  const width = ATLAS_COLS * cellSize
  const height = ATLAS_ROWS * cellSize
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height

  const ctx = canvas.getContext("2d")
  if (ctx) {
    ctx.clearRect(0, 0, width, height)
    const fontSize = Math.round(cellSize / 1.3)
    ctx.font = `700 ${fontSize}px "JetBrains Mono", "DejaVu Sans Mono", "Fira Code", monospace`
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillStyle = "#ffffff"

    for (let i = 0; i < 95; i++) {
      const col = i % ATLAS_COLS
      const row = Math.floor(i / ATLAS_COLS)
      const cx = col * cellSize + cellSize * 0.5
      const cy = row * cellSize + cellSize * 0.52
      ctx.fillText(String.fromCharCode(32 + i), cx, cy)
    }

    // Layer 95: solid square █
    const sCol = SOLID_LAYER % ATLAS_COLS
    const sRow = Math.floor(SOLID_LAYER / ATLAS_COLS)
    ctx.fillRect(sCol * cellSize + 2, sRow * cellSize + 2, cellSize - 4, cellSize - 4)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.flipY = false
  texture.generateMipmaps = true
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.magFilter = THREE.LinearFilter
  texture.anisotropy = 8
  texture.needsUpdate = true
  return texture
}
