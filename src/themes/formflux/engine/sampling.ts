import { curvature, smooth } from "./geometry"
import type { PartConfig, SheetStack } from "./types"

const ADVANCE = 0.66
const LEADING = 0.86

interface SamplePoint {
  u: number
  v: number
  scale: number
  row: number
  base: number
  nv: number
  part: number
}

function interpArray(x: number, xs: Float32Array, ys: Float32Array): number {
  const n = xs.length
  if (x <= xs[0]) return ys[0]
  if (x >= xs[n - 1]) return ys[n - 1]
  let lo = 0
  let hi = n - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (xs[mid] <= x) lo = mid
    else hi = mid
  }
  const span = xs[hi] - xs[lo]
  const f = span > 1e-12 ? (x - xs[lo]) / span : 0
  return ys[lo] * (1 - f) + ys[hi] * f
}

function layText(
  sheetData: Float32Array,
  sheetOffset: number,
  nu: number,
  nv: number,
  bend: Float32Array,
  bendOffset: number,
  size: number,
  density: number,
  thin: boolean,
): Array<{ u: number; v: number; scale: number; row: number }> {
  const step = new Float32Array(nu * Math.max(nv - 1, 1))
  const stepMax = new Float32Array(Math.max(nv - 1, 1))
  const fit = new Float32Array(nu * nv)

  for (let i = 0; i < nu; i++) {
    let acc = 0
    fit[i * nv] = 0
    for (let j = 0; j < nv - 1; j++) {
      const a = (sheetOffset + i * nv + j) * 3
      const b = (sheetOffset + i * nv + j + 1) * 3
      const d = Math.hypot(
        sheetData[b] - sheetData[a],
        sheetData[b + 1] - sheetData[a + 1],
        sheetData[b + 2] - sheetData[a + 2],
      )
      step[i * (nv - 1) + j] = d
      if (d > stepMax[j]) stepMax[j] = d
      acc += d
      fit[i * nv + j + 1] = (acc * density) / (size * LEADING)
    }
  }

  const rise = new Float32Array(nv)
  for (let j = 0; j < nv - 1; j++) rise[j + 1] = rise[j] + stepMax[j]

  if (thin) {
    let maxFit = 1e-6
    for (let k = 0; k < fit.length; k++) if (fit[k] > maxFit) maxFit = fit[k]
    const rowsCalc = Math.max(Math.floor((rise[nv - 1] * density) / (size * LEADING)), 2)
    const mult = Math.max(rowsCalc / maxFit, 1)
    if (mult > 1) for (let k = 0; k < fit.length; k++) fit[k] *= mult
  }

  const rows = Math.max(Math.floor((rise[nv - 1] * density) / (size * LEADING)), 2)
  const vIndices = new Float32Array(nv)
  for (let j = 0; j < nv; j++) vIndices[j] = j

  const gridU = new Float32Array(nu)
  for (let i = 0; i < nu; i++) gridU[i] = i

  const line = new Float32Array(nu * 3)
  const pack = new Float32Array(nu)
  const walk = new Float32Array(nu)
  const here = new Float32Array(nu)
  const below = new Float32Array(nu)

  const out: Array<{ u: number; v: number; scale: number; row: number }> = []

  for (let row = 0; row < rows; row++) {
    const h = ((row + 0.5) / rows) * rise[nv - 1]
    const v = interpArray(h, rise, vIndices)
    const j = Math.min(Math.floor(v), nv - 2)
    const f = v - j

    for (let i = 0; i < nu; i++) {
      const a = (sheetOffset + i * nv + j) * 3
      const b = (sheetOffset + i * nv + j + 1) * 3
      line[i * 3] = sheetData[a] * (1 - f) + sheetData[b] * f
      line[i * 3 + 1] = sheetData[a + 1] * (1 - f) + sheetData[b + 1] * f
      line[i * 3 + 2] = sheetData[a + 2] * (1 - f) + sheetData[b + 2] * f

      const bendVal = bend[bendOffset + i * nv + j]
      pack[i] = density * (1 + 0.35 * smooth(2, 14, bendVal))
      here[i] = fit[i * nv + j] * (1 - f) + fit[i * nv + j + 1] * f + 0.5
    }

    walk[0] = 0
    for (let i = 0; i < nu - 1; i++) {
      const dist = Math.hypot(
        line[(i + 1) * 3] - line[i * 3],
        line[(i + 1) * 3 + 1] - line[i * 3 + 1],
        line[(i + 1) * 3 + 2] - line[i * 3 + 2],
      )
      walk[i + 1] = walk[i] + dist * ((pack[i] + pack[i + 1]) * 0.5)
    }

    const totalWalk = walk[nu - 1]
    const count = Math.floor(totalWalk / (size * ADVANCE))
    if (count < 1) {
      below.set(here)
      continue
    }

    for (let c = 0; c < count; c++) {
      const at = ((c + 0.5) / count) * totalWalk
      const u = interpArray(at, walk, gridU)
      const room = Math.floor(interpArray(u, gridU, here))
      const prevRoom = Math.floor(interpArray(u, gridU, below))
      if (room > prevRoom) {
        const scale = size / interpArray(u, gridU, pack)
        out.push({ u, v, scale, row })
      }
    }
    below.set(here)
  }

  return out
}

function layRows(
  sheetData: Float32Array,
  sheetOffset: number,
  nu: number,
  nv: number,
  size: number,
  density: number,
): Array<{ u: number; v: number; scale: number; row: number }> {
  const midU = Math.floor(nu / 2)
  const rise = new Float32Array(nv)
  for (let j = 0; j < nv - 1; j++) {
    const a = (sheetOffset + midU * nv + j) * 3
    const b = (sheetOffset + midU * nv + j + 1) * 3
    rise[j + 1] =
      rise[j] +
      Math.hypot(
        sheetData[b] - sheetData[a],
        sheetData[b + 1] - sheetData[a + 1],
        sheetData[b + 2] - sheetData[a + 2],
      )
  }

  const rows = Math.max(Math.floor((rise[nv - 1] * density) / (size * LEADING)), 2)
  const vIndices = new Float32Array(nv)
  for (let j = 0; j < nv; j++) vIndices[j] = j

  const gridU = new Float32Array(nu)
  for (let i = 0; i < nu; i++) gridU[i] = i

  const line = new Float32Array(nu * 3)
  const walk = new Float32Array(nu)
  const out: Array<{ u: number; v: number; scale: number; row: number }> = []

  for (let row = 0; row < rows; row++) {
    const h = ((row + 0.5) / rows) * rise[nv - 1]
    const v = interpArray(h, rise, vIndices)
    const j = Math.min(Math.floor(v), nv - 2)
    const f = v - j

    for (let i = 0; i < nu; i++) {
      const a = (sheetOffset + i * nv + j) * 3
      const b = (sheetOffset + i * nv + j + 1) * 3
      line[i * 3] = sheetData[a] * (1 - f) + sheetData[b] * f
      line[i * 3 + 1] = sheetData[a + 1] * (1 - f) + sheetData[b + 1] * f
      line[i * 3 + 2] = sheetData[a + 2] * (1 - f) + sheetData[b + 2] * f
    }

    walk[0] = 0
    for (let i = 0; i < nu - 1; i++) {
      walk[i + 1] =
        walk[i] +
        Math.hypot(
          line[(i + 1) * 3] - line[i * 3],
          line[(i + 1) * 3 + 1] - line[i * 3 + 1],
          line[(i + 1) * 3 + 2] - line[i * 3 + 2],
        )
    }

    const totalWalk = walk[nu - 1]
    const count = Math.max(Math.floor((totalWalk * density) / (size * ADVANCE)), 1)
    const scale = size / density
    for (let c = 0; c < count; c++) {
      const at = ((c + 0.5) / count) * totalWalk
      const u = interpArray(at, walk, gridU)
      out.push({ u, v, scale, row })
    }
  }
  return out
}

export class Typeset {
  public readonly count: number
  public readonly scale: Float32Array
  public readonly part: Int32Array
  public readonly row: Int32Array
  public readonly column: Int32Array
  public readonly rowStart: number[]
  public readonly corner: Int32Array // 4 * count
  public readonly weight: Float32Array // 4 * count
  public readonly birth: Float32Array
  public readonly shapes: Record<string, [number, number, number]> = {}

  constructor(
    parts: PartConfig[],
    restPose: Record<string, SheetStack>,
    births: Record<string, Float32Array>,
    glyphScaleMultiplier = 1.0,
  ) {
    const samples: SamplePoint[] = []
    let offset = 0
    let rowBase = 0

    for (let partIdx = 0; partIdx < parts.length; partIdx++) {
      const part = parts[partIdx]
      const stack = restPose[part.name]
      const { n, nu, nv, data } = stack
      this.shapes[part.name] = [n, nu, nv]

      if (part.single) {
        const midU = Math.floor(nu / 2)
        const midV = (nv - 1) / 2
        const uMid = (nu - 1) / 2
        for (let k = 0; k < n; k++) {
          const sBase = k * nu * nv
          const a = (sBase + midU * nv) * 3
          const b = (sBase + midU * nv + (nv - 1)) * 3
          const height =
            Math.hypot(data[b] - data[a], data[b + 1] - data[a + 1], data[b + 2] - data[a + 2]) *
            glyphScaleMultiplier
          samples.push({
            u: uMid,
            v: midV,
            scale: Math.max(height, 0.008),
            row: rowBase + Math.floor(k / 48),
            base: offset + sBase,
            nv,
            part: partIdx,
          })
        }
        rowBase += Math.floor(Math.max(n - 1, 0) / 48) + 1
        offset += n * nu * nv
        continue
      }

      const glyphSize = (part.glyph ?? 0.034) * glyphScaleMultiplier
      const density = part.density ?? 1.0
      const bend = part.even ? new Float32Array(0) : curvature(stack)

      for (let k = 0; k < n; k++) {
        const sOffset = k * nu * nv
        const pts = part.even
          ? layRows(data, sOffset, nu, nv, glyphSize, density)
          : layText(data, sOffset, nu, nv, bend, sOffset, glyphSize, density, Boolean(part.thin))
        if (pts.length === 0) continue

        let maxRow = 0
        for (const pt of pts) {
          if (pt.row > maxRow) maxRow = pt.row
          samples.push({
            u: pt.u,
            v: pt.v,
            scale: pt.scale,
            row: pt.row + rowBase,
            base: offset + sOffset,
            nv,
            part: partIdx,
          })
        }
        rowBase += maxRow + 1
      }
      offset += n * nu * nv
    }

    this.count = samples.length
    this.scale = new Float32Array(this.count)
    this.part = new Int32Array(this.count)
    this.row = new Int32Array(this.count)
    this.column = new Int32Array(this.count)
    this.corner = new Int32Array(this.count * 4)
    this.weight = new Float32Array(this.count * 4)
    this.rowStart = []

    const maxVertexIndex = Math.max(offset - 1, 0)
    let currentRow = -1
    let col = 0

    for (let idx = 0; idx < this.count; idx++) {
      const s = samples[idx]
      this.scale[idx] = s.scale
      this.part[idx] = s.part
      this.row[idx] = s.row

      if (s.row !== currentRow) {
        currentRow = s.row
        col = 0
        this.rowStart.push(idx)
      }
      this.column[idx] = col++

      const iu = Math.min(Math.floor(s.u), 1e6)
      const iv = Math.min(Math.floor(s.v), s.nv - 2)
      const fu = s.u - iu
      const fv = s.v - iv
      const cornerIdx = s.base + iu * s.nv + Math.max(0, iv)

      const cPtr = idx * 4
      this.corner[cPtr] = Math.min(cornerIdx, maxVertexIndex)
      this.corner[cPtr + 1] = Math.min(cornerIdx + 1, maxVertexIndex)
      this.corner[cPtr + 2] = Math.min(cornerIdx + s.nv, maxVertexIndex)
      this.corner[cPtr + 3] = Math.min(cornerIdx + s.nv + 1, maxVertexIndex)

      this.weight[cPtr] = (1 - fu) * (1 - fv)
      this.weight[cPtr + 1] = (1 - fu) * fv
      this.weight[cPtr + 2] = fu * (1 - fv)
      this.weight[cPtr + 3] = fu * fv
    }

    // Gather birth time per glyph
    const flatBirth = new Float32Array(offset)
    let bPtr = 0
    for (const part of parts) {
      const b = births[part.name]
      flatBirth.set(b, bPtr)
      bPtr += b.length
    }
    this.birth = this.gatherScalar(flatBirth)
  }

  public gatherScalar(field: Float32Array, out?: Float32Array): Float32Array {
    const target = out ?? new Float32Array(this.count)
    for (let i = 0; i < this.count; i++) {
      const p = i * 4
      target[i] =
        field[this.corner[p]] * this.weight[p] +
        field[this.corner[p + 1]] * this.weight[p + 1] +
        field[this.corner[p + 2]] * this.weight[p + 2] +
        field[this.corner[p + 3]] * this.weight[p + 3]
    }
    return target
  }

  public gatherVec3(field: Float32Array, out?: Float32Array): Float32Array {
    const target = out ?? new Float32Array(this.count * 3)
    for (let i = 0; i < this.count; i++) {
      const p = i * 4
      const c0 = this.corner[p] * 3
      const c1 = this.corner[p + 1] * 3
      const c2 = this.corner[p + 2] * 3
      const c3 = this.corner[p + 3] * 3
      const w0 = this.weight[p]
      const w1 = this.weight[p + 1]
      const w2 = this.weight[p + 2]
      const w3 = this.weight[p + 3]

      const o = i * 3
      target[o] = field[c0] * w0 + field[c1] * w1 + field[c2] * w2 + field[c3] * w3
      target[o + 1] = field[c0 + 1] * w0 + field[c1 + 1] * w1 + field[c2 + 1] * w2 + field[c3 + 1] * w3
      target[o + 2] = field[c0 + 2] * w0 + field[c1 + 2] * w1 + field[c2 + 2] * w2 + field[c3 + 2] * w3
    }
    return target
  }
}
