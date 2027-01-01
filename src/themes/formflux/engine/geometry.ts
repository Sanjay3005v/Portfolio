import type { RGB, SheetStack } from "./types"

export const TAU = Math.PI * 2
export const GOLDEN = Math.PI * (3 - Math.sqrt(5))

export function clamp(x: number, lo: number, hi: number): number {
  return x < lo ? lo : x > hi ? hi : x
}

export function lerp(a: number, b: number, k: number): number {
  return a + (b - a) * k
}

export function smooth(a: number, b: number, x: number): number {
  const k = clamp((x - a) / (b - a), 0, 1)
  return k * k * (3 - 2 * k)
}

export function linspace(start: number, stop: number, count: number): Float32Array {
  const out = new Float32Array(count)
  if (count <= 1) {
    if (count === 1) out[0] = start
    return out
  }
  const step = (stop - start) / (count - 1)
  for (let i = 0; i < count; i++) out[i] = start + i * step
  return out
}

export function unit3(x: number, y: number, z: number): RGB {
  const len = Math.hypot(x, y, z)
  const inv = len > 1e-9 ? 1 / len : 1
  return [x * inv, y * inv, z * inv]
}

export function rotatePoint(
  x: number,
  y: number,
  z: number,
  axis: "x" | "y" | "z",
  angle: number,
): RGB {
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  if (axis === "x") return [x, c * y - s * z, s * y + c * z]
  if (axis === "y") return [c * x + s * z, y, -s * x + c * z]
  return [c * x - s * y, s * x + c * y, z]
}

export function rotateStackInPlace(
  stack: SheetStack,
  axis: "x" | "y" | "z",
  angle: number,
): SheetStack {
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  const d = stack.data
  for (let i = 0; i < d.length; i += 3) {
    const x = d[i]
    const y = d[i + 1]
    const z = d[i + 2]
    if (axis === "x") {
      d[i + 1] = c * y - s * z
      d[i + 2] = s * y + c * z
    } else if (axis === "y") {
      d[i] = c * x + s * z
      d[i + 2] = -s * x + c * z
    } else {
      d[i] = c * x - s * y
      d[i + 1] = s * x + c * y
    }
  }
  return stack
}

export function translateStackInPlace(stack: SheetStack, dx: number, dy: number, dz: number): SheetStack {
  const d = stack.data
  for (let i = 0; i < d.length; i += 3) {
    d[i] += dx
    d[i + 1] += dy
    d[i + 2] += dz
  }
  return stack
}

export function stackSheets(sheets: SheetStack[]): SheetStack {
  if (sheets.length === 0) return { n: 0, nu: 0, nv: 0, data: new Float32Array(0) }
  const { nu, nv } = sheets[0]
  let totalN = 0
  for (const s of sheets) totalN += s.n
  const data = new Float32Array(totalN * nu * nv * 3)
  let offset = 0
  for (const s of sheets) {
    data.set(s.data, offset)
    offset += s.data.length
  }
  return { n: totalN, nu, nv, data }
}

/**
 * Sweep a circular cross-section along path[nu * 3] -> SheetStack(1, nu, sides)
 */
export function tube(path: Float32Array, radius: Float32Array | number, sides = 18): SheetStack {
  const nu = path.length / 3
  const data = new Float32Array(nu * sides * 3)

  for (let i = 0; i < nu; i++) {
    const prev = Math.max(0, i - 1)
    const next = Math.min(nu - 1, i + 1)
    const [tx, ty, tz] = unit3(
      path[next * 3] - path[prev * 3],
      path[next * 3 + 1] - path[prev * 3 + 1],
      path[next * 3 + 2] - path[prev * 3 + 2],
    )
    const hx = Math.abs(tx) > 0.9 ? 0 : 1
    const hy = Math.abs(tx) > 0.9 ? 1 : 0
    const hz = 0

    // side = unit(cross(tangent, helper))
    const cx = ty * hz - tz * hy
    const cy = tz * hx - tx * hz
    const cz = tx * hy - ty * hx
    const [sx, sy, sz] = unit3(cx, cy, cz)

    // other = cross(tangent, side)
    const ox = ty * sz - tz * sy
    const oy = tz * sx - tx * sz
    const oz = tx * sy - ty * sx

    const r = typeof radius === "number" ? radius : radius[i]
    const px = path[i * 3]
    const py = path[i * 3 + 1]
    const pz = path[i * 3 + 2]

    for (let j = 0; j < sides; j++) {
      const a = (TAU * j) / (sides - 1)
      const ca = Math.cos(a) * r
      const sa = Math.sin(a) * r
      const out = (i * sides + j) * 3
      data[out] = px + ca * sx + sa * ox
      data[out + 1] = py + ca * sy + sa * oy
      data[out + 2] = pz + ca * sz + sa * oz
    }
  }
  return { n: 1, nu, nv: sides, data }
}

/**
 * Sweep a stack of paths with fixed helper directions per sheet so tubes never twist.
 * radius can be per-sheet-vertex [n * nu] or per-sheet-vertex-side [n * nu * sides]
 */
export function tubes(
  paths: Float32Array,
  n: number,
  nu: number,
  radius: Float32Array,
  sides: number,
  helpers: Float32Array,
  radialRelief = false,
): SheetStack {
  const data = new Float32Array(n * nu * sides * 3)

  for (let sIdx = 0; sIdx < n; sIdx++) {
    const hx = helpers[sIdx * 3]
    const hy = helpers[sIdx * 3 + 1]
    const hz = helpers[sIdx * 3 + 2]
    const pathBase = sIdx * nu * 3
    const radBase = radialRelief ? sIdx * nu * sides : sIdx * nu

    for (let i = 0; i < nu; i++) {
      const prev = Math.max(0, i - 1)
      const next = Math.min(nu - 1, i + 1)
      const [tx, ty, tz] = unit3(
        paths[pathBase + next * 3] - paths[pathBase + prev * 3],
        paths[pathBase + next * 3 + 1] - paths[pathBase + prev * 3 + 1],
        paths[pathBase + next * 3 + 2] - paths[pathBase + prev * 3 + 2],
      )
      const cx = ty * hz - tz * hy
      const cy = tz * hx - tx * hz
      const cz = tx * hy - ty * hx
      const [sx, sy, sz] = unit3(cx, cy, cz)

      const ox = ty * sz - tz * sy
      const oy = tz * sx - tx * sz
      const oz = tx * sy - ty * sx

      const px = paths[pathBase + i * 3]
      const py = paths[pathBase + i * 3 + 1]
      const pz = paths[pathBase + i * 3 + 2]

      for (let j = 0; j < sides; j++) {
        const a = (TAU * j) / (sides - 1)
        const r = radialRelief ? radius[radBase + i * sides + j] : radius[radBase + i]
        const ca = Math.cos(a) * r
        const sa = Math.sin(a) * r
        const out = ((sIdx * nu + i) * sides + j) * 3
        data[out] = px + ca * sx + sa * ox
        data[out + 1] = py + ca * sy + sa * oy
        data[out + 2] = pz + ca * sz + sa * oz
      }
    }
  }
  return { n, nu, nv: sides, data }
}

export function ellipsoid(center: RGB, radii: RGB, nu = 40, nv = 24): SheetStack {
  const data = new Float32Array(nu * nv * 3)
  for (let i = 0; i < nu; i++) {
    const a = -Math.PI + (TAU * i) / (nu - 1)
    const sa = Math.sin(a)
    const ca = Math.cos(a)
    for (let j = 0; j < nv; j++) {
      const b = -Math.PI / 2 + (Math.PI * j) / (nv - 1)
      const cb = Math.cos(b)
      const sb = Math.sin(b)
      const out = (i * nv + j) * 3
      data[out] = center[0] + cb * sa * radii[0]
      data[out + 1] = center[1] + sb * radii[1]
      data[out + 2] = center[2] + cb * ca * radii[2]
    }
  }
  return { n: 1, nu, nv, data }
}

export function roundedBox(
  center: RGB,
  half: RGB,
  power = 5.0,
  nu = 52,
  nv = 28,
): SheetStack {
  const data = new Float32Array(nu * nv * 3)
  for (let i = 0; i < nu; i++) {
    const a = -Math.PI + (TAU * i) / (nu - 1)
    const sa = Math.sin(a)
    const ca = Math.cos(a)
    for (let j = 0; j < nv; j++) {
      const b = -Math.PI / 2 + (Math.PI * j) / (nv - 1)
      const cb = Math.cos(b)
      const sb = Math.sin(b)
      const bx = cb * sa * half[0]
      const by = sb * half[1]
      const bz = cb * ca * half[2]
      const sum =
        Math.pow(Math.abs(bx / half[0]), power) +
        Math.pow(Math.abs(by / half[1]), power) +
        Math.pow(Math.abs(bz / half[2]), power)
      const scale = Math.pow(Math.max(sum, 1e-9), -1 / power)
      const out = (i * nv + j) * 3
      data[out] = center[0] + bx * scale
      data[out + 1] = center[1] + by * scale
      data[out + 2] = center[2] + bz * scale
    }
  }
  return { n: 1, nu, nv, data }
}

/**
 * Compute unit tangents T (along u) and normals N (u x v) for every grid vertex.
 */
export function frames(stack: SheetStack): { T: Float32Array; N: Float32Array } {
  const { n, nu, nv, data } = stack
  const total = n * nu * nv * 3
  const T = new Float32Array(total)
  const N = new Float32Array(total)

  for (let s = 0; s < n; s++) {
    const base = s * nu * nv
    for (let i = 0; i < nu; i++) {
      const i0 = Math.max(0, i - 1)
      const i1 = Math.min(nu - 1, i + 1)
      for (let j = 0; j < nv; j++) {
        const j0 = Math.max(0, j - 1)
        const j1 = Math.min(nv - 1, j + 1)

        const uA = (base + i0 * nv + j) * 3
        const uB = (base + i1 * nv + j) * 3
        const dux = data[uB] - data[uA]
        const duy = data[uB + 1] - data[uA + 1]
        const duz = data[uB + 2] - data[uA + 2]

        const vA = (base + i * nv + j0) * 3
        const vB = (base + i * nv + j1) * 3
        const dvx = data[vB] - data[vA]
        const dvy = data[vB + 1] - data[vA + 1]
        const dvz = data[vB + 2] - data[vA + 2]

        const idx = (base + i * nv + j) * 3
        const uLen = Math.hypot(dux, duy, duz) || 1
        T[idx] = dux / uLen
        T[idx + 1] = duy / uLen
        T[idx + 2] = duz / uLen

        const nx = duy * dvz - duz * dvy
        const ny = duz * dvx - dux * dvz
        const nz = dux * dvy - duy * dvx
        const nLen = Math.hypot(nx, ny, nz) || 1
        N[idx] = nx / nLen
        N[idx + 1] = ny / nLen
        N[idx + 2] = nz / nLen
      }
    }
  }
  return { T, N }
}

/**
 * How fast the normal turns per unit length at each vertex of a stack.
 */
export function curvature(stack: SheetStack): Float32Array {
  const { n, nu, nv, data } = stack
  const { N } = frames(stack)
  const bend = new Float32Array(n * nu * nv)

  for (let s = 0; s < n; s++) {
    const base = s * nu * nv
    for (let i = 0; i < nu; i++) {
      const i0 = Math.max(0, i - 1)
      const i1 = Math.min(nu - 1, i + 1)
      for (let j = 0; j < nv; j++) {
        const j0 = Math.max(0, j - 1)
        const j1 = Math.min(nv - 1, j + 1)

        const uA = (base + i0 * nv + j) * 3
        const uB = (base + i1 * nv + j) * 3
        const dnU = Math.hypot(N[uB] - N[uA], N[uB + 1] - N[uA + 1], N[uB + 2] - N[uA + 2])
        const dpU = Math.max(
          1e-3,
          Math.hypot(data[uB] - data[uA], data[uB + 1] - data[uA + 1], data[uB + 2] - data[uA + 2]),
        )

        const vA = (base + i * nv + j0) * 3
        const vB = (base + i * nv + j1) * 3
        const dnV = Math.hypot(N[vB] - N[vA], N[vB + 1] - N[vA + 1], N[vB + 2] - N[vA + 2])
        const dpV = Math.max(
          1e-3,
          Math.hypot(data[vB] - data[vA], data[vB + 1] - data[vA + 1], data[vB + 2] - data[vA + 2]),
        )

        bend[base + i * nv + j] = dnU / dpU + dnV / dpV
      }
    }
  }
  return bend
}

/**
 * Index buffer for a stack of n grids of shape (nu, nv).
 */
export function buildGridIndices(n: number, nu: number, nv: number, baseOffset: number): Uint32Array {
  const quads = n * (nu - 1) * (nv - 1)
  const indices = new Uint32Array(quads * 6)
  let ptr = 0
  for (let s = 0; s < n; s++) {
    const sBase = baseOffset + s * nu * nv
    for (let i = 0; i < nu - 1; i++) {
      for (let j = 0; j < nv - 1; j++) {
        const a = sBase + i * nv + j
        const b = sBase + (i + 1) * nv + j
        const c = sBase + (i + 1) * nv + (j + 1)
        const d = sBase + i * nv + (j + 1)
        indices[ptr++] = a
        indices[ptr++] = b
        indices[ptr++] = c
        indices[ptr++] = a
        indices[ptr++] = c
        indices[ptr++] = d
      }
    }
  }
  return indices
}

/**
 * Monotone cubic Hermite interpolation (PCHIP-like) for 1D curves.
 */
export function pchipInterpolator(xs: number[], ys: number[]): (x: number) => number {
  const n = xs.length
  const h = new Array<number>(n - 1)
  const delta = new Array<number>(n - 1)
  for (let i = 0; i < n - 1; i++) {
    h[i] = xs[i + 1] - xs[i]
    delta[i] = (ys[i + 1] - ys[i]) / h[i]
  }
  const d = new Array<number>(n).fill(0)
  for (let i = 1; i < n - 1; i++) {
    if (delta[i - 1] * delta[i] > 0) {
      const w1 = 2 * h[i] + h[i - 1]
      const w2 = h[i] + 2 * h[i - 1]
      d[i] = (w1 + w2) / (w1 / delta[i - 1] + w2 / delta[i])
    }
  }
  d[0] = ((2 * h[0] + h[1]) * delta[0] - h[0] * delta[1]) / (h[0] + h[1])
  if (d[0] * delta[0] <= 0) d[0] = 0
  else if (Math.abs(d[0]) > 3 * Math.abs(delta[0])) d[0] = 3 * delta[0]

  d[n - 1] = ((2 * h[n - 2] + h[n - 3]) * delta[n - 2] - h[n - 2] * delta[n - 3]) / (h[n - 2] + h[n - 3])
  if (d[n - 1] * delta[n - 2] <= 0) d[n - 1] = 0
  else if (Math.abs(d[n - 1]) > 3 * Math.abs(delta[n - 2])) d[n - 1] = 3 * delta[n - 2]

  return (x: number) => {
    if (x <= xs[0]) return ys[0]
    if (x >= xs[n - 1]) return ys[n - 1]
    let lo = 0
    let hi = n - 2
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1
      if (xs[mid] <= x) lo = mid
      else hi = mid - 1
    }
    const t = (x - xs[lo]) / h[lo]
    const t2 = t * t
    const t3 = t2 * t
    const h00 = 2 * t3 - 3 * t2 + 1
    const h10 = t3 - 2 * t2 + t
    const h01 = -2 * t3 + 3 * t2
    const h11 = t3 - t2
    return h00 * ys[lo] + h10 * h[lo] * d[lo] + h01 * ys[lo + 1] + h11 * h[lo] * d[lo + 1]
  }
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
