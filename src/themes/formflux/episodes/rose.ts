import { GOLDEN, clamp, lerp, linspace, smooth, tube, unit3 } from "../engine/geometry"
import type { Episode, SheetStack } from "../engine/types"

const PETALS = 34
const S_COUNT = 34
const V_COUNT = 26
const STEM_NU = 68
const STEM_SIDES = 14
const LEAF_NU = 48
const LEAF_NV = 18
const SEPAL_NU = 22
const SEPAL_NV = 9

function growPetals(bloom: number, t: number): SheetStack {
  const data = new Float32Array(PETALS * S_COUNT * V_COUNT * 3)
  const sVals = linspace(-1, 1, S_COUNT)
  const vVals = linspace(0, 1, V_COUNT)
  const stepBase = 1 / V_COUNT

  for (let p = 0; p < PETALS; p++) {
    const k = p / (PETALS - 1)
    const opening = smooth(0.0, 0.55, bloom - 0.45 * (1 - k))
    const lean = lerp(0.02, 0.98, Math.pow(k, 1.5)) * lerp(0.2, 1.0, opening)
    const cupExp = lerp(15.0, 4.6, Math.pow(k, 0.8))
    const turn = p * GOLDEN
    const spread = lerp(1.75, 0.8, Math.pow(k, 0.7))

    for (let si = 0; si < S_COUNT; si++) {
      const s = sVals[si]
      const length = lerp(0.98, 1.06, k) * (1 - 0.34 * Math.pow(Math.abs(s), 2.8))
      const step = length * stepBase
      const azimuth = turn + s * spread
      const sinA = Math.sin(azimuth)
      const cosA = Math.cos(azimuth)

      let radAcc = 0
      let hAcc = 0

      for (let vi = 0; vi < V_COUNT; vi++) {
        const v = vVals[vi]
        const cup = 1.45 * Math.exp(-v * cupExp)
        const lip = smooth(0.55, 1.0, v) * lerp(0.1, 1.75, k) * opening * (0.55 + 0.75 * s * s)
        const shut = 0.62 * smooth(0.25, 1.0, v) * Math.sqrt(k) * (1 - opening)
        const angle = lean + (1 - lean / 1.6) * cup + lip - shut

        radAcc += Math.sin(angle) * step
        hAcc += Math.cos(angle) * step

        const ruffle = Math.sin(5 * s + 9 * k + 0.9 * t) * Math.pow(v, 3) * k
        const radius =
          radAcc * (1 + 0.07 * s) +
          0.022 * ruffle +
          0.2 * k * smooth(0, 0.3, v) * (1 - opening)
        const height = hAcc + 0.03 * ruffle - 0.1 * k

        const out = ((p * S_COUNT + si) * V_COUNT + vi) * 3
        data[out] = radius * sinA
        data[out + 1] = height
        data[out + 2] = radius * cosA
      }
    }
  }
  return { n: PETALS, nu: S_COUNT, nv: V_COUNT, data }
}

function growStem(t: number): SheetStack {
  const yVals = linspace(-1.95, 0.03, STEM_NU)
  const path = new Float32Array(STEM_NU * 3)
  const radius = new Float32Array(STEM_NU)
  for (let i = 0; i < STEM_NU; i++) {
    const y = yVals[i]
    path[i * 3] = 0.16 * Math.sin(1.1 * y) + 0.012 * Math.sin(0.8 * t) * y
    path[i * 3 + 1] = y
    path[i * 3 + 2] = 0.05 * Math.cos(1.4 * y) - 0.05
    radius[i] = 0.04 + 0.055 * smooth(-0.22, 0.03, y)
  }
  return tube(path, radius, STEM_SIDES)
}

function growLeaves(t: number): SheetStack {
  const blades: [number, number, number, number][] = [
    [-0.78, 1.3, 0.8, 0.5],
    [-1.1, -1.25, 0.88, 0.46],
    [-1.45, 0.7, 0.62, 0.62],
  ]
  const data = new Float32Array(blades.length * LEAF_NU * LEAF_NV * 3)
  const uVals = linspace(0, 1, LEAF_NU)
  const sVals = linspace(-1, 1, LEAF_NV)

  for (let b = 0; b < blades.length; b++) {
    const [y0, heading, size, lift] = blades[b]
    const sinH = Math.sin(heading)
    const cosH = Math.cos(heading)
    const stemBend = 0.16 * Math.sin(1.1 * y0)

    for (let ui = 0; ui < LEAF_NU; ui++) {
      const u = uVals[ui]
      const saw = Math.abs(((u * 11) % 1) - 0.5)
      const width = 0.27 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.75)), 0.85) * (1 + 0.1 * saw)
      const wave = 0.02 * Math.sin(1.3 * t + 4 * u)

      for (let si = 0; si < LEAF_NV; si++) {
        const s = sVals[si]
        const absS = Math.abs(s)
        const out = u + 0.05 * absS * (1 - u)
        const up =
          lift * Math.sin(1.9 * u) -
          0.62 * Math.pow(u, 2.6) +
          0.3 * width * absS +
          wave
        const side = s * width
        const ptr = ((b * LEAF_NU + ui) * LEAF_NV + si) * 3
        data[ptr] = size * (out * sinH + side * cosH) + stemBend
        data[ptr + 1] = y0 + size * up
        data[ptr + 2] = size * (out * cosH - side * sinH)
      }
    }
  }
  return { n: blades.length, nu: LEAF_NU, nv: LEAF_NV, data }
}

function growSepals(bloom: number): SheetStack {
  const count = 5
  const data = new Float32Array(count * SEPAL_NU * SEPAL_NV * 3)
  const uVals = linspace(0, 1, SEPAL_NU)
  const sVals = linspace(-1, 1, SEPAL_NV)

  for (let k = 0; k < count; k++) {
    const a = (k * 2 * Math.PI) / count + 0.3
    const sinA = Math.sin(a)
    const cosA = Math.cos(a)
    for (let ui = 0; ui < SEPAL_NU; ui++) {
      const u = uVals[ui]
      const width = 0.15 * Math.pow(Math.sin(Math.PI * (0.16 + 0.84 * u)), 0.9)
      const r = 0.06 + 0.5 * u * lerp(0.75, 1.0, bloom)
      const y = -0.08 - 0.1 * Math.sin(Math.PI * u) - 0.22 * u * u * bloom
      for (let si = 0; si < SEPAL_NV; si++) {
        const s = sVals[si]
        const ptr = ((k * SEPAL_NU + ui) * SEPAL_NV + si) * 3
        data[ptr] = r * sinA + s * width * cosA
        data[ptr + 1] = y
        data[ptr + 2] = r * cosA - s * width * sinA
      }
    }
  }
  return { n: count, nu: SEPAL_NU, nv: SEPAL_NV, data }
}

export function createRoseEpisode(): Episode {
  return {
    id: "rose",
    code: "OBJECT_01",
    title: "The Rose",
    subtitle: "Typed petal by petal from code",
    motto: "Every character you see is a real character of the code that draws it.",
    accentHex: "#ff4d88",
    duration: 15.0,
    fov: 26.0,
    restTime: 11.0,
    formed: false,
    fill: 0.2,
    glow: 0.22,
    halo: 0.95,
    sparkle: 1.0,
    hollow: 1.0,
    swap: [0.62, -1.0],
    settle: [0.45, 0.8],
    driftFrom: 8.0,
    driftUntil: 14.0,
    driftShare: 0.04,
    lights: {
      key: [-0.5, 0.95, 0.7],
      keyGain: 1.05,
      ambient: 0.42,
      rim: 0.55,
      through: 0.3,
    },
    parts: [
      { name: "petals", material: "petal", glyph: 0.032 },
      { name: "stem", material: "leaf", glyph: 0.031, lift: 1.5 },
      { name: "leaves", material: "leaf", glyph: 0.032 },
      { name: "sepals", material: "leaf", glyph: 0.028 },
    ],
    palette: {
      petal: [
        [0.3, 0.0, 0.09],
        [1.0, 0.02, 0.33],
        [1.0, 0.47, 0.75],
      ],
      leaf: [
        [0.0, 0.1, 0.07],
        [0.02, 0.3, 0.17],
        [0.16, 0.56, 0.36],
      ],
    },
    chapter: {
      kind: "profile",
      badge: "CHAPTER 01 // PROFILE & ETHOS",
      title: "Sanjay V — Engineering Identity",
      subtitle: "Fullstack .NET, React, Angular & AI Engineer",
      highlights: [
        "200-Day LeetCode Streak · 350+ Problems Solved",
        "2× 1st Place — Hexaware Mavericks Hackathon (2025 & 2026)",
        "C# .NET 10, Java, Python, TypeScript, React 19, Angular 22",
      ],
    },
    cues() {
      return [
        {
          start: 0.0,
          fnName: "grow_stem(t)",
          status: "growing stem",
          codeLines: [
            "def grow_stem(t):",
            "  bend = 0.16 * np.sin(1.1 * y) + 0.012 * np.sin(0.8 * t) * y",
            "  radius = 0.040 + 0.055 * smooth(-0.22, 0.03, y)",
            "  return tube(path, radius)[None]",
          ],
        },
        {
          start: 1.4,
          fnName: "grow_leaves(t)",
          status: "growing leaves",
          codeLines: [
            "def grow_leaves(t):",
            "  width = 0.27 * np.sin(np.pi * u ** 0.75) ** 0.85",
            "  up = lift * np.sin(1.9 * u) - 0.62 * u ** 2.6",
            "  return np.stack([x, y0 + size * up, z], -1)",
          ],
        },
        {
          start: 2.8,
          fnName: "grow_petals(bloom, t)",
          status: "forming petals",
          codeLines: [
            "def grow_petals(bloom, t):",
            "  opening = smooth(0.0, 0.55, bloom - 0.45 * (1 - k))",
            "  turn = np.arange(PETALS)[:, None, None] * GOLDEN",
            "  return np.stack([radius * sin(az), height, radius * cos(az)], -1)",
          ],
        },
        {
          start: 6.0,
          fnName: "sampling.lay_text(sheet)",
          status: "typesetting surface",
          codeLines: [
            "def lay_text(sheet, size, density, bend):",
            "  pack = density * (1 + 0.35 * smooth(2, 14, bend[:, j]))",
            "  u = np.interp(at, walk, grid_u)",
            "  return np.stack([u, v, scale, row])",
          ],
        },
        {
          start: 8.0,
          fnName: "Rose.pose(t)",
          status: "blooming",
          codeLines: [
            "def pose(self, t):",
            "  bloom = 0.16 + 0.84 * smooth(5.6, 11.4, t)",
            "  sway = 0.030 * np.sin(0.9 * t)",
            "  points[..., 0] += sway * smooth(-2.4, 0.6, points[..., 1])",
          ],
        },
        {
          start: 10.2,
          fnName: "particles.drift(age)",
          status: "releasing glyphs",
          codeLines: [
            "def drift(age, home, normal, seed, t):",
            "  push = normal * (0.25 * a + 0.05 * a ** 2)",
            "  wind = 0.10 * a * curl(home * 1.6 + seed * 3, 0.6 * t)",
            "  return home + push + rise + wind, alpha",
          ],
        },
      ]
    },
    pose(t: number) {
      const bloom = 0.16 + 0.84 * smooth(5.6, 11.4, t)
      const breath = 0.012 * Math.sin(1.6 * t)
      const sway = 0.03 * Math.sin(0.9 * t)
      const parts: Record<string, SheetStack> = {
        petals: growPetals(bloom + breath, t),
        stem: growStem(t),
        leaves: growLeaves(t),
        sepals: growSepals(bloom),
      }
      for (const stack of Object.values(parts)) {
        const d = stack.data
        for (let i = 0; i < d.length; i += 3) {
          const lever = smooth(-2.4, 0.6, d[i + 1])
          d[i] += sway * lever
        }
      }
      return parts
    },
    births() {
      const petals = new Float32Array(PETALS * S_COUNT * V_COUNT)
      const sVals = linspace(-1, 1, S_COUNT)
      const vVals = linspace(0, 1, V_COUNT)
      for (let p = 0; p < PETALS; p++) {
        const k = p / (PETALS - 1)
        const kTerm = 1.9 + 3.3 * Math.pow(k, 0.9)
        for (let si = 0; si < S_COUNT; si++) {
          const sTerm = 0.15 * Math.abs(sVals[si])
          for (let vi = 0; vi < V_COUNT; vi++) {
            petals[(p * S_COUNT + si) * V_COUNT + vi] = kTerm + 0.9 * vVals[vi] + sTerm
          }
        }
      }

      const stem = new Float32Array(STEM_NU * STEM_SIDES)
      const uVals = linspace(0, 1, STEM_NU)
      for (let i = 0; i < STEM_NU; i++) {
        const val = -1.1 + 1.7 * uVals[i]
        for (let j = 0; j < STEM_SIDES; j++) stem[i * STEM_SIDES + j] = val
      }

      const leaves = new Float32Array(3 * LEAF_NU * LEAF_NV)
      const wVals = linspace(0, 1, LEAF_NU)
      const leafStarts = [1.2, 0.9, 0.6]
      for (let b = 0; b < 3; b++) {
        for (let i = 0; i < LEAF_NU; i++) {
          const val = leafStarts[b] + 1.2 * wVals[i]
          for (let j = 0; j < LEAF_NV; j++) {
            leaves[(b * LEAF_NU + i) * LEAF_NV + j] = val
          }
        }
      }

      const sepals = new Float32Array(5 * SEPAL_NU * SEPAL_NV)
      const qVals = linspace(0, 1, SEPAL_NU)
      for (let k = 0; k < 5; k++) {
        for (let i = 0; i < SEPAL_NU; i++) {
          const val = 1.7 + 0.8 * qVals[i]
          for (let j = 0; j < SEPAL_NV; j++) {
            sepals[(k * SEPAL_NU + i) * SEPAL_NV + j] = val
          }
        }
      }

      return { petals, stem, leaves, sepals }
    },
    tones() {
      const petals = new Float32Array(PETALS * S_COUNT * V_COUNT)
      const sVals = linspace(-1, 1, S_COUNT)
      const vVals = linspace(0, 1, V_COUNT)
      for (let p = 0; p < PETALS; p++) {
        const k = p / (PETALS - 1)
        for (let si = 0; si < S_COUNT; si++) {
          const sRim = 0.5 * smooth(0.75, 1.0, Math.abs(sVals[si]))
          for (let vi = 0; vi < V_COUNT; vi++) {
            const v = vVals[vi]
            const rim = smooth(0.8, 1.0, v) + sRim
            petals[(p * S_COUNT + si) * V_COUNT + vi] = clamp(0.06 + 0.62 * k * v + 0.55 * rim, 0, 1)
          }
        }
      }

      const stem = new Float32Array(STEM_NU * STEM_SIDES).fill(0.25)

      const leaves = new Float32Array(3 * LEAF_NU * LEAF_NV)
      const edgeVals = linspace(-1, 1, LEAF_NV)
      for (let b = 0; b < 3; b++) {
        for (let i = 0; i < LEAF_NU; i++) {
          for (let j = 0; j < LEAF_NV; j++) {
            const e = Math.abs(edgeVals[j])
            const vein = smooth(0.12, 0.0, e) + 0.5 * smooth(0.8, 1.0, e)
            leaves[(b * LEAF_NU + i) * LEAF_NV + j] = clamp(0.15 + vein, 0, 1)
          }
        }
      }

      const sepals = new Float32Array(5 * SEPAL_NU * SEPAL_NV).fill(0.35)
      return { petals, stem, leaves, sepals }
    },
    camera(t: number) {
      const turn = -0.55 + 1.05 * smooth(-3, 16, t) + 0.1 * Math.sin(0.4 * t)
      const rise = lerp(0.12, 0.5, smooth(3.0, 11.0, t))
      let dist = lerp(8.6, 9.4, smooth(0.5, 4.5, t))
      dist = lerp(dist, 9.5, smooth(6.0, 12.5, t))
      let aimY = lerp(-0.7, -0.22, smooth(0.6, 3.2, t))
      aimY = lerp(aimY, -0.36, smooth(6.0, 12.0, t))
      const way = unit3(Math.sin(turn), Math.tan(rise), Math.cos(turn))
      return {
        eye: [way[0] * dist, aimY + way[1] * dist, way[2] * dist],
        target: [0, aimY, 0],
        roll: 0,
      }
    },
  }
}
