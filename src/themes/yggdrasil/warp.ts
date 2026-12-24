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
