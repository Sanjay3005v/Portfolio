export type BranchAnchor = {
  id: string
  origX: number
  origY: number
  x: number
  y: number
}

export const TREE_W = 960
export const TREE_H = 540
const INFLUENCE_R = 165

export type TreeFitMode = "slice" | "meet" | "focus"

export type TreeProjection = {
  cw: number
  ch: number
  mode: TreeFitMode
  scaleX: number
  scaleY: number
  offX: number
  offY: number
}

/**
 * Shared projection mapping 960x540 tree coordinates into any viewport aspect ratio:
 * - Standard widescreen (1.15..1.85): full-bleed cover ("slice")
 * - Ultrawide / mobile landscape (> 1.85): full tree contained ("meet")
 * - Compact / portrait (< 1.15): crops outer nebula margin & stretches vertically gently on tall phones ("focus")
 */
export function getTreeProjection(cw: number, ch: number): TreeProjection {
  const safeW = Math.max(1, cw)
  const safeH = Math.max(1, ch)
  const aspect = safeW / safeH

  if (aspect >= 1.15 && aspect <= 1.85) {
    const scale = Math.max(safeW / TREE_W, safeH / TREE_H)
    return {
      cw: safeW,
      ch: safeH,
      mode: "slice",
      scaleX: scale,
      scaleY: scale,
      offX: (safeW - TREE_W * scale) / 2,
      offY: (safeH - TREE_H * scale) / 2,
    }
  }

  if (aspect > 1.85) {
    const scale = Math.min(safeW / TREE_W, safeH / TREE_H)
    return {
      cw: safeW,
      ch: safeH,
      mode: "meet",
      scaleX: scale,
      scaleY: scale,
      offX: (safeW - TREE_W * scale) / 2,
      offY: (safeH - TREE_H * scale) / 2,
    }
  }

  const vbX = 135
  const vbW = 690
  const baseScale = Math.min(safeW / vbW, safeH / TREE_H)
  const scaleX = baseScale
  const targetH =
    aspect < 0.85
      ? Math.min(safeH * 0.72, safeW * 1.42)
      : TREE_H * baseScale
  const scaleY = Math.max(baseScale, targetH / TREE_H)

  return {
    cw: safeW,
    ch: safeH,
    mode: "focus",
    scaleX,
    scaleY,
    offX: (safeW - vbW * scaleX) / 2 - vbX * scaleX,
    offY: (safeH - TREE_H * scaleY) / 2 - (aspect < 0.85 ? 10 : 0),
  }
}

export function projectTreePoint(
  wx: number,
  wy: number,
  proj: TreeProjection,
): { x: number; y: number } {
  return {
    x: proj.offX + wx * proj.scaleX,
    y: proj.offY + wy * proj.scaleY,
  }
}

export function warpTreePoint(
  px: number,
  py: number,
  anchors: BranchAnchor[],
  timeSec: number,
  sway: boolean,
): { x: number; y: number } {
  const u = px / TREE_W
  const v = py / TREE_H
  const edgePin =
    Math.min(1, u * 7, (1 - u) * 7) * Math.min(1, v * 7, (1 - v) * 7)

  let dxSum = 0
  let dySum = 0
  let wMax = 0
  let wSum = 0

  for (let i = 0; i < anchors.length; i++) {
    const a = anchors[i]
    const mdx = a.x - a.origX
    const mdy = a.y - a.origY
    if (mdx === 0 && mdy === 0) continue

    const distSq = (px - a.origX) ** 2 + (py - a.origY) ** 2
    const w = Math.exp(-distSq / (2 * INFLUENCE_R * INFLUENCE_R))
    if (w > 0.001) {
      dxSum += mdx * w
      dySum += mdy * w
      wSum += w
      if (w > wMax) wMax = w
    }
  }

  let dx = 0
  let dy = 0
  if (wSum > 0) {
    const norm = wSum > 1 ? wMax / wSum : 1
    dx = dxSum * norm * edgePin
    dy = dySum * norm * edgePin
  }

  if (sway) {
    const canopyFactor = Math.max(0, 1 - v * 1.15) * edgePin
    dx += Math.sin(timeSec * 0.9 + py * 0.015 + px * 0.006) * 3.8 * canopyFactor
    dy += Math.cos(timeSec * 0.75 + px * 0.012) * 2.2 * canopyFactor
  }

  return { x: px + dx, y: py + dy }
}
