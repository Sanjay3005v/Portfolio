import {
  TAU,
  ellipsoid,
  lerp,
  linspace,
  pchipInterpolator,
  rotateStackInPlace,
  smooth,
  stackSheets,
  translateStackInPlace,
  tube,
  unit3,
} from "../engine/geometry"
import type { Episode, SheetStack } from "../engine/types"

const NU = 72
const NV = 30
const ANTENNA_NU = 44
const ANTENNA_SIDES = 8

const FORE_DEG = [-14, 2, 18, 32, 43, 49, 56, 66]
const FORE_REACH = [0.84, 0.98, 1.1, 1.3, 1.58, 1.62, 1.44, 1.12]
const HIND_DEG = [-88, -76, -68, -63, -58, -46, -28, -8, 10]
const HIND_REACH = [0.6, 0.92, 1.22, 1.44, 1.2, 1.0, 1.02, 0.98, 0.84]

function buildWingShape(degrees: number[], reach: number[]): Float32Array {
  const rads = degrees.map((d) => (d * Math.PI) / 180)
  const curve = pchipInterpolator(rads, reach)
  const aVals = linspace(rads[0], rads[rads.length - 1], NU)
  const vVals = linspace(0.1, 1.0, NV)
  const out = new Float32Array(NU * NV * 3)

  for (let i = 0; i < NU; i++) {
    const a = aVals[i]
    const reachA = curve(a)
    const scallopBase = 0.018 * Math.abs(Math.sin(9 * a))
    const cosA = Math.cos(a)
    const sinA = Math.sin(a)
    for (let j = 0; j < NV; j++) {
      const v = vVals[j]
      const r = reachA * v - scallopBase * Math.pow(v, 6)
      const ptr = (i * NV + j) * 3
      out[ptr] = r * cosA
      out[ptr + 1] = r * sinA
      out[ptr + 2] = 0
    }
  }
  return out
}

const FORE_BASE = buildWingShape(FORE_DEG, FORE_REACH)
const HIND_BASE = buildWingShape(HIND_DEG, HIND_REACH)

function flapWing(
  baseWing: Float32Array,
  beat: number,
  lag: number,
  t: number,
  power: number,
  zOffset = 0,
): SheetStack {
  const data = new Float32Array(2 * NU * NV * 3)
  const phase = TAU * beat * t
  const rightOffset = NU * NV * 3

  for (let i = 0; i < NU; i++) {
    const leftI = NU - 1 - i
    for (let j = 0; j < NV; j++) {
      const src = (i * NV + j) * 3
      const x = baseWing[src]
      const y = baseWing[src + 1]
      const delay = lag * x + 0.1 * Math.abs(y)
      const stroke = Math.sin(phase - delay)
      const angle = 0.3 + power * (0.62 * stroke + 0.1)
      const bow = 0.1 * x * x * power * Math.cos(phase - delay)

      const rx = x * Math.cos(angle) + 0.05
      const ry = y
      const rz = x * Math.sin(angle) - bow + zOffset

      const rPtr = rightOffset + (i * NV + j) * 3
      data[rPtr] = rx
      data[rPtr + 1] = ry
      data[rPtr + 2] = rz

      const lPtr = (leftI * NV + j) * 3
      data[lPtr] = -rx
      data[lPtr + 1] = ry
      data[lPtr + 2] = rz
    }
  }
  return { n: 2, nu: NU, nv: NV, data }
}

function makeBody(): SheetStack {
  return stackSheets([
    ellipsoid([0, -0.42, 0.0], [0.066, 0.46, 0.066], 36, 22),
    ellipsoid([0, 0.1, 0.02], [0.098, 0.23, 0.095], 36, 22),
    ellipsoid([0, 0.38, 0.03], [0.074, 0.08, 0.074], 36, 22),
  ])
}

function makeAntennae(t: number): SheetStack {
  const uVals = linspace(0, 1, ANTENNA_NU)
  const rightPath = new Float32Array(ANTENNA_NU * 3)
  const leftPath = new Float32Array(ANTENNA_NU * 3)
  const thick = new Float32Array(ANTENNA_NU)

  for (let i = 0; i < ANTENNA_NU; i++) {
    const u = uVals[i]
    const wave = 0.03 * Math.sin(2.1 * t + 3 * u) * u
    const x = 0.03 + 0.42 * Math.pow(u, 1.4) + wave
    const y = 0.43 + 0.66 * u - 0.1 * u * u
    const z = 0.05 + 0.2 * u

    rightPath[i * 3] = x
    rightPath[i * 3 + 1] = y
    rightPath[i * 3 + 2] = z

    leftPath[i * 3] = -x
    leftPath[i * 3 + 1] = y
    leftPath[i * 3 + 2] = z

    thick[i] = 0.011 + 0.02 * smooth(0.86, 0.95, u)
  }

  return stackSheets([
    tube(leftPath, thick, ANTENNA_SIDES),
    tube(rightPath, thick, ANTENNA_SIDES),
  ])
}

function wingPattern(cells: number, spots: number, seed: number): Float32Array {
  const out = new Float32Array(NU * NV)
  const aVals = linspace(0, 1, NU)
  const vVals = linspace(0, 1, NV)
  for (let i = 0; i < NU; i++) {
    const a = aVals[i]
    for (let j = 0; j < NV; j++) {
      const v = vVals[j]
      const wobble = 0.1 * Math.sin(4 * v + seed)
      const vein = Math.abs(((a * cells + wobble) % 1) - 0.5)
      let tone = 0.62 - 0.55 * smooth(0.15, 0.75, v)
      const line = smooth(0.1, 0.03, vein) * smooth(0, 0.2, v)
      tone += 0.75 * line
      const margin = smooth(0.7, 0.78, v)
      tone = lerp(tone, -0.78, margin)
      const dot = Math.hypot((((a * spots) % 1) - 0.5) * 1.1, (v - 0.87) * 7.5)
      out[i * NV + j] = lerp(tone, 1.0, smooth(0.42, 0.3, dot))
    }
  }
  return out
}

export function createButterflyEpisode(): Episode {
  return {
    id: "butterfly",
    code: "OBJECT_02",
    title: "Swallowtail",
    subtitle: "Flies on its own source",
    motto: "Cyan wing scales, golden thorax, and sinusoidal stroke lag.",
    accentHex: "#38bdf8",
    duration: 15.0,
    fov: 26.0,
    restTime: 0.0,
    formed: false,
    fill: 0.13,
    glow: 0.24,
    halo: 0.95,
    sparkle: 1.0,
    hollow: 1.0,
    swap: [0.62, -1.0],
    settle: [0.45, 0.8],
    driftFrom: 8.8,
    driftUntil: 10.4,
    driftShare: 0.14,
    lights: {
      key: [-0.35, 0.75, 0.95],
      keyGain: 1.05,
      ambient: 0.42,
      rim: 0.55,
      through: 0.6,
    },
    parts: [
      { name: "fore", material: "wing", glyph: 0.03 },
      { name: "hind", material: "wing", glyph: 0.03 },
      { name: "body", material: "gold", glyph: 0.028 },
      { name: "antennae", material: "gold", glyph: 0.024, lift: 1.4 },
    ],
    palette: {
      wing: [
        [0.0, 0.07, 0.26],
        [0.0, 0.34, 1.0],
        [0.42, 0.93, 1.0],
      ],
      gold: [
        [0.22, 0.1, 0.0],
        [0.95, 0.55, 0.12],
        [1.0, 0.86, 0.52],
      ],
    },
    chapter: {
      kind: "ai",
      badge: "CHAPTER 02 // AI, RAG & AGENTS",
      title: "Multi-LLM & Agentic Intelligence",
      subtitle: "Anthropic Certified Claude Developer · Oracle AI Agent Studio",
      highlights: [
        "RAG Document Q&A with RBAC, citations & Multi-LLM Fallback Reliability",
        "Anthropic Certified Claude Developer — Foundation (2026)",
        "LangChain, OpenAI, Claude Code, Python & Vector Orchestration",
      ],
    },
    cues() {
      return [
        {
          start: 0.0,
          fnName: "make_body()",
          status: "building body",
          codeLines: [
            "def make_body():",
            "  return np.stack([",
            "    ellipsoid([0, -0.42, 0.00], [0.066, 0.46, 0.066]),",
            "    ellipsoid([0, 0.10, 0.02], [0.098, 0.23, 0.095])])",
          ],
        },
        {
          start: 1.0,
          fnName: "make_antennae(t)",
          status: "growing antennae",
          codeLines: [
            "def make_antennae(t):",
            "  wave = 0.03 * np.sin(2.1 * t + 3 * u) * u",
            "  thick = 0.011 + 0.020 * smooth(0.86, 0.95, u)",
            "  return np.stack([tube(path * [-1,1,1]), tube(path)])",
          ],
        },
        {
          start: 2.0,
          fnName: "wing_shape(outline)",
          status: "drawing wings",
          codeLines: [
            "def wing_shape(outline):",
            "  curve = PchipInterpolator(np.radians(degrees), reach)",
            "  scallop = 0.018 * np.abs(np.sin(9 * a)) * v ** 6",
            "  return np.stack([r * cos(a), r * sin(a), 0 * r], -1)",
          ],
        },
        {
          start: 3.8,
          fnName: "wing_pattern(cells, spots)",
          status: "painting scales",
          codeLines: [
            "def wing_pattern(cells, spots, seed):",
            "  vein = np.abs((a * cells + wobble) % 1 - 0.5)",
            "  tone = lerp(tone, -0.78, smooth(0.70, 0.78, v))",
            "  return lerp(tone, 1.0, smooth(0.42, 0.30, dot))",
          ],
        },
        {
          start: 5.4,
          fnName: "flap(wing, beat, lag, t)",
          status: "flapping",
          codeLines: [
            "def flap(wing, beat, lag, t, power):",
            "  stroke = np.sin(2 * np.pi * beat * t - delay)",
            "  bow = 0.10 * x ** 2 * power * np.cos(phase - delay)",
            "  return np.stack([left, right])",
          ],
        },
        {
          start: 8.6,
          fnName: "particles.drift(age)",
          status: "detaching glyphs",
          codeLines: [
            "def drift(age, home, normal, seed, t):",
            "  push = normal * (0.25 * a + 0.05 * a ** 2)",
            "  alpha = smooth(3.4, 1.2, age)",
            "  return home + push + rise + wind",
          ],
        },
      ]
    },
    pose(t: number) {
      const power = smooth(4.2, 6.4, t)
      const beat = 0.85
      const fore = flapWing(FORE_BASE, beat, 0.55, t, power, 0)
      const hind = flapWing(HIND_BASE, beat, 0.75, t - 0.05, power, -0.03)
      const body = makeBody()
      const antennae = makeAntennae(t)

      const bob = -0.09 * power * Math.sin(TAU * beat * t - 0.4)
      const roll = 0.1 * Math.sin(0.7 * t)
      const swayX = 0.05 * Math.sin(0.8 * t)

      const parts: Record<string, SheetStack> = { fore, hind, body, antennae }
      for (const stack of Object.values(parts)) {
        rotateStackInPlace(stack, "x", -0.42)
        rotateStackInPlace(stack, "z", roll - 0.12)
        translateStackInPlace(stack, swayX, bob, 0)
      }
      return parts
    },
    births() {
      const vVals = linspace(0, 1, NV)
      const aVals = linspace(0, 1, NU)
      const fore = new Float32Array(2 * NU * NV)
      const hind = new Float32Array(2 * NU * NV)
      const sideBias = [0.25, 0.0]

      for (let s = 0; s < 2; s++) {
        for (let i = 0; i < NU; i++) {
          const a = aVals[i]
          for (let j = 0; j < NV; j++) {
            const v = vVals[j]
            const idx = (s * NU + i) * NV + j
            fore[idx] = 1.3 + 2.6 * v + 0.5 * a + sideBias[s]
            hind[idx] = 1.9 + 2.6 * v + 0.5 * (1 - a) + sideBias[s]
          }
        }
      }

      const body = new Float32Array(3 * 36 * 22)
      const rows = linspace(0, 1, 22)
      const bodyOrder = [-0.9, -0.5, 0.0]
      for (let b = 0; b < 3; b++) {
        for (let i = 0; i < 36; i++) {
          for (let j = 0; j < 22; j++) {
            body[(b * 36 + i) * 22 + j] = bodyOrder[b] + 0.9 * rows[j]
          }
        }
      }

      const antennae = new Float32Array(2 * ANTENNA_NU * ANTENNA_SIDES)
      const uVals = linspace(0, 1, ANTENNA_NU)
      for (let s = 0; s < 2; s++) {
        for (let i = 0; i < ANTENNA_NU; i++) {
          const val = 0.7 + 0.9 * uVals[i]
          for (let j = 0; j < ANTENNA_SIDES; j++) {
            antennae[(s * ANTENNA_NU + i) * ANTENNA_SIDES + j] = val
          }
        }
      }
      return { fore, hind, body, antennae }
    },
    tones() {
      const foreRight = wingPattern(8, 9, 0)
      const hindRight = wingPattern(7, 8, 2)
      const fore = new Float32Array(2 * NU * NV)
      const hind = new Float32Array(2 * NU * NV)

      for (let i = 0; i < NU; i++) {
        const revI = NU - 1 - i
        for (let j = 0; j < NV; j++) {
          fore[i * NV + j] = foreRight[revI * NV + j]
          fore[NU * NV + i * NV + j] = foreRight[i * NV + j]
          hind[i * NV + j] = hindRight[revI * NV + j]
          hind[NU * NV + i * NV + j] = hindRight[i * NV + j]
        }
      }

      const body = new Float32Array(3 * 36 * 22)
      for (let b = 0; b < 3; b++) {
        for (let i = 0; i < 36; i++) {
          for (let j = 0; j < 22; j++) {
            body[(b * 36 + i) * 22 + j] = Math.sin((j / 21) * 40) * 0.5 + 0.4
          }
        }
      }

      const antennae = new Float32Array(2 * ANTENNA_NU * ANTENNA_SIDES).fill(0.7)
      return { fore, hind, body, antennae }
    },
    camera(t: number) {
      const turn = lerp(-0.5, 0.42, smooth(-1, 15.5, t))
      let dist = lerp(7.0, 11.6, smooth(0.6, 5.0, t))
      dist = lerp(dist, 11.9, smooth(9.0, 14.5, t))
      const way = unit3(Math.sin(turn), 0.1, Math.cos(turn))
      const aimY = 0.1
      return {
        eye: [way[0] * dist, aimY + way[1] * dist, way[2] * dist],
        target: [0, aimY, 0],
        roll: 0.05 * Math.sin(0.5 * t),
      }
    },
  }
}
