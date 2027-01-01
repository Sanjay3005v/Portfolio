import {
  TAU,
  clamp,
  lerp,
  linspace,
  rotateStackInPlace,
  smooth,
  stackSheets,
  translateStackInPlace,
  tube,
  unit3,
} from "../engine/geometry"
import type { Episode, RGB, SheetStack } from "../engine/types"

const MODULE = 0.036
const THICK = 0.05
const BEATS = 2.5

const WHEELS: Array<[number, number, number, number]> = [
  [30, 0.7, 0, 0],
  [18, 0.62, 1, 0],
  [12, 0.36, 1, 1],
  [22, 0.66, 2, 1],
  [12, 0.36, 2, 2],
  [20, 0.66, 3, 2],
]
const LAYERS = [-0.1, -0.02, 0.06]
const SPOKED = [0, 1, 3, 5]
const BALANCE: RGB = [0.33, 0.34, 0.13]

const GEAR_NU = 241
const GEAR_NV = 6
const LATHE_NU = 201
const LATHE_NV = 12
const STRAP_W = 28
const STRAP_D = 64

function polar(r: number, a: number, z: number): RGB {
  return [r * Math.sin(a), r * Math.cos(a), z]
}

function cutGear(teeth: number, bore: number, angleOffset: number, spot: RGB): SheetStack {
  const data = new Float32Array(2 * GEAR_NU * GEAR_NV * 3)
  const pitch = (teeth * MODULE) / 2
  const inner = bore * pitch
  const faceOffset = GEAR_NU * GEAR_NV * 3

  for (let i = 0; i < GEAR_NU; i++) {
    const a = (TAU * i) / (GEAR_NU - 1)
    const tooth = clamp(2.0 * Math.cos(teeth * a) - 0.62, -1, 1)
    const edge = pitch + MODULE * (0.88 * tooth - 0.06)
    const worldA = a - angleOffset // rotateZ(+angleOffset) around Z in polar clock coords

    const sinA = Math.sin(worldA)
    const cosA = Math.cos(worldA)

    for (let j = 0; j < GEAR_NV; j++) {
      const v = j / (GEAR_NV - 1)
      const rFace = lerp(inner, edge, v)
      const fPtr = (i * GEAR_NV + j) * 3
      data[fPtr] = rFace * sinA + spot[0]
      data[fPtr + 1] = rFace * cosA + spot[1]
      data[fPtr + 2] = THICK * 0.5 + spot[2]

      const wPtr = faceOffset + fPtr
      data[wPtr] = edge * sinA + spot[0]
      data[wPtr + 1] = edge * cosA + spot[1]
      data[wPtr + 2] = THICK * (0.5 - v) + spot[2]
    }
  }
  return { n: 2, nu: GEAR_NU, nv: GEAR_NV, data }
}

function placeArbors(): [number, number][] {
  const seconds: [number, number] = [0, 0]
  const reach = [(MODULE / 2) * (12 + 20), (MODULE / 2) * (12 + 22), (MODULE / 2) * (18 + 30)]
  const bearing = [200, 80, -45].map((d) => (d * Math.PI) / 180)
  const third: [number, number] = [
    seconds[0] + reach[0] * Math.sin(bearing[0]),
    seconds[1] + reach[0] * Math.cos(bearing[0]),
  ]
  const centre: [number, number] = [
    third[0] + reach[1] * Math.sin(bearing[1]),
    third[1] + reach[1] * Math.cos(bearing[1]),
  ]
  const barrel: [number, number] = [
    centre[0] + reach[2] * Math.sin(bearing[2]),
    centre[1] + reach[2] * Math.cos(bearing[2]),
  ]
  return [barrel, centre, third, seconds]
}

const ARBORS = placeArbors()

function meshAngle(
  angle: number,
  teeth: number,
  other: number,
  axis: [number, number],
  towards: [number, number],
): number {
  const dx = towards[0] - axis[0]
  const dy = towards[1] - axis[1]
  const line = Math.atan2(dx, dy)
  const phase = teeth * (line - angle) - Math.PI
  return line + Math.PI + phase / other
}

function gearAngles(turn: number): [number, number, number, number] {
  const [barrel, centre, third, seconds] = ARBORS
  const fourth = turn
  const c = meshAngle(fourth, 20, 12, seconds, third)
  const b = meshAngle(c, 22, 12, third, centre)
  const a = meshAngle(b, 18, 30, centre, barrel)
  return [a, b, c, fourth]
}

function tick(t: number): number {
  const beat = Math.max(t, 0) * BEATS
  return (Math.floor(beat) + smooth(0.0, 0.45, beat % 1)) / BEATS
}

function assembleWatch(t: number, height: number, start: number): number {
  const k = smooth(start, start + 1.15, t)
  const floatOff = 0.03 * Math.sin(1.3 * t + 5 * height)
  return (height + floatOff) * (1 - k)
}

function makeArm(start: number, end: number, width: number): SheetStack {
  const nu = 14
  const nv = 5
  const data = new Float32Array(nu * nv * 3)
  const yVals = linspace(start, end, nu)
  const wVals = linspace(1, -1, nv)
  for (let i = 0; i < nu; i++) {
    for (let j = 0; j < nv; j++) {
      const ptr = (i * nv + j) * 3
      data[ptr] = width * wVals[j]
      data[ptr + 1] = yVals[i]
      data[ptr + 2] = 0.02
    }
  }
  return { n: 1, nu, nv, data }
}

function makeDome(radius: number): SheetStack {
  const nu = 32
  const nv = 7
  const data = new Float32Array(nu * nv * 3)
  const vVals = linspace(1, 0, nv)
  for (let i = 0; i < nu; i++) {
    const a = (TAU * i) / (nu - 1)
    const sinA = Math.sin(a)
    const cosA = Math.cos(a)
    for (let j = 0; j < nv; j++) {
      const v = vVals[j]
      const r = radius * v
      const ptr = (i * nv + j) * 3
      data[ptr] = r * sinA
      data[ptr + 1] = r * cosA
      data[ptr + 2] = 0.03 + 0.5 * radius * (1 - v * v)
    }
  }
  return { n: 1, nu, nv, data }
}

function windSpring(t: number): SheetStack {
  const count = 240
  const swing = Math.sin(Math.PI * BEATS * t)
  const path = new Float32Array(count * 3)
  const maxA = 4.5 * TAU
  for (let i = 0; i < count; i++) {
    const frac = i / (count - 1)
    const a = frac * maxA
    let r = lerp(0.04, 0.165, frac)
    r *= 1 + 0.1 * swing * Math.sin(Math.PI * frac)
    const p = polar(r, a + 0.9 * swing, 0)
    path[i * 3] = p[0]
    path[i * 3 + 1] = p[1]
    path[i * 3 + 2] = p[2]
  }
  return tube(path, 0.0085, 6)
}

function lathe(
  profile: Array<[number, number]>,
  flutes = 0,
  depth = 0,
  nu = LATHE_NU,
): SheetStack {
  const fine = linspace(0, profile.length - 1, LATHE_NV)
  const rArr = new Float32Array(LATHE_NV)
  const zArr = new Float32Array(LATHE_NV)

  for (let j = 0; j < LATHE_NV; j++) {
    const f = fine[j]
    const idx = Math.min(Math.floor(f), profile.length - 2)
    const frac = f - idx
    rArr[j] = lerp(profile[idx][0], profile[idx + 1][0], frac)
    zArr[j] = lerp(profile[idx][1], profile[idx + 1][1], frac)
  }

  const data = new Float32Array(nu * LATHE_NV * 3)
  for (let i = 0; i < nu; i++) {
    const a = (TAU * i) / (nu - 1)
    const sinA = Math.sin(a)
    const cosA = Math.cos(a)
    const fOff = flutes ? depth * Math.cos(flutes * a) : 0
    for (let j = 0; j < LATHE_NV; j++) {
      const r = rArr[j] + fOff
      const ptr = (i * LATHE_NV + j) * 3
      data[ptr] = r * sinA
      data[ptr + 1] = r * cosA
      data[ptr + 2] = zArr[j]
    }
  }
  return { n: 1, nu, nv: LATHE_NV, data }
}

function baton(start: number, end: number, width: number, height: number, tip = 1.0, nu = 24): SheetStack {
  const nv = 7
  const data = new Float32Array(nu * nv * 3)
  const yVals = linspace(start, end, nu)
  const wVals = linspace(1, -1, nv)
  for (let i = 0; i < nu; i++) {
    const y = yVals[i]
    const taper = lerp(1.0, tip, smooth(0, end, y))
    for (let j = 0; j < nv; j++) {
      const w = wVals[j]
      const ptr = (i * nv + j) * 3
      data[ptr] = width * taper * w
      data[ptr + 1] = y
      data[ptr + 2] = height * (1 - Math.abs(w))
    }
  }
  return { n: 1, nu, nv, data }
}

function makeLugs(): SheetStack {
  const stacks: SheetStack[] = []
  const nu = 16
  const kVals = linspace(0, 1, nu)
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const path = new Float32Array(nu * 3)
      const rad = new Float32Array(nu)
      for (let i = 0; i < nu; i++) {
        const k = kVals[i]
        path[i * 3] = sx * (0.52 - 0.02 * k)
        path[i * 3 + 1] = sy * lerp(0.98, 1.36, k)
        path[i * 3 + 2] = 0.02 - 0.22 * k * k
        rad[i] = lerp(0.095, 0.055, k)
      }
      stacks.push(tube(path, rad, 12))
    }
  }
  return stackSheets(stacks)
}

function makeStrap(): SheetStack {
  const data = new Float32Array(2 * STRAP_W * STRAP_D * 3)
  const wVals = linspace(-1, 1, STRAP_W)
  const dVals = linspace(0, 3, STRAP_D)
  const lowerOffset = STRAP_W * STRAP_D * 3

  for (let i = 0; i < STRAP_W; i++) {
    const w = wVals[i]
    const w4 = 1 - Math.pow(w, 4)
    const revI = STRAP_W - 1 - i
    for (let j = 0; j < STRAP_D; j++) {
      const d = dVals[j]
      const width = lerp(0.43, 0.37, Math.min(d, 1))
      const x = width * w
      const y = 1.15 + 0.8 * d
      const z =
        -0.1 -
        0.42 * Math.pow(Math.min(d, 1), 1.8) +
        0.05 * w4 -
        0.756 * Math.max(d - 1, 0)

      const uPtr = (i * STRAP_D + j) * 3
      data[uPtr] = x
      data[uPtr + 1] = y
      data[uPtr + 2] = z

      const lPtr = lowerOffset + (revI * STRAP_D + j) * 3
      data[lPtr] = x
      data[lPtr + 1] = -y
      data[lPtr + 2] = z
    }
  }
  return { n: 2, nu: STRAP_W, nv: STRAP_D, data }
}

const STATIC_LUGS = makeLugs()
const STATIC_STRAP = makeStrap()

function sweepBirths(
  n: number,
  nu: number,
  nv: number,
  starts: number[],
  alongU: number,
  alongV: number,
): Float32Array {
  const out = new Float32Array(n * nu * nv)
  for (let s = 0; s < n; s++) {
    const s0 = starts[Math.min(s, starts.length - 1)]
    for (let i = 0; i < nu; i++) {
      const u = i / Math.max(nu - 1, 1)
      for (let j = 0; j < nv; j++) {
        const v = j / Math.max(nv - 1, 1)
        out[(s * nu + i) * nv + j] = s0 + alongU * u + alongV * v
      }
    }
  }
  return out
}

export function createWatchEpisode(): Episode {
  return {
    id: "watch",
    code: "OBJECT_03",
    title: "Chronometer",
    subtitle: "Skeleton watch & working gear train",
    motto: "Meshed involute gears, oscillating balance wheel, and brushed gold reflections.",
    accentHex: "#f59e0b",
    duration: 15.0,
    fov: 26.0,
    restTime: 14.0,
    formed: false,
    fill: 0.14,
    glow: 0.22,
    halo: 0.95,
    sparkle: 1.0,
    hollow: 1.0,
    swap: [0.62, -1.0],
    settle: [0.45, 0.8],
    driftFrom: 11.0,
    driftUntil: 15.0,
    driftShare: 0.012,
    lights: {
      key: [-0.45, 0.8, 0.95],
      keyGain: 0.85,
      ambient: 0.34,
      rim: 0.55,
      through: 0.3,
    },
    parts: [
      { name: "plate", material: "bronze", glyph: 0.031, gloss: 0.35 },
      { name: "gears", material: "gold", glyph: 0.025, lift: 0.78, gloss: 0.6 },
      { name: "spokes", material: "gold", glyph: 0.025, lift: 0.7, gloss: 0.3 },
      { name: "hubs", material: "ivory", glyph: 0.024, gloss: 0.4 },
      { name: "balance", material: "gold", glyph: 0.023, lift: 1.2, gloss: 0.5 },
      { name: "spring", material: "ivory", glyph: 0.019, lift: 1.1 },
      { name: "dial", material: "enamel", glyph: 0.028, lift: 0.8, gloss: 0.55 },
      { name: "markers", material: "gold", glyph: 0.024, lift: 1.2, gloss: 0.4 },
      { name: "hands", material: "ivory", glyph: 0.024, lift: 1.9, gloss: 0.4 },
      { name: "case", material: "gold", glyph: 0.03, gloss: 0.6 },
      { name: "bezel", material: "gold", glyph: 0.028, gloss: 0.8 },
      { name: "lugs", material: "gold", glyph: 0.029, gloss: 0.4 },
      { name: "crown", material: "gold", glyph: 0.026, gloss: 0.4 },
      { name: "strap", material: "leather", glyph: 0.032, lift: 0.85 },
    ],
    palette: {
      gold: [
        [0.17, 0.075, 0.01],
        [0.93, 0.53, 0.13],
        [1.0, 0.84, 0.47],
      ],
      ivory: [
        [0.15, 0.11, 0.075],
        [0.8, 0.7, 0.55],
        [1.0, 0.95, 0.84],
      ],
      enamel: [
        [0.12, 0.09, 0.055],
        [0.58, 0.48, 0.33],
        [1.0, 0.9, 0.71],
      ],
      bronze: [
        [0.06, 0.035, 0.015],
        [0.34, 0.22, 0.11],
        [0.62, 0.46, 0.28],
      ],
      leather: [
        [0.07, 0.045, 0.03],
        [0.34, 0.25, 0.17],
        [1.0, 0.93, 0.8],
      ],
    },
    chapter: {
      kind: "flagship",
      badge: "CHAPTER 03 // FLAGSHIP ARCHITECTURE",
      title: "Pet Insurance Quote Management System",
      subtitle: ".NET 10.0 · Clean Architecture · EF Core · Angular 22",
      highlights: [
        "Layered Clean Architecture + Repository Pattern + 21 NUnit/Moq Tests",
        "Dynamic Risk Premium Engine, JWT + BCrypt Auth, ClosedXML Batch Import/Export",
        "Scalar OpenAPI / Swagger Docs + Interactive System Architecture Blueprint",
      ],
    },
    cues() {
      return [
        {
          start: 0.0,
          fnName: "cut_gear(teeth, bore)",
          status: "cutting gears",
          codeLines: [
            "def cut_gear(teeth, bore):",
            "  tooth = np.clip(2.0 * np.cos(teeth * a) - 0.62, -1, 1)",
            "  edge = pitch + MODULE * (0.88 * tooth - 0.06)",
            "  return np.stack([face, wall])",
          ],
        },
        {
          start: 2.0,
          fnName: "gear_angles(turn)",
          status: "meshing teeth",
          codeLines: [
            "def gear_angles(turn):",
            "  c = mesh(fourth, 20, 12, seconds, third)",
            "  b = mesh(c, 22, 12, third, centre)",
            "  a = mesh(b, 18, 30, centre, barrel)",
          ],
        },
        {
          start: 3.9,
          fnName: "wind_spring(t)",
          status: "winding spring",
          codeLines: [
            "def wind_spring(t):",
            "  swing = np.sin(np.pi * BEATS * t)",
            "  r = lerp(0.040, 0.165, a / a[-1]) * (1 + 0.1 * swing)",
            "  return tube(polar(r, a + 0.9 * swing, 0.0), 0.0085)",
          ],
        },
        {
          start: 5.2,
          fnName: "lathe(profile, flutes)",
          status: "turning case",
          codeLines: [
            "def lathe(profile, flutes=0, depth=0.0):",
            "  a = np.linspace(0, TAU, nu)[:, None]",
            "  return polar(r + depth * np.cos(flutes * a), a, z)",
          ],
        },
        {
          start: 6.6,
          fnName: "assemble_watch(t)",
          status: "assembling",
          codeLines: [
            "def assemble_watch(t, height, start):",
            "  k = smooth(start, start + 1.15, t)",
            "  float_ = 0.03 * np.sin(1.3 * t + 5 * height)",
            "  return (height + float_) * (1 - k)",
          ],
        },
        {
          start: 8.6,
          fnName: "set_hands(t)",
          status: "setting the time",
          codeLines: [
            "def set_hands(t):",
            "  minutes = lerp(610 - 190, 610, smooth(8.6, 12.0, t))",
            "  second = rotate(baton(...), 'z', -(22 + tick(t)) / 60 * TAU)",
          ],
        },
        {
          start: 11.0,
          fnName: "Watch.pose(t)",
          status: "running",
          codeLines: [
            "def pose(self, t):",
            "  turn = 0.45 * tick(t)",
            "  parts = self.movement(gear_angles(turn), t)",
            "  return rotate_assembly(parts, tilt, yaw)",
          ],
        },
      ]
    },
    pose(t: number) {
      const turn = 0.45 * tick(t)
      const angles = gearAngles(turn)
      const rise = [
        assembleWatch(t, -0.66, 6.6),
        assembleWatch(t, -0.28, 6.9),
        assembleWatch(t, 0.1, 7.2),
      ]

      const gearStacks: SheetStack[] = []
      const spokeStacks: SheetStack[] = []
      const hubStacks: SheetStack[] = []

      for (let i = 0; i < WHEELS.length; i++) {
        const [teeth, bore, arbor, layer] = WHEELS[i]
        const spot: RGB = [ARBORS[arbor][0], ARBORS[arbor][1], LAYERS[layer] + rise[layer]]
        const gAngle = -angles[arbor]
        gearStacks.push(cutGear(teeth, bore, gAngle, spot))

        if (SPOKED.includes(i)) {
          const pitch = (teeth * MODULE) / 2
          for (let k = 0; k < 5; k++) {
            const arm = makeArm(0.16 * pitch, bore * pitch, 0.085 * pitch)
            rotateStackInPlace(arm, "z", gAngle + (k * TAU) / 5)
            translateStackInPlace(arm, spot[0], spot[1], spot[2])
            spokeStacks.push(arm)
          }
          const hub = makeDome(0.2 * pitch)
          translateStackInPlace(hub, spot[0], spot[1], spot[2])
          hubStacks.push(hub)
        }
      }

      const swing = 1.9 * Math.sin(Math.PI * BEATS * t)
      const balSpot: RGB = [BALANCE[0], BALANCE[1], BALANCE[2] + assembleWatch(t, 0.42, 7.5)]
      for (let k = 0; k < 2; k++) {
        const arm = makeArm(0.03, 0.22, 0.02)
        rotateStackInPlace(arm, "z", swing + k * Math.PI)
        translateStackInPlace(arm, balSpot[0], balSpot[1], balSpot[2])
        spokeStacks.push(arm)
      }
      const balHub = makeDome(0.045)
      translateStackInPlace(balHub, balSpot[0], balSpot[1], balSpot[2])
      hubStacks.push(balHub)

      const capZ = 0.32 + assembleWatch(t, 1.12, 8.1)
      const capHub = makeDome(0.055)
      translateStackInPlace(capHub, 0, 0, capZ)
      hubStacks.push(capHub)

      const ringPath = new Float32Array(120 * 3)
      for (let i = 0; i < 120; i++) {
        const a = (TAU * i) / 119 - swing
        const p = polar(0.228, a, 0)
        ringPath[i * 3] = p[0]
        ringPath[i * 3 + 1] = p[1]
        ringPath[i * 3 + 2] = p[2]
      }
      const balance = tube(ringPath, 0.024, 10)
      translateStackInPlace(balance, balSpot[0], balSpot[1], balSpot[2])

      const spring = windSpring(t)
      translateStackInPlace(spring, balSpot[0], balSpot[1], balSpot[2] + 0.03)

      const low = assembleWatch(t, -1.02, 6.6)
      const plate = lathe([
        [0.03, -0.17],
        [1.05, -0.17],
      ])
      translateStackInPlace(plate, 0, 0, low)

      const housingCase = lathe([
        [1.05, -0.25],
        [1.14, -0.2],
        [1.17, -0.04],
        [1.16, 0.12],
        [1.12, 0.2],
      ])
      translateStackInPlace(housingCase, 0, 0, low)

      const up = assembleWatch(t, 0.8, 7.8)
      const dial = lathe([
        [0.74, 0.21],
        [1.06, 0.21],
      ])
      translateStackInPlace(dial, 0, 0, up)

      const markerStacks: SheetStack[] = []
      for (let k = 0; k < 11; k++) {
        const bar = baton(0.79, 0.93, 0.026, 0.035, 1.0, 12)
        rotateStackInPlace(bar, "z", (-(k + 1) * TAU) / 12)
        translateStackInPlace(bar, 0, 0, 0.215 + up)
        markerStacks.push(bar)
      }
      for (const xOff of [-0.034, 0.034]) {
        const twin = baton(0.79, 0.93, 0.022, 0.035, 1.0, 12)
        translateStackInPlace(twin, xOff, 0, 0.215 + up)
        markerStacks.push(twin)
      }

      const high = assembleWatch(t, 1.12, 8.1)
      const ease = smooth(8.6, 12.0, t)
      const minutes = lerp(610 - 190, 610, ease)
      const hourHand = baton(-0.12, 0.56, 0.062, 0.03, 0.25, 24)
      rotateStackInPlace(hourHand, "z", (-minutes / 720) * TAU)
      translateStackInPlace(hourHand, 0, 0, 0.25 + high)

      const minHand = baton(-0.14, 0.86, 0.05, 0.03, 0.22, 24)
      rotateStackInPlace(minHand, "z", (-minutes / 60) * TAU)
      translateStackInPlace(minHand, 0, 0, 0.285 + high)

      const secHand = baton(-0.26, 0.92, 0.013, 0.016, 1.0, 24)
      rotateStackInPlace(secHand, "z", (-(22 + tick(t)) / 60) * TAU)
      translateStackInPlace(secHand, 0, 0, 0.325 + high)

      const top = assembleWatch(t, 1.42, 8.4)
      const bezel = lathe([
        [1.18, 0.17],
        [1.17, 0.25],
        [1.11, 0.31],
        [1.05, 0.29],
        [1.03, 0.22],
      ])
      translateStackInPlace(bezel, 0, 0, top)

      const stem = assembleWatch(t, 0.6, 8.7)
      const crown = lathe(
        [
          [0.05, 0],
          [0.105, 0.01],
          [0.11, 0.07],
          [0.105, 0.13],
          [0.01, 0.15],
        ],
        20,
        0.006,
        96,
      )
      rotateStackInPlace(crown, "y", Math.PI / 2)
      translateStackInPlace(crown, 1.18 + stem, 0, -0.02 + low)

      const lugs: SheetStack = {
        n: STATIC_LUGS.n,
        nu: STATIC_LUGS.nu,
        nv: STATIC_LUGS.nv,
        data: new Float32Array(STATIC_LUGS.data),
      }
      translateStackInPlace(lugs, 0, 0, low)

      const strap: SheetStack = {
        n: STATIC_STRAP.n,
        nu: STATIC_STRAP.nu,
        nv: STATIC_STRAP.nv,
        data: new Float32Array(STATIC_STRAP.data),
      }

      const parts: Record<string, SheetStack> = {
        plate,
        gears: stackSheets(gearStacks),
        spokes: stackSheets(spokeStacks),
        hubs: stackSheets(hubStacks),
        balance,
        spring,
        dial,
        markers: stackSheets(markerStacks),
        hands: stackSheets([hourHand, minHand, secHand]),
        case: housingCase,
        bezel,
        lugs,
        crown,
        strap,
      }

      const tilt = lerp(-1.02, -0.16, smooth(7.2, 11.6, t))
      const yaw = lerp(-0.42, 0.13, smooth(1.0, 14.0, t))
      const zSpin = yaw * smooth(12.0, 7.0, t)

      for (const stack of Object.values(parts)) {
        rotateStackInPlace(stack, "z", zSpin)
        rotateStackInPlace(stack, "x", tilt)
        rotateStackInPlace(stack, "y", yaw)
      }
      return parts
    },
    births() {
      const order = [-1.3, -0.1, 0.9, 1.0, 1.8, 1.9]
      const gearStarts: number[] = []
      for (const o of order) gearStarts.push(o, o)
      const arms: number[] = []
      for (const idx of SPOKED) {
        for (let k = 0; k < 5; k++) arms.push(order[idx] + 0.5)
      }
      arms.push(3.4, 3.4)
      const hubStarts = [...SPOKED.map((idx) => order[idx] + 0.4), 3.3, 5.9]

      const strap = new Float32Array(2 * STRAP_W * STRAP_D)
      for (let i = 0; i < STRAP_W; i++) {
        const u = i / (STRAP_W - 1)
        for (let j = 0; j < STRAP_D; j++) {
          const v = j / (STRAP_D - 1)
          strap[i * STRAP_D + j] = 8.6 + 0.1 * u + 2.6 * v
          strap[STRAP_W * STRAP_D + i * STRAP_D + j] = 8.6 + 0.1 * u + 2.6 * (1 - v)
        }
      }

      return {
        plate: sweepBirths(1, LATHE_NU, LATHE_NV, [2.6], 0.5, 1.0),
        gears: sweepBirths(12, GEAR_NU, GEAR_NV, gearStarts, 0.9, 0.3),
        spokes: sweepBirths(22, 14, 5, arms, 0.5, 0.1),
        hubs: sweepBirths(6, 32, 7, hubStarts, 0.3, 0.2),
        balance: sweepBirths(1, 120, 10, [3.2], 0.9, 0.1),
        spring: sweepBirths(1, 240, 6, [3.7], 1.3, 0.0),
        dial: sweepBirths(1, LATHE_NU, LATHE_NV, [4.3], 1.1, 0.2),
        markers: sweepBirths(
          13,
          12,
          7,
          Array.from({ length: 13 }, (_, k) => 4.9 + 0.08 * k),
          0.2,
          0.1,
        ),
        hands: sweepBirths(3, 24, 7, [5.2, 5.5, 5.8], 0.6, 0.1),
        case: sweepBirths(1, LATHE_NU, LATHE_NV, [4.6], 1.0, 0.4),
        bezel: sweepBirths(1, LATHE_NU, LATHE_NV, [5.4], 1.0, 0.3),
        lugs: sweepBirths(4, 16, 12, [5.6], 0.6, 0.1),
        crown: sweepBirths(1, 96, LATHE_NV, [5.9], 0.4, 0.3),
        strap,
      }
    },
    tones() {
      const plate = new Float32Array(LATHE_NU * LATHE_NV)
      const dial = new Float32Array(LATHE_NU * LATHE_NV)
      const bezel = new Float32Array(LATHE_NU * LATHE_NV)

      for (let i = 0; i < LATHE_NU; i++) {
        const n = i / (LATHE_NU - 1)
        const minute = Math.abs(((n * 60 + 0.5) % 1) - 0.5)
        const flute = 0.5 + 0.5 * Math.sign(Math.sin(n * TAU * 60))
        for (let j = 0; j < LATHE_NV; j++) {
          const v = j / (LATHE_NV - 1)
          const track = smooth(0.2, 0.1, minute) * smooth(0.66, 0.72, v)
          dial[i * LATHE_NV + j] = lerp(0.35 + 0.4 * v, -0.8, track)
          plate[i * LATHE_NV + j] = 0.35 + 0.35 * Math.sin(n * TAU * 9 + 6 * v)
          bezel[i * LATHE_NV + j] = 0.15 + 0.7 * flute
        }
      }

      const strap = new Float32Array(2 * STRAP_W * STRAP_D)
      for (let i = 0; i < STRAP_W; i++) {
        const w = Math.abs(-1 + (2 * i) / (STRAP_W - 1))
        const revI = STRAP_W - 1 - i
        const seam = smooth(0.09, 0.05, Math.abs(w - 0.8))
        for (let j = 0; j < STRAP_D; j++) {
          const d = (3 * j) / (STRAP_D - 1)
          const stitch = seam * ((d * 14) % 1 < 0.62 ? 1 : 0)
          const val = 0.15 + 0.85 * stitch
          strap[i * STRAP_D + j] = val
          strap[STRAP_W * STRAP_D + revI * STRAP_D + j] = val
        }
      }

      const gearBase = [0.15, 0.55, 0.95, 0.35, 0.95, 0.7]
      const gears = new Float32Array(12 * GEAR_NU * GEAR_NV)
      for (let g = 0; g < 12; g++) {
        const baseVal = gearBase[Math.floor(g / 2)]
        for (let i = 0; i < GEAR_NU; i++) {
          for (let j = 0; j < GEAR_NV; j++) {
            gears[(g * GEAR_NU + i) * GEAR_NV + j] = clamp(
              baseVal + 0.35 * (j / (GEAR_NV - 1)),
              0,
              1,
            )
          }
        }
      }

      return {
        plate,
        gears,
        spokes: new Float32Array(22 * 14 * 5).fill(0.45),
        hubs: new Float32Array(6 * 32 * 7).fill(0.8),
        balance: new Float32Array(120 * 10).fill(0.8),
        spring: new Float32Array(240 * 6).fill(0.9),
        dial,
        markers: new Float32Array(13 * 12 * 7).fill(0.8),
        hands: new Float32Array(3 * 24 * 7).fill(0.9),
        case: new Float32Array(LATHE_NU * LATHE_NV).fill(0.25),
        bezel,
        lugs: new Float32Array(4 * 16 * 12).fill(0.3),
        crown: new Float32Array(96 * LATHE_NV).fill(0.5),
        strap,
      }
    },
    camera(t: number) {
      let dist = lerp(5.6, 13.2, smooth(0.2, 5.4, t))
      dist = lerp(dist, 11.6, smooth(8.0, 13.0, t))
      let aimY = lerp(-0.45, 0.1, smooth(0.5, 5.0, t))
      aimY = lerp(aimY, 0.0, smooth(7.0, 10.0, t))
      const way = unit3(0.05 * Math.sin(0.5 * t), 0.06, 1.0)
      return {
        eye: [way[0] * dist, aimY + way[1] * dist, way[2] * dist],
        target: [0, aimY, 0],
        roll: 0,
      }
    },
  }
}
