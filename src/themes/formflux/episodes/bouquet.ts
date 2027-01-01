import {
  clamp,
  ellipsoid,
  lerp,
  linspace,
  mulberry32,
  pchipInterpolator,
  rotatePoint,
  smooth,
  tubes,
  unit3,
} from "../engine/geometry"
import { ditherField, hexPalette } from "../engine/pixels"
import type { Episode, PixelLayerSpec, RGB, SheetStack } from "../engine/types"

const GOLDEN = Math.PI * (3 - Math.sqrt(5))
const WAIST: RGB = [0, 0.86, 0]

// colour, x, y, size, fullness, openingHour
const ROSES: Array<[string, number, number, number, number, number]> = [
  ["pearl", 0.03, 2.03, 0.385, 1.0, 7.9],
  ["crimson", -0.5, 1.93, 0.36, 0.92, 8.7],
  ["pink", 0.55, 1.9, 0.365, 0.95, 8.3],
  ["blush", -0.21, 1.58, 0.345, 0.9, 9.3],
  ["crimson", 0.32, 1.55, 0.325, 0.8, 9.9],
  ["blush", 0.36, 2.42, 0.36, 0.95, 8.9],
  ["pink", -0.32, 2.45, 0.35, 0.88, 9.5],
  ["pearl", -0.86, 1.62, 0.31, 0.78, 9.7],
  ["pearl", 0.93, 2.2, 0.31, 0.82, 9.2],
  ["blush", -0.88, 2.2, 0.32, 0.84, 10.0],
  ["crimson", 0.05, 2.82, 0.31, 0.72, 10.2],
  ["blush", 0.88, 1.58, 0.29, 0.7, 10.4],
  ["pink", 0.58, 2.84, 0.265, 0.22, 10.0],
  ["pearl", -0.52, 2.86, 0.255, 0.16, 10.3],
  ["crimson", -0.98, 2.6, 0.25, 0.14, 10.1],
]

const COLOURS = ["blush", "pink", "pearl", "crimson"] as const
const COUNT = ROSES.length
const PETALS_PER_ROSE = 18
const PETAL_S = 18
const PETAL_V = 14
const STEM_NU = 48
const STEM_SIDES = 10

function gaussianRng(rng: () => number): number {
  const u1 = Math.max(1e-7, rng())
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(Math.PI * 2 * rng())
}

function evalCurvePoints(knots: RGB[], count: number): { path: Float32Array; length: number } {
  const ts = [0, 0.25, 0.45, 0.72, 1.0]
  const fx = pchipInterpolator(ts, knots.map((k) => k[0]))
  const fy = pchipInterpolator(ts, knots.map((k) => k[1]))
  const fz = pchipInterpolator(ts, knots.map((k) => k[2]))

  const rawN = 120
  const raw = new Float32Array(rawN * 3)
  const walk = new Float32Array(rawN)
  for (let i = 0; i < rawN; i++) {
    const u = i / (rawN - 1)
    raw[i * 3] = fx(u)
    raw[i * 3 + 1] = fy(u)
    raw[i * 3 + 2] = fz(u)
    if (i > 0) {
      walk[i] =
        walk[i - 1] +
        Math.hypot(
          raw[i * 3] - raw[(i - 1) * 3],
          raw[i * 3 + 1] - raw[(i - 1) * 3 + 1],
          raw[i * 3 + 2] - raw[(i - 1) * 3 + 2],
        )
    }
  }
  const totalLen = walk[rawN - 1]
  const path = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const target = (i / (count - 1)) * totalLen
    let j = 0
    while (j < rawN - 2 && walk[j + 1] < target) j++
    const span = walk[j + 1] - walk[j]
    const f = span > 1e-9 ? (target - walk[j]) / span : 0
    path[i * 3] = lerp(raw[j * 3], raw[(j + 1) * 3], f)
    path[i * 3 + 1] = lerp(raw[j * 3 + 1], raw[(j + 1) * 3 + 1], f)
    path[i * 3 + 2] = lerp(raw[j * 3 + 2], raw[(j + 1) * 3 + 2], f)
  }
  return { path, length: totalLen }
}

function buildPlan() {
  const rng = mulberry32(12)
  const field = new Float32Array(COUNT * STEM_NU * 3)
  const gathered = new Float32Array(COUNT * STEM_NU * 3)
  const lengths = new Float32Array(COUNT)
  const dome: RGB[] = []

  for (let i = 0; i < COUNT; i++) {
    const [, x, y, size] = ROSES[i]
    const depth = 1 - Math.pow(x / 1.25, 2) - Math.pow((y - 2.02) / 1.05, 2)
    const z = 0.72 * Math.sqrt(Math.max(depth, 0.02)) - 0.12
    const look = unit3(0.85 * x, 0.62 * (y - 1.62), 0.42 + z)
    dome.push(look)
    const head: RGB = [x - look[0] * 0.42 * size, y - look[1] * 0.42 * size, z - look[2] * 0.42 * size]
    const a = 2.4 * i + 0.5
    const r = 0.1 + 0.3 * Math.sqrt((i + 0.5) / COUNT)
    const foot: RGB = [0.34 * x + 0.06 * Math.cos(a), -0.05, 0.62 * r * Math.sin(a)]
    const waist: RGB = [
      WAIST[0] + 0.075 * Math.cos(a + 2.6) * Math.sqrt(i / 14),
      WAIST[1],
      WAIST[2] + 0.075 * Math.sin(a + 2.6) * Math.sqrt(i / 14),
    ]
    const neck: RGB = [
      lerp(waist[0], head[0], 0.55),
      lerp(waist[1], head[1], 0.55),
      lerp(waist[2], head[2], 0.55) - 0.05,
    ]
    const tiedRes = evalCurvePoints(
      [
        foot,
        [lerp(foot[0], waist[0], 0.5), lerp(foot[1], waist[1], 0.5), lerp(foot[2], waist[2], 0.5)],
        waist,
        neck,
        head,
      ],
      STEM_NU,
    )
    gathered.set(tiedRes.path, i * STEM_NU * 3)

    const wild: RGB = [
      head[0] * 0.96 + gaussianRng(rng) * 0.05,
      1.02 * y - 0.12 + 0.22 * (rng() * 2 - 1),
      head[2] + gaussianRng(rng) * 0.06,
    ]
    const bow = (): RGB => [gaussianRng(rng) * 0.085, 0, gaussianRng(rng) * 0.06]
    const b0 = bow()
    const b1 = bow()
    const b2 = bow()
    const fieldRes = evalCurvePoints(
      [
        foot,
        [lerp(foot[0], wild[0], 0.25) * 0.86 + b0[0], lerp(foot[1], wild[1], 0.25) + b0[1], lerp(foot[2], wild[2], 0.25) + b0[2]],
        [lerp(foot[0], wild[0], 0.5) * 0.76 + b1[0], lerp(foot[1], wild[1], 0.5) + b1[1], lerp(foot[2], wild[2], 0.5) + b1[2]],
        [lerp(foot[0], wild[0], 0.75) * 0.84 + b2[0], lerp(foot[1], wild[1], 0.75) + b2[1], lerp(foot[2], wild[2], 0.75) + b2[2]],
        wild,
      ],
      STEM_NU,
    )
    field.set(fieldRes.path, i * STEM_NU * 3)
    lengths[i] = fieldRes.length
  }

  return { field, gathered, lengths, dome }
}

const PLAN = buildPlan()
const _rng = mulberry32(5)
const SPROUT = Array.from({ length: COUNT }, (_, i) => -1.9 + (3.2 * i) / (COUNT - 1)).sort(() => _rng() - 0.5)
const CLIMB = Array.from({ length: COUNT }, () => 7.0 + 1.6 * _rng())
const PHASE = Array.from({ length: COUNT }, () => _rng() * 6.28)
const LATE = Array.from({ length: COUNT }, () => _rng())
const SPIN = Array.from({ length: COUNT }, () => _rng() * 6.28)
const GIRTH = ROSES.map((r) => 0.012 + 0.036 * r[3])
const FULLNESS = ROSES.map((r) => r[4])
const OPENING = ROSES.map((r) => r[5] - 0.6)
const SIZE = ROSES.map((r) => r[3])
const BUDDING = ROSES.map((_, i) => Math.min(SPROUT[i] * 0.35 + 4.3 + 0.8 * LATE[i], OPENING[i] - 2.6))

const LEAF_SHAPE = pchipInterpolator(
  [0, 0.05, 0.2, 0.42, 0.65, 0.85, 0.95, 1],
  [0.1, 0.3, 0.82, 1, 0.84, 0.42, 0.16, 0.02],
)

const LEAVES: Array<[number, number, number, number]> = []
for (let i = 0; i < COUNT; i++) {
  const nodes = [0.22, 0.48, 0.72, 0.9]
  for (let j = 0; j < nodes.length; j++) {
    if ((i + j) % 4 === 0) continue
    LEAVES.push([
      i,
      nodes[j] + 0.05 * (_rng() * 2 - 1),
      2.4 * i + 2.5 * j + (_rng() - 0.5) * 0.8,
      (0.36 + 0.14 * _rng()) * (1 - 0.06 * j),
    ])
  }
}

const DRIFT_COUNT = 7
const DRIFT = Array.from({ length: DRIFT_COUNT }, (_, i) => ({
  x: (0.95 + 0.5 * _rng()) * (i % 2 === 0 ? 1 : -1),
  z: -0.5 + 1.6 * _rng(),
  start: lerp(7.4, 12.6, i / (DRIFT_COUNT - 1)),
  speed: 0.42 + 0.2 * _rng(),
  k: _rng() * 6.28,
}))

function buildHazeBackdrop(): PixelLayerSpec {
  const W = 120
  const H = 180
  const val = new Float32Array(W * H)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const far = Math.hypot((x - W * 0.5) / (W * 0.52), (y - H * 0.47) / (H * 0.45))
      val[y * W + x] = Math.pow(Math.max(0, 1 - far), 1.6) * 0.85
    }
  }
  const pal = hexPalette(["#000000", "#060204", "#0d0408", "#15060d", "#1d0912"])
  return { width: W, height: H, x: 0, y: 0, data: ditherField(val, W, H, pal) }
}

const SHOTS: Array<[number, number, number, number, number]> = [
  [0.0, 0.34, 4.6, -0.24, 0.2],
  [2.2, 0.6, 5.8, -0.18, 0.19],
  [4.6, 1.2, 7.9, -0.1, 0.16],
  [7.2, 1.66, 8.7, 0.0, 0.13],
  [9.8, 1.92, 8.2, 0.08, 0.13],
  [11.2, 1.88, 8.4, 0.08, 0.13],
  [13.4, 1.56, 10.6, 0.02, 0.12],
  [15.0, 1.53, 11.1, -0.03, 0.12],
]
const CAM_Y = pchipInterpolator(SHOTS.map((s) => s[0]), SHOTS.map((s) => s[1]))
const CAM_FAR = pchipInterpolator(SHOTS.map((s) => s[0]), SHOTS.map((s) => s[2]))
const CAM_TURN = pchipInterpolator(SHOTS.map((s) => s[0]), SHOTS.map((s) => s[3]))
const CAM_HIGH = pchipInterpolator(SHOTS.map((s) => s[0]), SHOTS.map((s) => s[4]))

export function createBouquetEpisode(): Episode {
  const haze = buildHazeBackdrop()
  const colourIndices = ROSES.map((r) => COLOURS.indexOf(r[0] as (typeof COLOURS)[number]))

  const growStems = (t: number) => {
    const paths = new Float32Array(COUNT * STEM_NU * 3)
    const rads = new Float32Array(COUNT * STEM_NU)
    const helpers = new Float32Array(COUNT * 3)
    const sVals = linspace(0, 1, STEM_NU)

    for (let i = 0; i < COUNT; i++) {
      const age = Math.min(1, Math.max(0, (t - SPROUT[i]) / CLIMB[i]))
      const reach = PLAN.lengths[i] * (0.35 * age + 0.65 * age * age * (3 - 2 * age))
      const hand = smooth(0, 1, (t - 10.7 - 0.35 * LATE[i]) / 2.0)

      // Compute interpolated path first
      const interp = new Float32Array(STEM_NU * 3)
      for (let j = 0; j < STEM_NU; j++) {
        const s = sVals[j]
        const squeeze = Math.min(1, Math.max(0, hand * (1.25 - 0.25 * s)))
        const ptr = (i * STEM_NU + j) * 3
        const sway = 0.022 * Math.sin(1.1 * t + PHASE[i]) * s * s * (1 - 0.6 * smooth(11, 13, t))
        interp[j * 3] = lerp(PLAN.field[ptr], PLAN.gathered[ptr], squeeze) + sway
        interp[j * 3 + 1] = lerp(PLAN.field[ptr + 1], PLAN.gathered[ptr + 1], squeeze)
        interp[j * 3 + 2] = lerp(PLAN.field[ptr + 2], PLAN.gathered[ptr + 2], squeeze)
      }

      // Extend up to reach
      for (let j = 0; j < STEM_NU; j++) {
        const d = sVals[j] * PLAN.lengths[i]
        const left = reach - d
        const dEff = left > 0 ? d : reach - 1e-5 * left
        const at = Math.min(STEM_NU - 1.001, Math.max(0, (dEff / PLAN.lengths[i]) * (STEM_NU - 1)))
        const idx = Math.floor(at)
        const f = at - idx
        const outPtr = (i * STEM_NU + j) * 3
        paths[outPtr] = lerp(interp[idx * 3], interp[(idx + 1) * 3], f)
        paths[outPtr + 1] = lerp(interp[idx * 3 + 1], interp[(idx + 1) * 3 + 1], f)
        paths[outPtr + 2] = lerp(interp[idx * 3 + 2], interp[(idx + 1) * 3 + 2], f)

        const x = Math.min(1, Math.max(0, left / 0.16))
        const pt = Math.sqrt(Math.max(0, 1 - (1 - x) * (1 - x)))
        const old = 0.5 + 0.5 * (1 - Math.exp(-Math.max(left, 0) / 0.8))
        rads[i * STEM_NU + j] = GIRTH[i] * Math.max(pt * old, 0.004)
      }

      helpers[i * 3] = 0
      helpers[i * 3 + 1] = 0
      helpers[i * 3 + 2] = 1
    }

    return { stack: tubes(paths, COUNT, STEM_NU, rads, STEM_SIDES, helpers), paths }
  }

  const generateLeaves = (t: number, paths: Float32Array): SheetStack => {
    const nu = 22
    const nv = 9
    const data = new Float32Array(LEAVES.length * nu * nv * 3)
    const sVals = linspace(0, 1, nu)
    const vVals = linspace(-1, 1, nv)
    const tidy = smooth(10.9, 12.6, t)

    for (let l = 0; l < LEAVES.length; l++) {
      const [stem, node, turn, size] = LEAVES[l]
      const since = t - SPROUT[stem] - CLIMB[stem] * Math.pow(node, 0.8) + 0.5
      const k = 0.002 + 0.998 * smooth(0.0, 2.6, since)
      const held = node < 0.75 ? 0.45 * tidy : 0
      const open = smooth(0.6, 3.0, since) * (1 - held)
      const fold = (lerp(80, 24, open) * Math.PI) / 180
      const cosFold = Math.cos(fold)
      const sinFold = Math.sin(fold)
      const outDir: RGB = [Math.sin(turn), 0, Math.cos(turn)]
      const sideDir: RGB = [Math.cos(turn), 0, -Math.sin(turn)]

      const nIdx = Math.round(node * (STEM_NU - 1))
      const rootPtr = (stem * STEM_NU + nIdx) * 3
      const rx = paths[rootPtr]
      const ry = paths[rootPtr + 1]
      const rz = paths[rootPtr + 2]

      let ribX = 0
      let ribY = 0
      let ribZ = 0

      for (let i = 0; i < nu; i++) {
        const s = sVals[i]
        const leanDeg =
          lerp(5, 34, open) + lerp(4, 52, open) * Math.pow(s, 1.3) + 2 * Math.sin(1.2 * t + 5 * turn)
        const lean = (leanDeg * Math.PI) / 180
        const cl = Math.cos(lean)
        const sl = Math.sin(lean)
        const go: RGB = [sl * outDir[0], cl, sl * outDir[2]]
        const face: RGB = [-cl * outDir[0], sl, -cl * outDir[2]]
        ribX += go[0] / nu
        ribY += go[1] / nu
        ribZ += go[2] / nu

        const saw = Math.abs(((s * 9) % 1) - 0.5) * 2
        const half = LEAF_SHAPE(s) * 0.3 * (0.94 + 0.06 * saw)

        for (let j = 0; j < nv; j++) {
          const v = vVals[j]
          const flat = half * v * cosFold
          const lift = half * Math.abs(v) * sinFold
          const ptr = ((l * nu + i) * nv + j) * 3
          data[ptr] = rx + (ribX + flat * sideDir[0] + lift * face[0]) * size * k
          data[ptr + 1] = ry + (ribY + flat * sideDir[1] + lift * face[1]) * size * k
          data[ptr + 2] = rz + (ribZ + flat * sideDir[2] + lift * face[2]) * size * k
        }
      }
    }
    return { n: LEAVES.length, nu, nv, data }
  }

  const wrapPaper = (t: number): SheetStack => {
    const nu = 76
    const nv = 24
    const data = new Float32Array(2 * nu * nv * 3)
    const aVals = linspace(-1, 1, nu)
    const vVals = linspace(-0.22, 1, nv)
    const around = smooth(11.3, 13.0, t)
    const rise = smooth(11.5, 13.3, t)
    const drop = t < 11.3 ? -9 : 0

    for (let layer = 0; layer < 2; layer++) {
      const half = Math.PI * lerp(0.02, 1.06 - 0.1 * layer, around)
      for (let i = 0; i < nu; i++) {
        const a = aVals[i]
        const turn = a * half + 0.5 * layer
        const back = (1 + Math.cos(turn)) * 0.5
        const tooth = Math.abs(((turn * 1.27 + 0.4 * layer) % 1) - 0.5)
        const top = lerp(0.36, 1.4, Math.pow(back, 0.8)) - 0.1 * layer + tooth * lerp(0.14, 0.4, back)
        const pleat = Math.sin(17 * turn + 3 * layer) + 0.5 * Math.sin(31 * turn)

        for (let j = 0; j < nv; j++) {
          const h = vVals[j] * top * lerp(0.03, 1.0, rise)
          let r =
            0.115 +
            0.98 * Math.pow(Math.max(h, 0), 0.74) +
            0.42 * Math.pow(Math.max(-h, 0), 0.9) +
            0.018 * (1 - layer)
          r *= 1 + 0.035 * pleat * smooth(0, 0.5, Math.abs(h)) + 0.02 * a
          r *= lerp(0.4, 1, smooth(0, 0.3, around))
          const ptr = ((layer * nu + i) * nv + j) * 3
          data[ptr] = -r * Math.sin(turn)
          data[ptr + 1] = WAIST[1] + h + drop
          data[ptr + 2] = -0.8 * r * Math.cos(turn)
        }
      }
    }
    return { n: 2, nu, nv, data }
  }

  const tieRibbon = (t: number) => {
    const drop = t < 12.0 ? -9 : 0
    const band = lerp(0.01, 1.0, smooth(12.0, 13.0, t))
    const pull = lerp(0.004, 1.0, smooth(12.7, 13.8, t))

    // Belt
    const bNu = 64
    const bNv = 9
    const beltData = new Float32Array(bNu * bNv * 3)
    const vVals = linspace(-1, 1, bNv)
    for (let i = 0; i < bNu; i++) {
      const a = (-1 + (2 * i) / (bNu - 1)) * Math.PI * 1.02 * band
      for (let j = 0; j < bNv; j++) {
        const v = vVals[j]
        const r = 0.165 + 0.01 * Math.cos(2.5 * v) + 0.004 * Math.sin(9 * a)
        const ptr = (i * bNv + j) * 3
        beltData[ptr] = r * Math.sin(a)
        beltData[ptr + 1] = WAIST[1] + 0.062 * v + drop
        beltData[ptr + 2] = 0.86 * r * Math.cos(a)
      }
    }

    // Loops & tails
    const lNu = 40
    const loopData = new Float32Array(2 * lNu * bNv * 3)
    const tailData = new Float32Array(2 * lNu * bNv * 3)
    const knotPos: RGB = [WAIST[0], WAIST[1], WAIST[2] + 0.175]

    for (let sIdx = 0; sIdx < 2; sIdx++) {
      const side = sIdx === 0 ? -1 : 1
      for (let i = 0; i < lNu; i++) {
        const u = i / (lNu - 1)
        const out = Math.pow(Math.sin(Math.PI * u), 0.8)
        const wideL = 0.026 + 0.08 * Math.pow(Math.sin(Math.PI * u), 1.2)
        const d = u * pull
        const flow = Math.sin(5.5 * d + side + 0.8 * t) * d
        const wideT = 0.026 + 0.026 * smooth(0, 0.5, d)

        for (let j = 0; j < bNv; j++) {
          const v = vVals[j]
          const lPtr = ((sIdx * lNu + i) * bNv + j) * 3
          loopData[lPtr] = (side * 0.34 * out + 0.03 * v * out) * pull + knotPos[0]
          loopData[lPtr + 1] =
            (0.13 * out - 0.08 * Math.sin(2 * Math.PI * u) + wideL * v) * pull + knotPos[1] + drop
          loopData[lPtr + 2] =
            (0.12 * Math.cos(Math.PI * u) + 0.06 * out + 0.015 * Math.sin(6 * u + 2 * v)) * pull +
            knotPos[2]

          const notch = 0.06 * Math.abs(v) * smooth(0.85, 1.0, u)
          const tPtr = ((sIdx * lNu + i) * bNv + j) * 3
          tailData[tPtr] = side * (0.05 + 0.24 * d) + 0.035 * flow + wideT * v + knotPos[0]
          tailData[tPtr + 1] = -(0.6 + 0.07 * side) * d - notch * pull + knotPos[1] + drop
          tailData[tPtr + 2] = 0.02 + 0.13 * d + 0.05 * flow + 0.02 * v * d + knotPos[2]
        }
      }
    }

    const ball = ellipsoid([0, 0, 0], [0.058, 0.066, 0.05], 18, 12)
    const ks = clamp(pull * 3, 0.004, 1)
    for (let i = 0; i < ball.data.length; i += 3) {
      ball.data[i] = ball.data[i] * ks + knotPos[0]
      ball.data[i + 1] = ball.data[i + 1] * ks + knotPos[1] + drop
      ball.data[i + 2] = ball.data[i + 2] * ks + knotPos[2]
    }

    return {
      belt: { n: 1, nu: bNu, nv: bNv, data: beltData },
      loops: { n: 2, nu: lNu, nv: bNv, data: loopData },
      tails: { n: 2, nu: lNu, nv: bNv, data: tailData },
      knot: ball,
    }
  }

  const makeSoil = (t: number): SheetStack => {
    const nu = 76
    const nv = 46
    const data = new Float32Array(nu * nv * 3)
    const xVals = linspace(-2.3, 2.3, nu)
    const zVals = linspace(2.35, -1.9, nv)
    for (let i = 0; i < nu; i++) {
      const x = xVals[i]
      for (let j = 0; j < nv; j++) {
        const z = zVals[j]
        let y =
          0.03 * Math.sin(5.1 * x + 1.3 * z) * Math.sin(4.3 * z + 0.8 * x) +
          0.02 * Math.sin(13 * x + 5 * z) * Math.sin(11 * z - 4 * x) +
          0.011 * Math.sin(31 * x - 9 * z) * Math.sin(27 * z + 11 * x) +
          0.1 * Math.exp(-Math.pow(x / 0.75, 2) - Math.pow(z / 0.5, 2)) -
          0.08
        for (let r = 0; r < COUNT; r++) {
          const fx = PLAN.field[r * STEM_NU * 3]
          const fz = PLAN.field[r * STEM_NU * 3 + 2]
          const d = (x - fx) * (x - fx) + (z - fz) * (z - fz)
          y += 0.045 * Math.exp(-d / 0.006) * smooth(-0.7, 0.5, t - SPROUT[r])
        }
        const ptr = (i * nv + j) * 3
        data[ptr] = x
        data[ptr + 1] = y
        data[ptr + 2] = z
      }
    }
    return { n: 1, nu, nv, data }
  }

  const makeLoose = (t: number): SheetStack => {
    const nu = 10
    const nv = 10
    const data = new Float32Array(DRIFT_COUNT * nu * nv * 3)
    const sVals = linspace(-1, 1, nu)
    const vVals = linspace(0, 1, nv)

    for (let dIdx = 0; dIdx < DRIFT_COUNT; dIdx++) {
      const { x, z, start, speed, k } = DRIFT[dIdx]
      const age = t - start
      const a = 1.3 * age + k
      const b = 0.9 * Math.sin(1.7 * age + k)
      const atX = x + 0.16 * Math.sin(1.7 * age + k)
      const atY = 4.6 - speed * age
      const atZ = z

      for (let i = 0; i < nu; i++) {
        const s = sVals[i]
        for (let j = 0; j < nv; j++) {
          const v = vVals[j]
          const wide = 0.074 * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.62) * 0.9 + 0.12), 0.9)
          const lx = s * wide
          const ly = 0.17 * (v - 0.5) - 0.02 * s * s * v
          const lz = 0.06 * s * s * (1 - 0.5 * v) - 0.1 * Math.pow(v - 0.35, 2)
          let p = rotatePoint(lx, ly, lz, "x", b)
          p = rotatePoint(p[0], p[1], p[2], "y", a)
          const ptr = ((dIdx * nu + i) * nv + j) * 3
          data[ptr] = p[0] + atX
          data[ptr + 1] = p[1] + atY
          data[ptr + 2] = p[2] + atZ
        }
      }
    }
    return { n: DRIFT_COUNT, nu, nv, data }
  }

  const arrangeRoses = (t: number, paths: Float32Array) => {
    const sVals = linspace(-1, 1, PETAL_S)
    const vVals = linspace(0, 1, PETAL_V)
    const sepalU = linspace(0, 1, 16)
    const sepalS = linspace(-1, 1, 5)

    const buckets: Float32Array[] = COLOURS.map(() => new Float32Array(0))
    const counts = COLOURS.map((_, idx) => colourIndices.filter((c) => c === idx).length)
    for (let c = 0; c < 4; c++) {
      buckets[c] = new Float32Array(counts[c] * PETALS_PER_ROSE * PETAL_S * PETAL_V * 3)
    }
    const bucketCursor = [0, 0, 0, 0]

    const sepalData = new Float32Array(COUNT * 5 * 16 * 5 * 3)

    for (let r = 0; r < COUNT; r++) {
      const swell = smooth(0, 1, (t - BUDDING[r]) / 4.2)
      const bloom = smooth(0, 1, (t - OPENING[r]) / 3.0) * FULLNESS[r]
      const ample = bloom / Math.max(FULLNESS[r], 0.3)
      const size = SIZE[r] * (0.004 + 0.6 * swell + 0.396 * ample)
      const hand = smooth(10.9, 12.9, t)

      const tipPtr = (r * STEM_NU + STEM_NU - 1) * 3
      const prevPtr = (r * STEM_NU + STEM_NU - 9) * 3
      const climb = unit3(
        paths[tipPtr] - paths[prevPtr],
        paths[tipPtr + 1] - paths[prevPtr + 1],
        paths[tipPtr + 2] - paths[prevPtr + 2] + 1e-6,
      )
      const fWeight = 0.75 * smooth(6.0, 10.5, t)
      const loose = unit3(climb[0], climb[1], climb[2] + fWeight)
      const look = unit3(
        lerp(loose[0], PLAN.dome[r][0], hand),
        lerp(loose[1], PLAN.dome[r][1], hand),
        lerp(loose[2], PLAN.dome[r][2], hand),
      )

      const side = unit3(
        look[1] * 1.0 - look[2] * 0.15,
        look[2] * 0.05 - look[0] * 1.0,
        look[0] * 0.15 - look[1] * 0.05,
      )
      const upR: RGB = [
        side[1] * look[2] - side[2] * look[1],
        side[2] * look[0] - side[0] * look[2],
        side[0] * look[1] - side[1] * look[0],
      ]

      const cIdx = colourIndices[r]
      const outArr = buckets[cIdx]
      const baseOff = bucketCursor[cIdx] * PETALS_PER_ROSE * PETAL_S * PETAL_V * 3
      bucketCursor[cIdx] += 1

      for (let p = 0; p < PETALS_PER_ROSE; p++) {
        const k = p / (PETALS_PER_ROSE - 1)
        const opening = smooth(0.0, 0.55, bloom - 0.45 * (1 - k))
        const lean = lerp(0.02, 0.98, Math.pow(k, 1.5)) * lerp(0.16, 1.0, opening)
        const cupExp = lerp(15.0, 4.6, Math.pow(k, 0.8))

        for (let si = 0; si < PETAL_S; si++) {
          const s = sVals[si]
          const step = (lerp(0.98, 1.06, k) / PETAL_V) * (1 - 0.34 * Math.pow(Math.abs(s), 2.8))
          const around = GOLDEN * p + SPIN[r] + s * lerp(1.75, 0.86, Math.pow(k, 0.7))
          const sinA = Math.sin(around)
          const cosA = Math.cos(around)
          let radAcc = 0
          let hAcc = 0

          for (let vi = 0; vi < PETAL_V; vi++) {
            const v = vVals[vi]
            const cup = 1.45 * Math.exp(-v * cupExp)
            const curl = smooth(0.55, 1.0, v) * lerp(0.1, 1.75, k) * opening * (0.55 + 0.75 * s * s)
            const shut = 0.62 * smooth(0.25, 1.0, v) * Math.sqrt(k) * (1 - opening)
            const angle = lean + (1 - lean / 1.6) * cup + curl - shut
            radAcc += Math.sin(angle) * step
            hAcc += Math.cos(angle) * step
            const wave = Math.sin(5 * s + 9 * k + 0.9 * t + SPIN[r]) * Math.pow(v, 3) * k
            const radius =
              radAcc * (1 + 0.07 * s) +
              0.026 * wave * bloom +
              0.12 * k * smooth(0, 0.3, v) * (1 - opening)
            const height = hAcc + 0.034 * wave * bloom - 0.1 * k

            const lx = radius * sinA * size
            const ly = height * size
            const lz = radius * cosA * size
            const ptr = baseOff + ((p * PETAL_S + si) * PETAL_V + vi) * 3
            outArr[ptr] = lx * side[0] + ly * look[0] + lz * upR[0] + paths[tipPtr]
            outArr[ptr + 1] = lx * side[1] + ly * look[1] + lz * upR[1] + paths[tipPtr + 1]
            outArr[ptr + 2] = lx * side[2] + ly * look[2] + lz * upR[2] + paths[tipPtr + 2]
          }
        }
      }

      // Sepals
      for (let sp = 0; sp < 5; sp++) {
        const a = (sp * 2 * Math.PI) / 5 + SPIN[r]
        const sinA = Math.sin(a)
        const cosA = Math.cos(a)
        for (let ui = 0; ui < 16; ui++) {
          const u = sepalU[ui]
          const wide = 0.17 * Math.pow(Math.sin(Math.PI * (0.16 + 0.84 * u)), 0.9)
          const rad = 0.05 + u * lerp(0.36, 0.56, bloom) * (1 - 0.35 * u * (1 - bloom))
          const y = -0.07 + 0.62 * u * (1 - bloom) - (0.1 * Math.sin(Math.PI * u) + 0.2 * u * u) * bloom
          for (let si = 0; si < 5; si++) {
            const s = sepalS[si]
            const lx = (rad * sinA + s * wide * cosA) * size
            const ly = y * size
            const lz = (rad * cosA - s * wide * sinA) * size
            const ptr = (((r * 5 + sp) * 16 + ui) * 5 + si) * 3
            sepalData[ptr] = lx * side[0] + ly * look[0] + lz * upR[0] + paths[tipPtr]
            sepalData[ptr + 1] = lx * side[1] + ly * look[1] + lz * upR[1] + paths[tipPtr + 1]
            sepalData[ptr + 2] = lx * side[2] + ly * look[2] + lz * upR[2] + paths[tipPtr + 2]
          }
        }
      }
    }

    const res: Record<string, SheetStack> = {
      sepals: { n: COUNT * 5, nu: 16, nv: 5, data: sepalData },
    }
    for (let c = 0; c < 4; c++) {
      res[COLOURS[c]] = {
        n: counts[c] * PETALS_PER_ROSE,
        nu: PETAL_S,
        nv: PETAL_V,
        data: buckets[c],
      }
    }
    return res
  }

  const buildPose = (t: number): Record<string, SheetStack> => {
    const { stack: stems, paths } = growStems(t)
    const roses = arrangeRoses(t, paths)
    const ribbon = tieRibbon(t)
    return {
      ...roses,
      stems,
      leaves: generateLeaves(t, paths),
      paper: wrapPaper(t),
      ...ribbon,
      loose: makeLoose(t),
      soil: makeSoil(t),
    }
  }

  const restPose = buildPose(15.0)
  const shapes: Record<string, [number, number, number]> = {}
  for (const [k, s] of Object.entries(restPose)) shapes[k] = [s.n, s.nu, s.nv]

  return {
    id: "bouquet",
    code: "OBJECT_06",
    title: "The Digital Bouquet",
    subtitle: "Light picks each character, . to @",
    motto: "Fifteen roses growing from soil, gathering at a waist, and tying with satin ribbon.",
    accentHex: "#fb7185",
    duration: 15.0,
    fov: 26.0,
    restTime: 15.0,
    formed: false,
    fill: 0.12,
    glow: 0.14,
    halo: 0.94,
    sparkle: 0.0,
    hollow: 0.45,
    swap: [0.62, -1.0],
    settle: [0.45, 0.8],
    driftFrom: 0,
    driftUntil: 0,
    driftShare: 0,
    lights: {
      key: [-0.4, 0.62, 0.95],
      keyGain: 0.98,
      ambient: 0.27,
      rim: 0.3,
      through: 0.34,
    },
    parts: [
      ...COLOURS.map((name) => ({
        name,
        material: name,
        glyph: 0.032,
        relief: 0.14,
        ramp: 1,
        even: true,
        lift: name === "crimson" ? 0.84 : 1.0,
      })),
      { name: "sepals", material: "leaf", glyph: 0.022, relief: 0.14, ramp: 1, even: true },
      { name: "stems", material: "stem", glyph: 0.022, relief: 0.16, ramp: 1, thin: true },
      { name: "leaves", material: "leaf", glyph: 0.026, relief: 0.15, ramp: 1, even: true },
      { name: "paper", material: "paper", glyph: 0.03, relief: 0.2, ramp: 1, even: true },
      { name: "belt", material: "ribbon", glyph: 0.022, relief: 0.22, ramp: 1, even: true },
      { name: "loops", material: "ribbon", glyph: 0.024, relief: 0.22, ramp: 1, even: true },
      { name: "tails", material: "ribbon", glyph: 0.023, relief: 0.22, ramp: 1, even: true },
      { name: "knot", material: "ribbon", glyph: 0.02, relief: 0.22, ramp: 1 },
      { name: "loose", material: "blush", glyph: 0.022, relief: 0.14, ramp: 1, even: true },
      { name: "soil", material: "soil", glyph: 0.038, relief: 0.1, ramp: 1, even: true },
    ],
    palette: {
      blush: [
        [0.24, 0.08, 0.14],
        [0.84, 0.42, 0.52],
        [1.0, 0.81, 0.84],
      ],
      pink: [
        [0.21, 0.03, 0.1],
        [0.7, 0.14, 0.34],
        [0.98, 0.5, 0.65],
      ],
      pearl: [
        [0.22, 0.13, 0.17],
        [0.82, 0.62, 0.66],
        [1.0, 0.97, 0.94],
      ],
      crimson: [
        [0.13, 0.0, 0.03],
        [0.38, 0.01, 0.06],
        [0.76, 0.08, 0.15],
      ],
      stem: [
        [0.04, 0.08, 0.06],
        [0.22, 0.38, 0.25],
        [0.62, 0.78, 0.58],
      ],
      leaf: [
        [0.03, 0.08, 0.06],
        [0.12, 0.32, 0.2],
        [0.48, 0.7, 0.5],
      ],
      paper: [
        [0.2, 0.11, 0.15],
        [0.64, 0.45, 0.5],
        [0.98, 0.87, 0.86],
      ],
      ribbon: [
        [0.13, 0.0, 0.03],
        [0.34, 0.02, 0.08],
        [0.78, 0.28, 0.34],
      ],
      soil: [
        [0.07, 0.04, 0.05],
        [0.2, 0.12, 0.12],
        [0.46, 0.32, 0.3],
      ],
    },
    chapter: {
      kind: "skills-contact",
      badge: "CHAPTER 06 // STACK & SIGNAL",
      title: "Fullstack Matrix & Direct Signal",
      subtitle: "Languages · Databases · Cloud · Direct Contact",
      highlights: [
        "C#, Python, Java · SQL Server 2022, MySQL, MongoDB · Azure & GCP",
        "Light-Ramp ASCII Engine: '.' in shade to '@' in full illumination",
        "Direct Mail Composer, GitHub, LinkedIn & LeetCode links",
      ],
    },
    cues() {
      return [
        {
          start: 0.0,
          fnName: "grow_stems(t)",
          status: "stems growing",
          codeLines: [
            "def grow_stems(t):",
            "  age = np.clip((t - SPROUT) / CLIMB, 0, 1)",
            "  path = assemble_bouquet(t, s)",
            "  return tubes(path, girth, 12, FRONT), path",
          ],
        },
        {
          start: 2.4,
          fnName: "generate_leaves(t, path)",
          status: "leaves unfolding",
          codeLines: [
            "def generate_leaves(t, path):",
            "  fold = np.radians(lerp(80, 24, open_))",
            "  blade = rib[:, None] + flat * side + lift * face[:, None]",
            "  return root + blade * size * k",
          ],
        },
        {
          start: 5.2,
          fnName: "create_rose_bud(t, path)",
          status: "rosebuds",
          codeLines: [
            "def create_rose_bud(t, path):",
            "  bloom = smooth(0, 1, (t - OPENING) / 3.0) * FULLNESS",
            "  look = unit(lerp(loose, DOME, hand))",
            "  return size, bloom, look",
          ],
        },
        {
          start: 7.4,
          fnName: "animate_rose_bloom(bloom, t)",
          status: "blooming",
          codeLines: [
            "def animate_rose_bloom(bloom, t):",
            "  around = GOLDEN * ORDER + SPIN + s * lerp(1.75, 0.86, k ** 0.7)",
            "  return np.stack([r * sin(around), h, r * cos(around)], -1)",
          ],
        },
        {
          start: 10.6,
          fnName: "wrap_paper(t)",
          status: "wrapping paper",
          codeLines: [
            "def wrap_paper(t):",
            "  pleat = np.sin(17 * turn + 3 * layer) + 0.5 * sin(31 * turn)",
            "  r = 0.115 + 0.98 * max(h, 0) ** 0.74",
            "  return sheet",
          ],
        },
        {
          start: 12.2,
          fnName: "tie_ribbon(t)",
          status: "tying the ribbon",
          codeLines: [
            "def tie_ribbon(t):",
            "  band = lerp(0.01, 1.0, smooth(12.0, 13.0, t))",
            "  pull = lerp(0.004, 1.0, smooth(12.7, 13.8, t))",
            "  return belt, *make_bow(pull, v, t)",
          ],
        },
      ]
    },
    pose(t: number) {
      return buildPose(t)
    },
    births() {
      const windows: Record<string, [number, number]> = {
        soil: [-0.3, 0.8],
        stems: [0.0, 2.2],
        leaves: [1.0, 3.0],
        sepals: [1.8, 3.5],
        blush: [2.4, 4.2],
        pink: [2.5, 4.3],
        pearl: [2.3, 4.1],
        crimson: [2.6, 4.4],
        paper: [10.8, 12.2],
        belt: [11.6, 12.6],
        loops: [12.1, 13.1],
        tails: [12.3, 13.3],
        knot: [12.0, 12.9],
        loose: [6.8, 9.5],
      }
      const out: Record<string, Float32Array> = {}
      for (const [k, [n, nu, nv]] of Object.entries(shapes)) {
        const [start, end] = windows[k] ?? [0, 2]
        const arr = new Float32Array(n * nu * nv)
        for (let s = 0; s < n; s++) {
          for (let i = 0; i < nu; i++) {
            const u = i / Math.max(nu - 1, 1)
            for (let j = 0; j < nv; j++) {
              const v = j / Math.max(nv - 1, 1)
              arr[(s * nu + i) * nv + j] = lerp(start, end, 0.65 * v + 0.35 * u)
            }
          }
        }
        out[k] = arr
      }
      return out
    },
    tones() {
      const out: Record<string, Float32Array> = {}
      const flat: Record<string, number> = { stems: 0.45, sepals: 0.45, loose: 0.45, knot: 0.4 }
      for (const [k, [n, nu, nv]] of Object.entries(shapes)) {
        out[k] = new Float32Array(n * nu * nv).fill(flat[k] ?? 0.3)
      }

      for (const name of COLOURS) {
        const [n, nu, nv] = shapes[name]
        const arr = new Float32Array(n * nu * nv)
        const base = name === "pearl" ? 0.5 : name === "blush" ? 0.26 : 0.08
        for (let r = 0; r < n; r++) {
          const pIdx = r % PETALS_PER_ROSE
          const k = pIdx / (PETALS_PER_ROSE - 1)
          for (let i = 0; i < nu; i++) {
            const s = -1 + (2 * i) / (nu - 1)
            const side = smooth(0.75, 1.0, Math.abs(s))
            for (let j = 0; j < nv; j++) {
              const v = j / (nv - 1)
              const lip = smooth(0.78, 1.0, v) + 0.4 * side
              const vein = 0.1 * Math.cos(9 * Math.PI * s) * smooth(1.0, 0.3, v)
              arr[(r * nu + i) * nv + j] = Math.min(1, Math.max(0, base + 0.42 * k * v + 0.5 * lip + vein))
            }
          }
        }
        out[name] = arr
      }

      const [ln, lnu, lnv] = shapes.leaves
      for (let s = 0; s < ln; s++) {
        for (let i = 0; i < lnu; i++) {
          for (let j = 0; j < lnv; j++) {
            const v = -1 + (2 * j) / (lnv - 1)
            out.leaves[(s * lnu + i) * lnv + j] += 0.45 * Math.exp(-Math.pow(v / 0.16, 2))
          }
        }
      }

      for (const rName of ["belt", "loops", "tails"]) {
        const [rn, rnu, rnv] = shapes[rName]
        for (let s = 0; s < rn; s++) {
          for (let i = 0; i < rnu; i++) {
            for (let j = 0; j < rnv; j++) {
              const v = -1 + (2 * j) / (rnv - 1)
              out[rName][(s * rnu + i) * rnv + j] += 0.55 * smooth(0.72, 0.95, Math.abs(v))
            }
          }
        }
      }

      const [pn, pnu, pnv] = shapes.paper
      for (let s = 0; s < pn; s++) {
        for (let i = 0; i < pnu; i++) {
          for (let j = 0; j < pnv; j++) {
            const v = -0.22 + (1.22 * j) / (pnv - 1)
            out.paper[(s * pnu + i) * pnv + j] += 0.15 + 0.5 * smooth(0.9, 1.0, v) - 0.4 * smooth(0.02, -0.05, v)
          }
        }
      }

      const rngSoil = mulberry32(2)
      for (let i = 0; i < out.soil.length; i++) {
        const r = rngSoil()
        out.soil[i] = r * r
      }
      return out
    },
    camera(t: number) {
      const tt = Math.min(15.0, Math.max(0.0, t))
      const y = CAM_Y(tt)
      const far = CAM_FAR(tt) * 0.92
      const turn = CAM_TURN(tt)
      const high = CAM_HIGH(tt)
      const way = unit3(Math.sin(turn), high, Math.cos(turn))
      return {
        eye: [way[0] * far, y + way[1] * far, way[2] * far],
        target: [0, y, 0],
        roll: 0,
      }
    },
    backdrop() {
      return [haze]
    },
  }
}
