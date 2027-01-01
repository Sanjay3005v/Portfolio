import {
  TAU,
  clamp,
  ellipsoid,
  lerp,
  linspace,
  mulberry32,
  rotatePoint,
  rotateStackInPlace,
  roundedBox,
  smooth,
  stackSheets,
  translateStackInPlace,
  tubes,
  unit3,
} from "../engine/geometry"
import { ditherField, hexPalette } from "../engine/pixels"
import type { Episode, PixelLayerSpec, RGB, SheetStack } from "../engine/types"

const ARM: [number, number, number[]] = [0.57, 0.47, [0.2, 0.172, 0.15, 0.14, 0.125, 0.108]]
const LEG: [number, number, number[]] = [0.62, 0.6, [0.215, 0.205, 0.18, 0.172, 0.165, 0.14]]
const SHOULDER: RGB = [0.36, 0.56, -0.02]
const HIP: RGB = [0.185, -0.27, 0.0]
const NECK: RGB = [0.0, 0.76, 0.02]
const SUN: RGB = unit3(-0.58, 0.6, 0.56)

const LIMB_NU = 52
const LIMB_SIDES = 24
const BITS = "█0█1{█}<█>#7█+=█*5█[]█"

function aimDir(side: number, spreadDeg: number, forwardDeg: number): RGB {
  const a = (spreadDeg * Math.PI) / 180
  const b = (forwardDeg * Math.PI) / 180
  return [side * Math.sin(a) * Math.cos(b), -Math.cos(a) * Math.cos(b), Math.sin(b)]
}

function wave(t: number, pace: number, phase: number): number {
  return 0.78 * Math.sin(pace * t + phase) + 0.22 * Math.sin(1.73 * pace * t + 2.1 * phase + 0.7)
}

function buildLimb(
  root: RGB,
  first: RGB,
  second: RGB,
  shape: [number, number, number[]],
): { skin: SheetStack; path: Float32Array; avgSize: Float32Array; helper: RGB } {
  const [longL, shortL, radTable] = shape
  const sVals = linspace(0, longL + shortL, LIMB_NU)
  const soft = 0.15
  const path = new Float32Array(LIMB_NU * 3)
  const avgSize = new Float32Array(LIMB_NU)
  const relief = new Float32Array(LIMB_NU * LIMB_SIDES)

  const helper = unit3(
    first[1] * second[2] - first[2] * second[1] + 1e-4,
    first[2] * second[0] - first[0] * second[2] + 1e-4,
    first[0] * second[1] - first[1] * second[0] + 1e-4,
  )

  for (let i = 0; i < LIMB_NU; i++) {
    const s = sVals[i]
    const x = clamp((s - longL) / soft, -1, 1)
    const k = (x + 1) * 0.5
    const before = Math.min(s, longL - soft)
    const after = Math.max(s - longL - soft, 0)
    const c1 = soft * (2 * k - k * k)
    const c2 = soft * (k * k)

    path[i * 3] = root[0] + before * first[0] + c1 * first[0] + c2 * second[0] + after * second[0]
    path[i * 3 + 1] = root[1] + before * first[1] + c1 * first[1] + c2 * second[1] + after * second[1]
    path[i * 3 + 2] = root[2] + before * first[2] + c1 * first[2] + c2 * second[2] + after * second[2]

    const u = s / sVals[LIMB_NU - 1]
    const fIdx = u * (radTable.length - 1)
    const r0 = Math.min(Math.floor(fIdx), radTable.length - 2)
    const rf = fIdx - r0
    const baseR = lerp(radTable[r0], radTable[r0 + 1], rf)

    const joint = Math.exp(-Math.pow((s - longL) / 0.13, 2))
    const top = Math.exp(-Math.pow(s / 0.12, 2))
    const ridge = Math.cos((TAU * s) / 0.052) * (0.055 * joint + 0.035 * top)
    const cap = clamp(1 - s / (0.9 * radTable[0]), 0, 1)
    const capScale = Math.sqrt(1 - cap * cap + 1e-4)

    let sumR = 0
    for (let j = 0; j < LIMB_SIDES; j++) {
      const a = (TAU * j) / (LIMB_SIDES - 1)
      const fold = 0.012 * Math.sin(3 * a + 23 * u) + 0.011 * Math.sin(2 * a - 41 * u + 1)
      const r = baseR * (1 + ridge + fold) * capScale
      relief[i * LIMB_SIDES + j] = r
      sumR += r
    }
    avgSize[i] = sumR / LIMB_SIDES
  }

  const raw = tubes(path, 1, LIMB_NU, relief, LIMB_SIDES, new Float32Array(helper), true)
  return { skin: raw, path, avgSize, helper }
}

function makeTorso(): SheetStack {
  const chest = roundedBox([0, 0.37, 0], [0.42, 0.42, 0.29], 3.2, 52, 28)
  for (let i = 0; i < chest.data.length; i += 3) {
    chest.data[i] *= lerp(0.84, 1.04, smooth(-0.05, 0.6, chest.data[i + 1]))
  }
  const hips = roundedBox([0, -0.16, 0], [0.375, 0.27, 0.265], 2.7, 52, 28)
  for (let i = 0; i < hips.data.length; i += 3) {
    const fold = Math.cos(hips.data[i + 1] * 105) * 0.01
    hips.data[i] *= 1 + fold
    hips.data[i + 2] *= 1 + fold
  }
  return stackSheets([chest, hips])
}

const STATIC_TORSO = makeTorso()

function turnHeadPoint(x: number, y: number, z: number, head: [number, number]): RGB {
  let p = rotatePoint(x - NECK[0], y - NECK[1], z - NECK[2], "x", head[1])
  p = rotatePoint(p[0], p[1], p[2], "y", head[0])
  return [p[0] + NECK[0], p[1] + NECK[1], p[2] + NECK[2]]
}

function turnHeadStack(stack: SheetStack, head: [number, number]): SheetStack {
  const d = stack.data
  for (let i = 0; i < d.length; i += 3) {
    const p = turnHeadPoint(d[i], d[i + 1], d[i + 2], head)
    d[i] = p[0]
    d[i + 1] = p[1]
    d[i + 2] = p[2]
  }
  return stack
}

function makeHelmet(head: [number, number]): { shell: SheetStack; visor: SheetStack; edge: Float32Array } {
  const centre: RGB = [NECK[0], NECK[1] + 0.33, NECK[2] + 0.02]
  const shell = turnHeadStack(ellipsoid(centre, [0.365, 0.385, 0.375], 54, 30), head)

  const face = (x: number, y: number, bulge: number): RGB => {
    const fx = x * Math.sqrt(1 - 0.36 * y * y)
    const fy = y * Math.sqrt(1 - 0.36 * x * x)
    const a = 1.16 * fx
    const b = 0.76 * fy - 0.04
    const rx = Math.sin(a) * Math.cos(b)
    const ry = Math.sin(b)
    const rz = Math.cos(a) * Math.cos(b)
    return [
      centre[0] + rx * 0.375 * bulge,
      centre[1] + ry * 0.39 * bulge,
      centre[2] + rz * 0.385 * bulge,
    ]
  }

  const vNu = 50
  const vNv = 34
  const visorData = new Float32Array(vNu * vNv * 3)
  const xVals = linspace(-1, 1, vNu)
  const yVals = linspace(-1, 1, vNv)
  for (let i = 0; i < vNu; i++) {
    const x = xVals[i]
    const x4 = 1 - Math.pow(x, 4)
    for (let j = 0; j < vNv; j++) {
      const y = yVals[j]
      const bulge = 1.012 + 0.075 * x4 * (1 - Math.pow(y, 4))
      const p = turnHeadPoint(...face(x, y, bulge), head)
      const ptr = (i * vNv + j) * 3
      visorData[ptr] = p[0]
      visorData[ptr + 1] = p[1]
      visorData[ptr + 2] = p[2]
    }
  }

  const edgeCount = 48
  const edge = new Float32Array(edgeCount * 3)
  for (let i = 0; i < edgeCount; i++) {
    const k = (TAU * i) / (edgeCount - 1)
    const c = Math.cos(k)
    const s = Math.sin(k)
    const sq = Math.max(Math.abs(c), Math.abs(s)) * 0.995
    const p = turnHeadPoint(...face((c / sq) * 0.99, (s / sq) * 0.99, 1.02), head)
    edge[i * 3] = p[0]
    edge[i * 3 + 1] = p[1]
    edge[i * 3 + 2] = p[2]
  }

  return { shell, visor: { n: 1, nu: vNu, nv: vNv, data: visorData }, edge }
}

const STATIC_PACK = stackSheets([
  roundedBox([0, 0.36, -0.49], [0.41, 0.56, 0.2], 7, 44, 26),
  roundedBox([0, 1.02, -0.47], [0.27, 0.13, 0.15], 6, 44, 26),
  roundedBox([-0.5, 0.24, -0.5], [0.105, 0.44, 0.105], 3, 44, 26),
  roundedBox([0.5, 0.24, -0.5], [0.105, 0.44, 0.105], 3, 44, 26),
])

const STATIC_GEAR_BASE = stackSheets([
  roundedBox([0, 0.36, 0.335], [0.235, 0.15, 0.085], 5, 24, 14),
  roundedBox([0, 0.36, 0.43], [0.2, 0.118, 0.02], 5, 24, 14),
  roundedBox([-0.265, 0.03, 0.2], [0.075, 0.09, 0.055], 5, 24, 14),
  roundedBox([0.265, 0.03, 0.2], [0.075, 0.09, 0.055], 5, 24, 14),
  roundedBox([-0.27, 0.63, 0.235], [0.045, 0.045, 0.045], 5, 24, 14),
  roundedBox([0.27, 0.63, 0.235], [0.045, 0.045, 0.045], 5, 24, 14),
  roundedBox([0, -0.26, -0.49], [0.3, 0.075, 0.13], 5, 24, 14),
  roundedBox([0.17, 1.2, -0.47], [0.02, 0.15, 0.02], 5, 24, 14),
])

function makeScreen(): SheetStack {
  const nu = 18
  const nv = 8
  const data = new Float32Array(nu * nv * 3)
  const xVals = linspace(-0.165, 0.02, nu)
  const yVals = linspace(0.322, 0.462, nv)
  for (let i = 0; i < nu; i++) {
    for (let j = 0; j < nv; j++) {
      const ptr = (i * nv + j) * 3
      data[ptr] = xVals[i]
      data[ptr + 1] = yVals[j]
      data[ptr + 2] = 0.47
    }
  }
  return { n: 1, nu, nv, data }
}
const STATIC_SCREEN = makeScreen()

function makeCables(t: number): { cables: SheetStack; tether: SheetStack } {
  const ends: Array<[RGB, RGB, RGB, RGB]> = [
    [[-0.17, 0.27, 0.4], [-0.62, 0.08, 0.2], [-0.6, 0.02, -0.3], [-0.34, -0.02, -0.5]],
    [[0.17, 0.27, 0.4], [0.62, 0.08, 0.2], [0.6, 0.02, -0.3], [0.34, -0.02, -0.5]],
    [[-0.1, 0.25, 0.41], [-0.5, -0.22, 0.42], [-0.66, -0.16, -0.2], [-0.4, 0.1, -0.52]],
    [[0.1, 0.25, 0.41], [0.5, -0.22, 0.42], [0.66, -0.16, -0.2], [0.4, 0.1, -0.52]],
    [[0.16, 0.47, 0.4], [0.34, 0.66, 0.5], [0.38, 0.8, 0.32], [0.25, 0.765, 0.12]],
    [[-0.22, 1.06, -0.36], [-0.52, 1.3, -0.42], [-0.56, 0.8, -0.62], [-0.5, 0.6, -0.5]],
  ]
  const nu = 40
  const paths = new Float32Array(ends.length * nu * 3)
  const rads = new Float32Array(ends.length * nu)
  const helpers = new Float32Array(ends.length * 3)

  for (let i = 0; i < ends.length; i++) {
    const [a, b0, c0, d] = ends[i]
    const sw: RGB = [
      Math.sin(0.83 * t + 1.7 * i) * 0.058,
      Math.sin(0.67 * t + i) * 0.058,
      Math.cos(0.74 * t + 2.3 * i) * 0.058,
    ]
    const b: RGB = [b0[0] + sw[0], b0[1] + sw[1], b0[2] + sw[2]]
    const c: RGB = [c0[0] + sw[2], c0[1] + sw[1], c0[2] + sw[0]]
    for (let uIdx = 0; uIdx < nu; uIdx++) {
      const u = uIdx / (nu - 1)
      const mu = 1 - u
      const w0 = mu * mu * mu
      const w1 = 3 * u * mu * mu
      const w2 = 3 * u * u * mu
      const w3 = u * u * u
      const ptr = (i * nu + uIdx) * 3
      paths[ptr] = w0 * a[0] + w1 * b[0] + w2 * c[0] + w3 * d[0]
      paths[ptr + 1] = w0 * a[1] + w1 * b[1] + w2 * c[1] + w3 * d[1]
      paths[ptr + 2] = w0 * a[2] + w1 * b[2] + w2 * c[2] + w3 * d[2]
      rads[i * nu + uIdx] = 0.021 + 0.0035 * Math.cos(uIdx * 1.9)
    }
    helpers[i * 3] = 0
    helpers[i * 3 + 1] = 1
    helpers[i * 3 + 2] = 0.1
  }
  const cables = tubes(paths, ends.length, nu, rads, 8, helpers)

  const tNu = 160
  const tPath = new Float32Array(tNu * 3)
  const tRads = new Float32Array(tNu)
  let tx = 0.31
  let ty = 0.0
  let tz = 0.02
  for (let i = 0; i < tNu; i++) {
    const s = i / (tNu - 1)
    const turn = -0.15 - 2.7 * s + 0.55 * s * Math.sin(6.0 * s + 0.3 * t)
    const lift = -0.45 + 0.5 * s * Math.sin(4.4 * s - 0.25 * t + 0.8)
    const step = 2.0 / tNu
    tx += Math.cos(turn) * Math.cos(lift) * step
    ty += Math.sin(turn) * Math.cos(lift) * step
    tz += Math.sin(lift) * step
    tPath[i * 3] = tx
    tPath[i * 3 + 1] = ty
    tPath[i * 3 + 2] = tz
    tRads[i] = 0.0165 + 0.002 * Math.cos(i * 1.3)
  }
  const tether = tubes(tPath, 1, tNu, tRads, 6, new Float32Array([0, 0, 1]))
  return { cables, tether }
}

function buildSpaceBackdrop(): {
  nebula: PixelLayerSpec
  planet: PixelLayerSpec
  ringed: PixelLayerSpec
  moon: PixelLayerSpec
  galaxy: PixelLayerSpec
} {
  const W = 128
  const H = 192
  const neb = new Float32Array(W * H)
  const nebBlue = new Float32Array(W * H)

  for (let y = 0; y < H; y++) {
    const ny = y / (H - 1)
    for (let x = 0; x < W; x++) {
      const nx = x / (W - 1)
      const band = Math.exp(-Math.pow((ny - 0.86 + 0.8 * nx) / 0.3, 2))
      const n1 =
        0.5 +
        0.28 * Math.sin(nx * 7.3 + ny * 5.1) +
        0.16 * Math.cos(nx * 14.0 - ny * 11.2) +
        0.08 * Math.sin(nx * 23 + ny * 19)
      const n2 =
        0.5 +
        0.26 * Math.cos(nx * 6.1 - ny * 8.4) +
        0.16 * Math.sin(nx * 13.5 + ny * 9.7)
      neb[y * W + x] = band * Math.pow(clamp(n1, 0, 1), 1.5) * 1.05
      nebBlue[y * W + x] = (0.18 + 0.75 * band) * Math.pow(clamp(n2, 0, 1), 1.8) * 0.85
    }
  }

  const violetPal = hexPalette(["#010207", "#05061a", "#0c0a2a", "#170f3e", "#251654", "#38206e"])
  const bluePal = hexPalette(["#010207", "#040919", "#081230", "#0d1f48", "#143062", "#1f4880"])
  const vBytes = ditherField(neb, W, H, violetPal)
  const bBytes = ditherField(nebBlue, W, H, bluePal)
  const nebBytes = new Uint8Array(W * H * 4)
  for (let i = 0; i < W * H; i++) {
    const src = neb[i] > nebBlue[i] ? vBytes : bBytes
    nebBytes[i * 4] = src[i * 4]
    nebBytes[i * 4 + 1] = src[i * 4 + 1]
    nebBytes[i * 4 + 2] = src[i * 4 + 2]
    nebBytes[i * 4 + 3] = 255
  }

  // Planet
  const R = 42
  const air = 5
  const pSize = (R + air) * 2 + 1
  const pVal = new Float32Array(pSize * pSize)
  const pAlpha = new Float32Array(pSize * pSize)
  const planetPal = hexPalette([
    "#04050d",
    "#090d20",
    "#10183a",
    "#1c1e56",
    "#322876",
    "#523a9a",
    "#7a5cc0",
    "#a48ae0",
    "#cfc4f6",
  ])
  for (let py = 0; py < pSize; py++) {
    const y = (py - (R + air)) / R
    for (let px = 0; px < pSize; px++) {
      const x = (px - (R + air)) / R
      const far = Math.hypot(x, y)
      const idx = py * pSize + px
      if (far < 1) {
        const z = Math.sqrt(Math.max(0, 1 - far * far))
        const lat = Math.acos(clamp(-y * 0.94 + x * 0.34, -1, 1))
        const lon = Math.atan2(x * 0.94 + y * 0.34, z)
        const relief = 0.5 + 0.3 * Math.sin(lat * 9 + Math.sin(lon * 4)) + 0.2 * Math.cos(lon * 7)
        const sun = clamp(x * SUN[0] - y * SUN[1] + z * SUN[2], 0, 1)
        let light = Math.pow(sun, 1.1) * (0.14 + 0.62 * relief) + 0.05
        light += 0.2 * Math.pow(1 - z, 3) * smooth(0.05, 0.6, sun)
        pVal[idx] = light
        pAlpha[idx] = 1
      } else {
        const toward = (x * SUN[0] - y * SUN[1]) / Math.max(far, 1e-6)
        const mist =
          Math.pow(clamp(1 - ((far - 1) * R) / air, 0, 1), 1.5) *
          (0.1 + 0.72 * smooth(-0.5, 0.9, toward))
        pVal[idx] = mist
        pAlpha[idx] = mist > 0.14 ? mist : 0
      }
    }
  }
  const planetBytes = ditherField(pVal, pSize, pSize, planetPal, 0.8, pAlpha)

  // Ringed moon
  const rSize = 31
  const rVal = new Float32Array(rSize * rSize)
  const rAlpha = new Float32Array(rSize * rSize)
  for (let py = 0; py < rSize; py++) {
    const y = (py - 15) / 8
    for (let px = 0; px < rSize; px++) {
      const x = (px - 15) / 8
      const far = Math.hypot(x, y)
      const a = x * 0.94 - y * 0.34
      const b = y * 0.94 + x * 0.34
      const ringDist = Math.hypot(a, b * 4.2)
      const onRing = ringDist > 1.32 && ringDist < 1.74 && (far > 1 || b > 0)
      const idx = py * rSize + px
      if (onRing) {
        rVal[idx] = 0.78
        rAlpha[idx] = 1
      } else if (far < 1) {
        const z = Math.sqrt(Math.max(0, 1 - far * far))
        const sun = clamp(x * SUN[0] - y * SUN[1] + z * SUN[2], 0, 1)
        rVal[idx] = sun * 0.72
        rAlpha[idx] = 1
      }
    }
  }
  const ringedBytes = ditherField(rVal, rSize, rSize, planetPal, 0.7, rAlpha)

  // Moon
  const mSize = 23
  const mVal = new Float32Array(mSize * mSize)
  const mAlpha = new Float32Array(mSize * mSize)
  const rockPal = hexPalette(["#07070f", "#151428", "#2a2745", "#4a4668", "#7d7a9c", "#bdbcd6"])
  for (let py = 0; py < mSize; py++) {
    const y = (py - 11) / 8
    for (let px = 0; px < mSize; px++) {
      const x = (px - 11) / 8
      const far = Math.hypot(x, y)
      const idx = py * mSize + px
      if (far < 1) {
        const z = Math.sqrt(Math.max(0, 1 - far * far))
        const sun = clamp(x * SUN[0] - y * SUN[1] + z * SUN[2], 0, 1)
        mVal[idx] = sun * (0.65 + 0.35 * Math.sin(x * 7 + y * 5))
        mAlpha[idx] = 1
      }
    }
  }
  const moonBytes = ditherField(mVal, mSize, mSize, rockPal, 0.7, mAlpha)

  // Spiral galaxy
  const gW = 27
  const gH = 19
  const gVal = new Float32Array(gW * gH)
  const gAlpha = new Float32Array(gW * gH)
  for (let py = 0; py < gH; py++) {
    const y = (py - 9) / 9
    for (let px = 0; px < gW; px++) {
      const x = (px - 13) / 9
      const a = x * 0.86 - y * 0.5
      const b = (y * 0.86 + x * 0.5) * 2.4
      const r = Math.hypot(a, b)
      const k = Math.atan2(b, a)
      const arm = 0.6 + 0.4 * Math.cos(2 * k - 5.5 * r)
      const light = Math.exp(-2.6 * r) * arm * 1.25
      const idx = py * gW + px
      gVal[idx] = light
      gAlpha[idx] = light > 0.13 ? 1 : 0
    }
  }
  const galaxyBytes = ditherField(gVal, gW, gH, violetPal, 0.8, gAlpha)

  return {
    nebula: { width: W, height: H, x: 0, y: 0, data: nebBytes },
    planet: { width: pSize, height: pSize, x: 0.46, y: 0.46, data: planetBytes },
    ringed: { width: rSize, height: rSize, x: 0.08, y: 0.22, data: ringedBytes },
    moon: { width: mSize, height: mSize, x: 0.78, y: 0.2, data: moonBytes },
    galaxy: { width: gW, height: gH, x: 0.72, y: 0.34, data: galaxyBytes },
  }
}

export function createAstronautEpisode(): Episode {
  const spaceBg = buildSpaceBackdrop()

  // Floating code fragments
  const rngFrag = mulberry32(8)
  const fragCount = 48
  const fragHome = new Float32Array(fragCount * 3)
  const fragSpeed = new Float32Array(fragCount * 3)
  const fragSpin = new Float32Array(fragCount)
  const fragSize = new Float32Array(fragCount)
  for (let i = 0; i < fragCount; i++) {
    const a = rngFrag() * TAU
    const far = 1.0 + rngFrag() * 1.0
    fragHome[i * 3] = far * Math.cos(a)
    fragHome[i * 3 + 1] = 0.1 + 1.45 * far * Math.sin(a)
    fragHome[i * 3 + 2] = -2 + rngFrag() * 5.2
    fragSpeed[i * 3] = (rngFrag() - 0.5) * 0.04
    fragSpeed[i * 3 + 1] = (rngFrag() - 0.5) * 0.04
    fragSpeed[i * 3 + 2] = (rngFrag() - 0.5) * 0.04
    fragSpin[i] = (rngFrag() - 0.5) * 0.7
    const choices = [0.009, 0.012, 0.015, 0.019]
    const sz = choices[Math.floor(rngFrag() * choices.length)]
    const ch = BITS[i % BITS.length]
    fragSize[i] = ch === "█" ? sz : sz * 2.1
  }

  let visorSheen = new Float32Array(50 * 34)
  let visorHue = new Float32Array(50 * 34)

  const buildPose = (t: number): Record<string, SheetStack> => {
    const drift: RGB = [
      0.075 * wave(t, 0.41, 0.4) + 0.02,
      0.17 * wave(t, 0.62, -0.9),
      0.11 * wave(t, 0.37, 0.0),
    ]
    const yaw = -0.46 + 0.3 * wave(t, 0.36, -0.7)
    const pitch = -0.05 + 0.115 * wave(t, 0.47, 1.1)
    const roll = 0.15 + 0.125 * wave(t, 0.4, -0.4)

    const a = 11 * wave(t, 0.66, 0.0)
    const b = 13 * wave(t, 0.58, 1.9)
    const c = 10 * wave(t, 0.53, 3.6)
    const d = 12 * wave(t, 0.48, 5.0)

    const l0 = wave(t, 0.66, 0.6) * 0.034
    const l1 = wave(t, 0.58, 2.5) * 0.034

    const rootLArm: RGB = [-(SHOULDER[0] + l0 * 0.25), SHOULDER[1] + l0, SHOULDER[2] + l0 * 0.5]
    const rootRArm: RGB = [SHOULDER[0] + l1 * 0.25, SHOULDER[1] + l1, SHOULDER[2] + l1 * 0.5]

    const limbs = [
      buildLimb(rootLArm, aimDir(-1, 56 + a, 22 + 0.5 * a), aimDir(-1, 70 + 1.5 * a, 58 - a), ARM),
      buildLimb(rootRArm, aimDir(1, 38 + b, 12 + 0.4 * b), aimDir(1, 28 + 1.2 * b, 52 + 1.4 * b), ARM),
      buildLimb([-HIP[0], HIP[1], HIP[2]], aimDir(-1, 11 + 0.4 * c, 34 + c), aimDir(-1, 8, -34 + 1.5 * c), LEG),
      buildLimb(HIP, aimDir(1, 15 + 0.4 * d, 14 + d), aimDir(1, 13, -44 + 1.2 * d), LEG),
    ]

    const head: [number, number] = [0.17 * wave(t, 0.51, 2.0), 0.085 * wave(t, 0.6, 0.3)]
    const { shell, visor, edge } = makeHelmet(head)

    // Helmet lamps
    const gearStacks: SheetStack[] = [
      { n: STATIC_GEAR_BASE.n, nu: STATIC_GEAR_BASE.nu, nv: STATIC_GEAR_BASE.nv, data: new Float32Array(STATIC_GEAR_BASE.data) },
    ]
    for (const side of [-1, 1]) {
      const lamp = turnHeadStack(roundedBox([side * 0.375, 1.2, 0.09], [0.055, 0.06, 0.095], 4, 22, 12), head)
      gearStacks.push(lamp)
    }

    // Signal lights
    const lightSpots: RGB[] = []
    for (let i = 0; i < 6; i++) lightSpots.push([lerp(-0.15, 0.15, i / 5), 0.283, 0.466])
    for (const lx of [0.06, 0.105, 0.15]) lightSpots.push([lx, 0.445, 0.466])
    lightSpots.push(turnHeadPoint(-0.375, 1.2, 0.19, head))
    lightSpots.push(turnHeadPoint(0.375, 1.2, 0.19, head))

    const lightsData = new Float32Array(lightSpots.length * 4 * 3)
    for (let i = 0; i < lightSpots.length; i++) {
      const sz = i < 9 ? 0.01 : 0.02
      const [sx, sy, szz] = lightSpots[i]
      const b = i * 12
      lightsData[b] = sx - sz
      lightsData[b + 1] = sy - sz
      lightsData[b + 2] = szz
      lightsData[b + 3] = sx - sz
      lightsData[b + 4] = sy + sz
      lightsData[b + 5] = szz
      lightsData[b + 6] = sx + sz
      lightsData[b + 7] = sy - sz
      lightsData[b + 8] = szz
      lightsData[b + 9] = sx + sz
      lightsData[b + 10] = sy + sz
      lightsData[b + 11] = szz
    }

    // Couplings & stripes
    const ringCount = 48
    const ringPaths: Float32Array[] = []
    const ringRads: number[] = []
    const ringHelpers: RGB[] = []
    const bandPaths: Float32Array[] = []
    const bandRads: number[] = []
    const bandHelpers: RGB[] = []

    const addLoop = (
      targetPaths: Float32Array[],
      targetRads: number[],
      targetHelpers: RGB[],
      c: RGB,
      side: RGB,
      other: RGB,
      thick: number,
    ) => {
      const p = new Float32Array(ringCount * 3)
      for (let i = 0; i < ringCount; i++) {
        const ang = (TAU * i) / (ringCount - 1)
        const ca = Math.cos(ang)
        const sa = Math.sin(ang)
        p[i * 3] = c[0] + ca * side[0] + sa * other[0]
        p[i * 3 + 1] = c[1] + ca * side[1] + sa * other[1]
        p[i * 3 + 2] = c[2] + ca * side[2] + sa * other[2]
      }
      targetPaths.push(p)
      targetRads.push(thick)
      targetHelpers.push(
        unit3(
          side[1] * other[2] - side[2] * other[1],
          side[2] * other[0] - side[0] * other[2],
          side[0] * other[1] - side[1] * other[0],
        ),
      )
    }

    addLoop(ringPaths, ringRads, ringHelpers, [NECK[0], NECK[1] + 0.005, NECK[2]], [0.295, 0, 0], [0, 0, 0.285], 0.036)
    addLoop(ringPaths, ringRads, ringHelpers, [0, 0.02, 0], [0.355, 0, 0], [0, 0, 0.262], 0.026)
    ringPaths.push(edge)
    ringRads.push(0.024)
    ringHelpers.push(unit3(0, 0.25, 1))

    for (let i = 0; i < limbs.length; i++) {
      const { path, avgSize, helper } = limbs[i]
      const idxTip = LIMB_NU - 3
      const idxShoulder = Math.round((i > 1 ? 13 / 84 : 17 / 84) * (LIMB_NU - 1))
      for (const [kIdx, grow, th] of [
        [idxTip, 1.06, 0.022],
        [idxShoulder, 0.98, 0.016],
      ] as Array<[number, number, number]>) {
        const kp0 = Math.max(0, kIdx - 1) * 3
        const kp1 = Math.min(LIMB_NU - 1, kIdx + 1) * 3
        const go = unit3(path[kp1] - path[kp0], path[kp1 + 1] - path[kp0 + 1], path[kp1 + 2] - path[kp0 + 2])
        const sVec: RGB = [helper[0] * avgSize[kIdx] * grow, helper[1] * avgSize[kIdx] * grow, helper[2] * avgSize[kIdx] * grow]
        const oVec: RGB = [
          go[1] * sVec[2] - go[2] * sVec[1],
          go[2] * sVec[0] - go[0] * sVec[2],
          go[0] * sVec[1] - go[1] * sVec[0],
        ]
        addLoop(ringPaths, ringRads, ringHelpers, [path[kIdx * 3], path[kIdx * 3 + 1], path[kIdx * 3 + 2]], sVec, oVec, th)
      }
      const bandNodes = i > 1 ? [Math.round((24 / 84) * (LIMB_NU - 1)), Math.round((28 / 84) * (LIMB_NU - 1))] : [Math.round((30 / 84) * (LIMB_NU - 1)), Math.round((34 / 84) * (LIMB_NU - 1))]
      for (const kIdx of bandNodes) {
        const kp0 = Math.max(0, kIdx - 1) * 3
        const kp1 = Math.min(LIMB_NU - 1, kIdx + 1) * 3
        const go = unit3(path[kp1] - path[kp0], path[kp1 + 1] - path[kp0 + 1], path[kp1 + 2] - path[kp0 + 2])
        const sVec: RGB = [helper[0] * avgSize[kIdx] * 0.97, helper[1] * avgSize[kIdx] * 0.97, helper[2] * avgSize[kIdx] * 0.97]
        const oVec: RGB = [
          go[1] * sVec[2] - go[2] * sVec[1],
          go[2] * sVec[0] - go[0] * sVec[2],
          go[0] * sVec[1] - go[1] * sVec[0],
        ]
        addLoop(bandPaths, bandRads, bandHelpers, [path[kIdx * 3], path[kIdx * 3 + 1], path[kIdx * 3 + 2]], sVec, oVec, 0.017)
      }
    }

    const sweepLoops = (pathsArr: Float32Array[], radArr: number[], helpArr: RGB[]): SheetStack => {
      const nL = pathsArr.length
      const flatP = new Float32Array(nL * ringCount * 3)
      const flatR = new Float32Array(nL * ringCount)
      const flatH = new Float32Array(nL * 3)
      for (let i = 0; i < nL; i++) {
        flatP.set(pathsArr[i], i * ringCount * 3)
        flatR.fill(radArr[i], i * ringCount, (i + 1) * ringCount)
        flatH[i * 3] = helpArr[i][0]
        flatH[i * 3 + 1] = helpArr[i][1]
        flatH[i * 3 + 2] = helpArr[i][2]
      }
      return tubes(flatP, nL, ringCount, flatR, 8, flatH)
    }

    // Gloves & boots
    const gloveStacks: SheetStack[] = []
    const fingerStacks: SheetStack[] = []
    for (let sideIdx = 0; sideIdx < 2; sideIdx++) {
      const side = sideIdx === 0 ? -1 : 1
      const { path, helper } = limbs[sideIdx]
      const endPtr = (LIMB_NU - 1) * 3
      const prevPtr = (LIMB_NU - 4) * 3
      const go = unit3(path[endPtr] - path[prevPtr], path[endPtr + 1] - path[prevPtr + 1], path[endPtr + 2] - path[prevPtr + 2])
      const upG = unit3(
        go[1] * helper[2] - go[2] * helper[1],
        go[2] * helper[0] - go[0] * helper[2],
        go[0] * helper[1] - go[1] * helper[0] + 0.4,
      )
      const wide = unit3(
        go[1] * upG[2] - go[2] * upG[1],
        go[2] * upG[0] - go[0] * upG[2],
        go[0] * upG[1] - go[1] * upG[0],
      )
      const upOrtho: RGB = [
        wide[1] * go[2] - wide[2] * go[1],
        wide[2] * go[0] - wide[0] * go[2],
        wide[0] * go[1] - wide[1] * go[0],
      ]

      const palm = roundedBox([0, 0.105, 0], [0.098, 0.112, 0.058], 3, 24, 14)
      for (let i = 0; i < palm.data.length; i += 3) {
        const lx = palm.data[i]
        const ly = palm.data[i + 1]
        const lz = palm.data[i + 2]
        palm.data[i] = lx * wide[0] + ly * go[0] + lz * upOrtho[0] + path[endPtr]
        palm.data[i + 1] = lx * wide[1] + ly * go[1] + lz * upOrtho[1] + path[endPtr + 1]
        palm.data[i + 2] = lx * wide[2] + ly * go[2] + lz * upOrtho[2] + path[endPtr + 2]
      }
      gloveStacks.push(palm)

      const fNu = 14
      const fLengths = [0.175, 0.195, 0.185, 0.15, 0.15]
      for (let f = 0; f < 5; f++) {
        const isThumb = f === 4
        const curlAmt = 0.75 + 0.22 * f + 0.07 * Math.sin(0.7 * t + f + side)
        const fPath = new Float32Array(fNu * 3)
        const fRad = new Float32Array(fNu)
        let fx = isThumb ? 0.085 * side : -0.07 + 0.047 * f
        let fy = isThumb ? 0.075 : 0.195
        let fz = 0
        const lenStep = fLengths[f] / fNu
        const rotAng = -0.75 * side
        const cr = Math.cos(rotAng)
        const sr = Math.sin(rotAng)

        for (let ui = 0; ui < fNu; ui++) {
          const u = ui / (fNu - 1)
          const bend = (curlAmt * u * (u + 0.1) * 1.1) + 0.12
          let sx = 0
          let sy = Math.cos(bend)
          const sz = -Math.sin(bend)
          if (isThumb) {
            const nsx = sx * cr - sy * sr
            const nsy = sx * sr + sy * cr
            sx = nsx
            sy = nsy
          }
          fx += sx * lenStep
          fy += sy * lenStep
          fz += sz * lenStep
          fPath[ui * 3] = fx * wide[0] + fy * go[0] + fz * upOrtho[0] + path[endPtr]
          fPath[ui * 3 + 1] = fx * wide[1] + fy * go[1] + fz * upOrtho[1] + path[endPtr + 1]
          fPath[ui * 3 + 2] = fx * wide[2] + fy * go[2] + fz * upOrtho[2] + path[endPtr + 2]
          fRad[ui] = 0.03 * (1 - 0.25 * u) * Math.sqrt(Math.max(0, 1 - Math.pow(u, 12))) + 0.002
        }
        fingerStacks.push(tubes(fPath, 1, fNu, fRad, 8, new Float32Array(upOrtho)))
      }
    }

    const bootStacks: SheetStack[] = []
    for (let legIdx = 2; legIdx < 4; legIdx++) {
      const { path } = limbs[legIdx]
      const endPtr = (LIMB_NU - 1) * 3
      const prevPtr = (LIMB_NU - 4) * 3
      const go = unit3(path[endPtr] - path[prevPtr], path[endPtr + 1] - path[prevPtr + 1], path[endPtr + 2] - path[prevPtr + 2])
      const fDot = go[2]
      const front = unit3(-fDot * go[0], -0.35 - fDot * go[1], 1.0 - fDot * go[2])
      const sideB = unit3(
        -go[1] * front[2] + go[2] * front[1],
        -go[2] * front[0] + go[0] * front[2],
        -go[0] * front[1] + go[1] * front[0],
      )
      const negGo: RGB = [-go[0], -go[1], -go[2]]
      const specs: Array<[RGB, RGB, number]> = [
        [[0, -0.03, 0], [0.142, 0.105, 0.15], 2.6],
        [[0, -0.1, 0.095], [0.128, 0.09, 0.235], 2.8],
        [[0, -0.192, 0.095], [0.138, 0.036, 0.252], 4.5],
      ]
      for (const [cB, hB, pwr] of specs) {
        const bx = roundedBox(cB, hB, pwr, 32, 16)
        for (let i = 0; i < bx.data.length; i += 3) {
          const lx = bx.data[i]
          const ly = bx.data[i + 1]
          const lz = bx.data[i + 2]
          bx.data[i] = lx * sideB[0] + ly * negGo[0] + lz * front[0] + path[endPtr]
          bx.data[i + 1] = lx * sideB[1] + ly * negGo[1] + lz * front[1] + path[endPtr + 1]
          bx.data[i + 2] = lx * sideB[2] + ly * negGo[2] + lz * front[2] + path[endPtr + 2]
        }
        bootStacks.push(bx)
      }
    }

    const { cables, tether } = makeCables(t)

    const suit: Record<string, SheetStack> = {
      cloth: stackSheets(limbs.map((l) => l.skin)),
      body: { n: STATIC_TORSO.n, nu: STATIC_TORSO.nu, nv: STATIC_TORSO.nv, data: new Float32Array(STATIC_TORSO.data) },
      helmet: shell,
      visor,
      pack: { n: STATIC_PACK.n, nu: STATIC_PACK.nu, nv: STATIC_PACK.nv, data: new Float32Array(STATIC_PACK.data) },
      gear: stackSheets(gearStacks),
      rings: sweepLoops(ringPaths, ringRads, ringHelpers),
      stripes: sweepLoops(bandPaths, bandRads, bandHelpers),
      gloves: stackSheets(gloveStacks),
      fingers: stackSheets(fingerStacks),
      boots: stackSheets(bootStacks),
      cables,
      tether,
      screen: { n: STATIC_SCREEN.n, nu: STATIC_SCREEN.nu, nv: STATIC_SCREEN.nv, data: new Float32Array(STATIC_SCREEN.data) },
      lights: { n: lightSpots.length, nu: 2, nv: 2, data: lightsData },
    }

    for (const stack of Object.values(suit)) {
      rotateStackInPlace(stack, "x", pitch)
      rotateStackInPlace(stack, "y", yaw)
      rotateStackInPlace(stack, "z", roll)
      translateStackInPlace(stack, drift[0], drift[1], drift[2])
    }

    // Floating fragments
    const fragData = new Float32Array(fragCount * 4 * 3)
    for (let i = 0; i < fragCount; i++) {
      const cx = fragHome[i * 3] + fragSpeed[i * 3] * (t - 10)
      const cy = fragHome[i * 3 + 1] + fragSpeed[i * 3 + 1] * (t - 10)
      const cz = fragHome[i * 3 + 2] + fragSpeed[i * 3 + 2] * (t - 10)
      const turn = fragSpin[i] * t + 240 * fragSpeed[i * 3]
      const sz = fragSize[i]
      const sx = Math.cos(turn) * sz
      const sy = Math.sin(turn) * sz
      const ux = -Math.sin(turn) * sz
      const uy = Math.cos(turn) * sz
      const b = i * 12
      fragData[b] = cx - sx * 0.1 - ux
      fragData[b + 1] = cy - sy * 0.1 - uy
      fragData[b + 2] = cz
      fragData[b + 3] = cx - sx * 0.1 + ux
      fragData[b + 4] = cy - sy * 0.1 + uy
      fragData[b + 5] = cz
      fragData[b + 6] = cx + sx * 0.1 - ux
      fragData[b + 7] = cy + sy * 0.1 - uy
      fragData[b + 8] = cz
      fragData[b + 9] = cx + sx * 0.1 + ux
      fragData[b + 10] = cy + sy * 0.1 + uy
      fragData[b + 11] = cz
    }
    suit.fragments = { n: fragCount, nu: 2, nv: 2, data: fragData }

    return suit
  }

  const updateVisorSheen = (t: number, glass: SheetStack, eye: RGB) => {
    const nu = glass.nu
    const nv = glass.nv
    if (visorSheen.length !== nu * nv) {
      visorSheen = new Float32Array(nu * nv)
      visorHue = new Float32Array(nu * nv)
    }
    const world = unit3(0.75 - 0.035 * t, -0.8, 0.1)
    const sideDir = unit3(-0.6, 0.7, 0.3)

    for (let i = 0; i < nu; i++) {
      const i0 = Math.max(0, i - 1)
      const i1 = Math.min(nu - 1, i + 1)
      for (let j = 0; j < nv; j++) {
        const j0 = Math.max(0, j - 1)
        const j1 = Math.min(nv - 1, j + 1)
        const p = (i * nv + j) * 3
        const uA = (i0 * nv + j) * 3
        const uB = (i1 * nv + j) * 3
        const vA = (i * nv + j0) * 3
        const vB = (i * nv + j1) * 3

        const dux = glass.data[uB] - glass.data[uA]
        const duy = glass.data[uB + 1] - glass.data[uA + 1]
        const duz = glass.data[uB + 2] - glass.data[uA + 2]
        const dvx = glass.data[vB] - glass.data[vA]
        const dvy = glass.data[vB + 1] - glass.data[vA + 1]
        const dvz = glass.data[vB + 2] - glass.data[vA + 2]

        const N = unit3(duy * dvz - duz * dvy, duz * dvx - dux * dvz, dux * dvy - duy * dvx)
        const V = unit3(eye[0] - glass.data[p], eye[1] - glass.data[p + 1], eye[2] - glass.data[p + 2])
        const nvDot = N[0] * V[0] + N[1] * V[1] + N[2] * V[2]
        const R: RGB = [2 * nvDot * N[0] - V[0], 2 * nvDot * N[1] - V[1], 2 * nvDot * N[2] - V[2]]

        const far = Math.hypot(R[0] - world[0], R[1] - world[1], R[2] - world[2])
        const limb = Math.exp(-Math.pow((far - 1.02) / 0.055, 2))
        const inside = smooth(1.05, 0.95, far) * smooth(0.45, 1.0, far)
        const sideDot = R[0] * sideDir[0] + R[1] * sideDir[1] + R[2] * sideDir[2]
        const haze = 0.5 + 0.5 * Math.sin(R[0] * 3.1 - R[1] * 2.3 + R[2] * 0.6 + 0.17 * t)
        const gDist = Math.hypot(R[0] - SUN[0], R[1] - SUN[1], R[2] - SUN[2])
        const glint = Math.exp(-Math.pow(gDist / 0.13, 2))

        const light = 0.16 + 0.26 * haze + 0.75 * inside + 1.3 * limb * smooth(-0.8, 0.4, sideDot) + 2.0 * glint
        const hue = 0.1 + 0.8 * limb + glint + 0.4 * inside
        visorSheen[i * nv + j] = light
        visorHue[i * nv + j] = hue
      }
    }
  }

  const restSuit = buildPose(0)
  const partShapes: Record<string, [number, number, number]> = {}
  for (const [k, s] of Object.entries(restSuit)) partShapes[k] = [s.n, s.nu, s.nv]

  return {
    id: "astronaut",
    code: "OBJECT_05",
    title: "The Lost Astronaut",
    subtitle: "Somewhere between code and infinity",
    motto: "Zero-gravity kinematics, visor horizon reflections, and Bayer-dithered space.",
    accentHex: "#a78bfa",
    duration: 20.0,
    fov: 26.0,
    restTime: 0.0,
    formed: false,
    fill: 0.12,
    glow: 0.15,
    halo: 0.92,
    sparkle: 1.0,
    hollow: 1.0,
    swap: [0.985, 0.9],
    settle: [0.45, 0.8],
    driftFrom: 0,
    driftUntil: 0,
    driftShare: 0,
    lights: {
      key: SUN,
      keyGain: 1.22,
      ambient: 0.33,
      rim: 0.8,
      through: 0.1,
    },
    parts: [
      { name: "cloth", material: "suit", glyph: 0.042, relief: 0.26 },
      { name: "body", material: "suit", glyph: 0.046, relief: 0.26 },
      { name: "helmet", material: "suit", glyph: 0.042, relief: 0.27, lift: 1.05 },
      { name: "visor", material: "visor", glyph: 0.028, relief: 0.05 },
      { name: "pack", material: "steel", glyph: 0.042, relief: 0.18 },
      { name: "gear", material: "steel", glyph: 0.028, relief: 0.16, lift: 1.05 },
      { name: "rings", material: "metal", glyph: 0.025, relief: 0.12, gloss: 0.7 },
      { name: "stripes", material: "violet", glyph: 0.024 },
      { name: "gloves", material: "steel", glyph: 0.03, relief: 0.22 },
      { name: "fingers", material: "steel", glyph: 0.024, relief: 0.22 },
      { name: "boots", material: "suit", glyph: 0.035, relief: 0.26 },
      { name: "cables", material: "metal", glyph: 0.022, relief: 0.1 },
      { name: "tether", material: "metal", glyph: 0.023, relief: 0.1, lift: 1.1 },
      { name: "screen", material: "cyan", glyph: 0.03, lift: 1.15 },
      { name: "lights", material: "cyan", single: true, chars: "█" },
      { name: "fragments", material: "cyan", single: true, chars: BITS },
    ],
    palette: {
      suit: [
        [0.17, 0.14, 0.38],
        [0.78, 0.8, 0.92],
        [1.0, 1.0, 1.0],
      ],
      steel: [
        [0.13, 0.12, 0.32],
        [0.56, 0.6, 0.76],
        [0.9, 0.93, 1.0],
      ],
      metal: [
        [0.12, 0.12, 0.26],
        [0.58, 0.64, 0.76],
        [0.95, 0.98, 1.0],
      ],
      violet: [
        [0.12, 0.05, 0.28],
        [0.45, 0.25, 0.86],
        [0.74, 0.58, 1.0],
      ],
      visor: [
        [0.02, 0.02, 0.1],
        [0.42, 0.18, 0.95],
        [0.55, 0.95, 1.0],
      ],
      cyan: [
        [0.05, 0.2, 0.32],
        [0.55, 0.4, 1.0],
        [0.5, 0.92, 1.0],
      ],
    },
    chapter: {
      kind: "builds",
      badge: "CHAPTER 05 // SHIPPED BUILDS",
      title: "7 Independent Products & Worlds",
      subtitle: "Maverick Mindset · Enterprise RAG · SyncCast · WishPool · Travel Tracker",
      highlights: [
        "Maverick Mindset (Next.js/Firebase) & Enterprise RAG Assistant (Vercel/Neon)",
        "Maverick Bank (.NET/SQL/React), Real-time Chat (Socket.IO), WishPool (UPI)",
        "SyncCast (5–10ms Android Wi-Fi Audio) & Travel Timeline Tracker (HTML5 Canvas)",
      ],
    },
    cues() {
      return [
        {
          start: 0.0,
          fnName: "create_astronaut_geometry(joints, t)",
          status: "suit geometry",
          codeLines: [
            "def create_astronaut_geometry(joints, t):",
            "  limbs = [limb(*a, ARM) for a in arms] + [limb(*a, LEG)]",
            "  suit['helmet'], suit['visor'], face = make_helmet(head)",
            "  suit['cables'], suit['tether'] = make_cables(t)",
          ],
        },
        {
          start: 3.2,
          fnName: "generate_ascii_surface(name, shape)",
          status: "ascii surface",
          codeLines: [
            "def generate_ascii_surface(name, shape):",
            "  seam = np.abs((u * columns + 0.5) % 1 - 0.5)",
            "  tone -= 0.60 * smooth(1.1, 0.4, near)",
            "  return tone",
          ],
        },
        {
          start: 6.4,
          fnName: "create_pixel_space_environment(sky, t)",
          status: "pixel space",
          codeLines: [
            "def create_pixel_space_environment(sky, t):",
            "  planet = generate_planet(sky.ground, 0.0105 * t)",
            "  return [(sky.nebula, 0, 0), (stars, 0, 0), (planet, 104, 185)]",
          ],
        },
        {
          start: 10.0,
          fnName: "simulate_zero_gravity(t)",
          status: "zero gravity",
          codeLines: [
            "def simulate_zero_gravity(t):",
            "  drift = [0.075 * wave(t, 0.41), 0.17 * wave(t, 0.62), 0.11 * wave]",
            "  limbs = wave(t, pace, phase) * [11.0, 13.0, 10.0, 12.0]",
            "  return drift, (yaw, pitch, roll), limbs, lift, head",
          ],
        },
        {
          start: 14.5,
          fnName: "update_visor_reflections(t, glass, eye)",
          status: "visor light",
          codeLines: [
            "def update_visor_reflections(t, glass, eye):",
            "  R = 2 * (N * V).sum(-1, keepdims=True) * N - V",
            "  limb = np.exp(-((far - 1.02) / 0.055) ** 2)",
            "  light += 1.3 * limb + 2.0 * glint",
          ],
        },
      ]
    },
    pose(t: number) {
      const suit = buildPose(t)
      const cam = this.camera(t)
      updateVisorSheen(t, suit.visor, cam.eye)
      return suit
    },
    births() {
      const windows: Record<string, [number, number]> = {
        boots: [-0.2, 1.4],
        cloth: [0.6, 2.8],
        body: [1.1, 2.6],
        stripes: [1.5, 2.8],
        gloves: [2.1, 3.3],
        fingers: [2.4, 3.6],
        pack: [2.6, 4.0],
        cables: [2.9, 4.2],
        tether: [3.2, 4.8],
        gear: [3.1, 4.3],
        rings: [3.3, 4.4],
        screen: [3.5, 4.6],
        lights: [3.7, 4.7],
        helmet: [3.7, 5.1],
        visor: [4.1, 5.4],
        fragments: [4.6, 6.0],
      }
      const out: Record<string, Float32Array> = {}
      for (const [k, [n, nu, nv]] of Object.entries(partShapes)) {
        const [start, end] = windows[k] ?? [0, 3]
        const arr = new Float32Array(n * nu * nv)
        for (let s = 0; s < n; s++) {
          const sFrac = n > 1 ? s / (n - 1) : 0
          for (let i = 0; i < nu; i++) {
            const u = i / Math.max(nu - 1, 1)
            for (let j = 0; j < nv; j++) {
              const v = j / Math.max(nv - 1, 1)
              arr[(s * nu + i) * nv + j] = lerp(start, end, 0.7 * v + 0.3 * u) + sFrac * 0.25
            }
          }
        }
        out[k] = arr
      }
      return out
    },
    tones() {
      const shadeMap: Record<string, number> = {
        cloth: 0.72,
        body: 0.74,
        helmet: 0.92,
        pack: 0.45,
        gear: 0.5,
        rings: 0.6,
        gloves: 0.7,
        fingers: 0.75,
        boots: 0.62,
        cables: 0.75,
        tether: 0.6,
        screen: 0.95,
      }
      const panelMap: Record<string, [number, number]> = {
        pack: [8, 5],
        body: [4, 3],
        helmet: [2, 1],
      }
      const out: Record<string, Float32Array> = {}
      for (const [name, [n, nu, nv]] of Object.entries(partShapes)) {
        const arr = new Float32Array(n * nu * nv)
        const base = shadeMap[name] ?? 0.6
        for (let s = 0; s < n; s++) {
          for (let i = 0; i < nu; i++) {
            const u = i / Math.max(nu - 1, 1)
            for (let j = 0; j < nv; j++) {
              const v = j / Math.max(nv - 1, 1)
              const wear = 0.45 + 0.25 * Math.sin(u * 9 + v * 7 + name.length)
              let tone = base + 0.26 * (wear - 0.4)
              if (name in panelMap) {
                const [cols, rows] = panelMap[name]
                const seam = Math.abs(((u * cols + 0.5) % 1) - 0.5) * (nu / cols)
                const joint = Math.abs(((v * rows + 0.5) % 1) - 0.5) * (nv / rows)
                tone -= 0.6 * smooth(1.1, 0.4, Math.min(seam, joint))
              }
              if (name === "boots" && s % 3 === 2) {
                tone = 0.1 + 0.5 * Math.sign(Math.sin(u * 150))
              }
              if (name === "lights" || name === "fragments") {
                tone = (s * 0.37) % 1
              }
              arr[(s * nu + i) * nv + j] = tone
            }
          }
        }
        out[name] = arr
      }
      return out
    },
    camera(t: number) {
      const k = smooth(-4.0, 24.0, t)
      const turn = lerp(-0.13, 0.13, k)
      const high = lerp(-0.03, 0.07, k)
      const dist = lerp(12.2, 11.4, smooth(-4, 24, t))
      const aim: RGB = [-0.15, 0.1, 0]
      const way = unit3(Math.sin(turn), high, Math.cos(turn))
      return {
        eye: [aim[0] + way[0] * dist, aim[1] + way[1] * dist, aim[2] + way[2] * dist],
        target: aim,
        roll: 0.018 * Math.sin(0.2 * t),
      }
    },
    finish(t, gain, loose, partOf) {
      const outGain = new Float32Array(gain)
      const outLoose = new Float32Array(loose)
      let lightIdx = 0
      let fragIdx = 0
      for (let i = 0; i < partOf.length; i++) {
        if (partOf[i] === 3) {
          // visor
          outGain[i] = 1.15
          outLoose[i] = 0.45
        } else if (partOf[i] === 14) {
          // lights
          const blink = Math.sin(1.3 * t + 2.1 * lightIdx)
          outGain[i] = lightIdx >= 9 ? 1.7 : 0.55 + 0.75 * smooth(-0.2, 0.5, blink)
          outLoose[i] = 0.6
          lightIdx++
        } else if (partOf[i] === 15) {
          // fragments
          const breath = 0.5 + 0.5 * Math.sin(0.8 * t + 1.9 * fragIdx)
          outGain[i] = 0.35 + 0.55 * breath
          fragIdx++
        }
      }
      return { gain: outGain, loose: outLoose }
    },
    backdrop(t: number) {
      const k = smooth(-4.0, 24.0, t)
      const turn = lerp(-0.13, 0.13, k)
      const dx = -0.18 * turn
      return [
        spaceBg.nebula,
        { ...spaceBg.ringed, x: spaceBg.ringed.x + dx * 0.3 },
        { ...spaceBg.moon, x: spaceBg.moon.x + dx * 0.3 },
        { ...spaceBg.galaxy, x: spaceBg.galaxy.x + dx * 0.35 },
        { ...spaceBg.planet, x: spaceBg.planet.x + dx * 0.6 },
      ]
    },
  }
}
