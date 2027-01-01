import {
  TAU,
  clamp,
  lerp,
  linspace,
  mulberry32,
  rotatePoint,
  smooth,
  tubes,
  unit3,
} from "../engine/geometry"
import type { Episode, RGB, SheetStack } from "../engine/types"

const GOLDEN = 2.39996
const ATTACHED = 0
const FALLING = 1
const LANDED = 2
const STEP = 1 / 30
const PREROLL = 1.8

// Tuned for crisp 60 FPS WebGL: children, nodes, reach, first fork, spread (rad), wander, sky pull
const FORKS: Array<[number, number, number, number, number, number, number]> = [
  [6, 14, 1.0, 0.48, 1.02, 0.07, 0.3],
  [4, 9, 0.54, 0.26, 0.82, 0.085, 0.16],
  [3, 6, 0.56, 0.22, 0.8, 0.1, 0.02],
  [2, 5, 0.58, 0.25, 0.8, 0.11, -0.12],
]

const SPRINGS: Array<[number, number, number]> = [
  [0.22, 0.5, 0.012],
  [0.3, 0.26, 0.2],
  [0.48, 0.22, 0.42],
  [0.8, 0.18, 0.62],
  [1.3, 0.15, 0.85],
]

const SIDES = [16, 10, 6, 5, 4]
const FLOWERS_PER_CLUSTER = 2
const PETALS_PER_FLOWER = 3
const PETAL_LEN = 0.068
const STARS = 200

interface BranchLevel {
  n: number
  nodes: number
  path: Float32Array
  moved: Float32Array
  radius: Float32Array
  relief?: Float32Array
  parent: Int32Array
  node: Int32Array
  heading: Float32Array
  tip: Float32Array
  across: Float32Array
  rate: Float32Array
  damping: number
  give: number
  angle: Float32Array
  speed: Float32Array
}

interface FlowerData {
  node: Int32Array
  flower: Int32Array
  offset: Float32Array
  across: Float32Array
  along: Float32Array
}

function gaussianRng(rng: () => number): number {
  const u1 = Math.max(1e-7, rng())
  const u2 = rng()
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(TAU * u2)
}

function makeTrunk(): BranchLevel {
  const nodes = 28
  const sides = SIDES[0]
  const path = new Float32Array(nodes * 3)
  const radius = new Float32Array(nodes)
  const relief = new Float32Array(nodes * sides)
  const sVals = linspace(0, 1, nodes)

  for (let i = 0; i < nodes; i++) {
    const s = sVals[i]
    path[i * 3] = 0.17 * Math.sin(4.4 * s) - 0.05 * s
    path[i * 3 + 1] = -0.1 + 1.55 * s
    path[i * 3 + 2] = 0.07 * Math.sin(2.6 * s + 0.6) - 0.04
    const g = lerp(0.15, 0.08, Math.pow(s, 0.8))
    radius[i] = g
    const root = Math.exp(-s / 0.11)
    for (let j = 0; j < sides; j++) {
      const a = (TAU * j) / (sides - 1)
      const turn = a + 0.9 * s
      const lobes = 0.55 + 0.45 * Math.sin(5 * turn) + 0.25 * Math.sin(3 * a + 1)
      const bark =
        0.05 * Math.sin(7 * turn + 5 * Math.sin(6 * s)) +
        0.035 * Math.sin(13 * turn - 9 * s)
      relief[i * sides + j] = g * (1 + bark + 1.55 * root * lobes)
    }
  }

  return {
    n: 1,
    nodes,
    path,
    moved: new Float32Array(path),
    radius,
    relief,
    parent: new Int32Array([0]),
    node: new Int32Array([0]),
    heading: new Float32Array(3),
    tip: new Float32Array(3),
    across: new Float32Array(3),
    rate: new Float32Array(1),
    damping: 0.5,
    give: 0.012,
    angle: new Float32Array(3),
    speed: new Float32Array(3),
  }
}

function forkLevel(
  rng: () => number,
  old: BranchLevel,
  count: number,
  nodes: number,
  reach: number,
  first: number,
  spread: number,
  wander: number,
  sky: number,
): BranchLevel {
  const nNew = old.n * count
  const path = new Float32Array(nNew * nodes * 3)
  const radius = new Float32Array(nNew * nodes)
  const parent = new Int32Array(nNew)
  const node = new Int32Array(nNew)

  const qVals = linspace(0, 1, nodes)
  const sTiles = linspace(first, 1, count)

  for (let pIdx = 0; pIdx < old.n; pIdx++) {
    let totalLen = 0
    for (let j = 0; j < old.nodes - 1; j++) {
      const a = (pIdx * old.nodes + j) * 3
      const b = (pIdx * old.nodes + j + 1) * 3
      totalLen += Math.hypot(
        old.path[b] - old.path[a],
        old.path[b + 1] - old.path[a + 1],
        old.path[b + 2] - old.path[a + 2],
      )
    }

    const randRef: RGB = [gaussianRng(rng), gaussianRng(rng), gaussianRng(rng)]

    for (let c = 0; c < count; c++) {
      const idx = pIdx * count + c
      const s = clamp(sTiles[c] + (rng() * 0.1 - 0.05), 0, 1)
      const nIdx = Math.round(s * (old.nodes - 1))
      parent[idx] = pIdx
      node[idx] = nIdx

      const nPrev = Math.max(0, nIdx - 1)
      const nNext = Math.min(old.nodes - 1, nIdx + 1)
      const aPtr = (pIdx * old.nodes + nPrev) * 3
      const bPtr = (pIdx * old.nodes + nNext) * 3
      const along = unit3(
        old.path[bPtr] - old.path[aPtr],
        old.path[bPtr + 1] - old.path[aPtr + 1],
        old.path[bPtr + 2] - old.path[aPtr + 2],
      )

      const side = unit3(
        along[1] * randRef[2] - along[2] * randRef[1],
        along[2] * randRef[0] - along[0] * randRef[2],
        along[0] * randRef[1] - along[1] * randRef[0],
      )
      const other: RGB = [
        along[1] * side[2] - along[2] * side[1],
        along[2] * side[0] - along[0] * side[2],
        along[0] * side[1] - along[1] * side[0],
      ]

      const turn = GOLDEN * idx + (rng() - 0.5)
      const ct = Math.cos(turn)
      const st = Math.sin(turn)
      const out: RGB = [
        ct * side[0] + st * other[0],
        ct * side[1] + st * other[1],
        ct * side[2] + st * other[2],
      ]

      const openA = spread * lerp(1.15, 0.45, s) * (0.8 + 0.4 * rng())
      const co = Math.cos(openA)
      const so = Math.sin(openA)
      const head0: RGB = [
        co * along[0] + so * out[0],
        co * along[1] + so * out[1],
        co * along[2] + so * out[2],
      ]

      const length = reach * totalLen * lerp(1.15, 0.62, s) * (0.75 + 0.45 * rng())
      const stepLen = length / Math.max(nodes - 1, 1)

      const rootPtr = (pIdx * old.nodes + nIdx) * 3
      const rx = old.path[rootPtr]
      const ry = old.path[rootPtr + 1]
      const rz = old.path[rootPtr + 2]
      const girth = 0.66 * old.radius[pIdx * old.nodes + nIdx]

      let dx = 0
      let dy = 0
      let dz = 0
      let accX = 0
      let accY = 0
      let accZ = 0

      for (let q = 0; q < nodes; q++) {
        dx += gaussianRng(rng) * wander
        dy += gaussianRng(rng) * wander
        dz += gaussianRng(rng) * wander
        const h = unit3(head0[0] + dx, head0[1] + dy + sky * qVals[q], head0[2] + dz)

        if (q > 0) {
          accX += h[0] * stepLen
          accY += h[1] * stepLen
          accZ += h[2] * stepLen
        }

        const outPtr = (idx * nodes + q) * 3
        path[outPtr] = rx + accX
        path[outPtr + 1] = ry + accY
        path[outPtr + 2] = rz + accZ
        radius[idx * nodes + q] = girth * lerp(1.0, 0.36, qVals[q])
      }
    }
  }

  return {
    n: nNew,
    nodes,
    path,
    moved: new Float32Array(path),
    radius,
    parent,
    node,
    heading: new Float32Array(nNew * 3),
    tip: new Float32Array(nNew * 3),
    across: new Float32Array(nNew * 3),
    rate: new Float32Array(nNew),
    damping: 0.2,
    give: 0.4,
    angle: new Float32Array(nNew * 3),
    speed: new Float32Array(nNew * 3),
  }
}

function generateTree(seed = 17): { levels: BranchLevel[]; flowers: FlowerData; totalPetals: number } {
  const rng = mulberry32(seed)
  const levels: BranchLevel[] = [makeTrunk()]
  for (const rule of FORKS) {
    levels.push(forkLevel(rng, levels[levels.length - 1], ...rule))
  }

  for (let l = 0; l < levels.length; l++) {
    const level = levels[l]
    const [hz, damp, give] = SPRINGS[l]
    level.damping = damp
    level.give = give
    for (let i = 0; i < level.n; i++) {
      const p0 = i * level.nodes * 3
      const p1 = (i * level.nodes + level.nodes - 1) * 3
      const h = unit3(
        level.path[p1] - level.path[p0],
        level.path[p1 + 1] - level.path[p0 + 1],
        level.path[p1 + 2] - level.path[p0 + 2],
      )
      level.heading[i * 3] = h[0]
      level.heading[i * 3 + 1] = h[1]
      level.heading[i * 3 + 2] = h[2]

      level.tip[i * 3] = level.path[p1]
      level.tip[i * 3 + 1] = level.path[p1 + 1]
      level.tip[i * 3 + 2] = level.path[p1 + 2]

      const side = unit3(
        h[1] * 0.93 - h[2] * 0.2,
        h[2] * 0.31 - h[0] * 0.93,
        h[0] * 0.2 - h[1] * 0.31,
      )
      level.across[i * 3] = side[0]
      level.across[i * 3 + 1] = side[1]
      level.across[i * 3 + 2] = side[2]

      const tempo = 0.75 + 0.55 * rng()
      level.rate[i] = TAU * hz * tempo
    }
  }

  const startOffsets: number[] = [0]
  for (const lvl of levels) {
    startOffsets.push(startOffsets[startOffsets.length - 1] + lvl.n * lvl.nodes)
  }

  const twigLevel = levels[4]
  const sprigLevel = levels[3]
  const boughLevel = levels[2]
  const clusterNodes: number[] = []
  for (let i = 0; i < twigLevel.n; i++) {
    clusterNodes.push(startOffsets[4] + i * twigLevel.nodes + twigLevel.nodes - 1)
    const mid = Math.min(twigLevel.nodes - 2, Math.max(1, Math.floor(rng() * (twigLevel.nodes - 2)) + 1))
    clusterNodes.push(startOffsets[4] + i * twigLevel.nodes + mid)
  }
  for (let i = 0; i < sprigLevel.n; i++) {
    clusterNodes.push(startOffsets[3] + i * sprigLevel.nodes + sprigLevel.nodes - 1)
  }
  for (let i = 0; i < boughLevel.n; i++) {
    clusterNodes.push(startOffsets[2] + i * boughLevel.nodes + boughLevel.nodes - 1)
  }

  const flowerCount = clusterNodes.length * FLOWERS_PER_CLUSTER
  const totalPetals = flowerCount * PETALS_PER_FLOWER

  const node = new Int32Array(totalPetals)
  const flower = new Int32Array(totalPetals)
  const offset = new Float32Array(totalPetals * 3)
  const across = new Float32Array(totalPetals * 3)
  const along = new Float32Array(totalPetals * 3)

  for (let cIdx = 0; cIdx < clusterNodes.length; cIdx++) {
    const cNode = clusterNodes[cIdx]
    for (let f = 0; f < FLOWERS_PER_CLUSTER; f++) {
      const fIdx = cIdx * FLOWERS_PER_CLUSTER + f
      const out = unit3(gaussianRng(rng), gaussianRng(rng) + 0.15, gaussianRng(rng) + 0.1)
      const hRad = 0.035 + 0.05 * rng()
      const ref: RGB = [gaussianRng(rng), gaussianRng(rng), gaussianRng(rng)]
      const side = unit3(
        out[1] * ref[2] - out[2] * ref[1],
        out[2] * ref[0] - out[0] * ref[2],
        out[0] * ref[1] - out[1] * ref[0],
      )
      const ortho: RGB = [
        out[1] * side[2] - out[2] * side[1],
        out[2] * side[0] - out[0] * side[2],
        out[0] * side[1] - out[1] * side[0],
      ]
      const sz = PETAL_LEN * (0.82 + 0.32 * rng())

      for (let p = 0; p < PETALS_PER_FLOWER; p++) {
        const pIdx = fIdx * PETALS_PER_FLOWER + p
        const a = (TAU * p) / PETALS_PER_FLOWER
        const ca = Math.cos(a)
        const sa = Math.sin(a)
        const ray: RGB = [
          ca * side[0] + sa * ortho[0],
          ca * side[1] + sa * ortho[1],
          ca * side[2] + sa * ortho[2],
        ]
        const al = unit3(ray[0] + 0.45 * out[0], ray[1] + 0.45 * out[1], ray[2] + 0.45 * out[2])
        const ac: RGB = [
          out[1] * ray[2] - out[2] * ray[1],
          out[2] * ray[0] - out[0] * ray[2],
          out[0] * ray[1] - out[1] * ray[0],
        ]

        node[pIdx] = cNode
        flower[pIdx] = fIdx
        offset[pIdx * 3] = out[0] * hRad + 0.66 * sz * al[0]
        offset[pIdx * 3 + 1] = out[1] * hRad + 0.66 * sz * al[1]
        offset[pIdx * 3 + 2] = out[2] * hRad + 0.66 * sz * al[2]

        across[pIdx * 3] = 0.36 * sz * ac[0]
        across[pIdx * 3 + 1] = 0.36 * sz * ac[1]
        across[pIdx * 3 + 2] = 0.36 * sz * ac[2]

        along[pIdx * 3] = 0.46 * sz * al[0]
        along[pIdx * 3 + 1] = 0.46 * sz * al[1]
        along[pIdx * 3 + 2] = 0.46 * sz * al[2]
      }
    }
  }

  return { levels, flowers: { node, flower, offset, across, along }, totalPetals }
}

function simulateWind(x: number, y: number, z: number, t: number): RGB {
  const swell = Math.sin(0.61 * t - 0.7 * x + 0.4 * z)
  const gust = Math.sin(1.33 * t - 1.6 * x - 0.5 * y + 1.0)
  const flurry = Math.sin(2.87 * t - 2.9 * x + 2.2 * z + 4.0)
  const power = 0.5 + 0.5 * Math.sin(0.52 * t - 0.6 * x - 1.9)
  const blow = 0.01 + 0.13 * swell + power * (0.1 + 0.15 * gust + 0.06 * flurry)
  const depth = 0.1 * Math.sin(0.43 * t + 0.9 * x) + 0.03 * swell
  const nx = Math.sin(1.7 * 1.7 * y + 0.8 * t) + Math.cos(2.3 * 1.7 * z - 0.8 * t)
  const ny = Math.sin(1.9 * 1.7 * z + 0.8 * t) + Math.cos(1.5 * 1.7 * x + 0.8 * t)
  const nz = Math.sin(2.1 * 1.7 * x - 0.8 * t) + Math.cos(1.8 * 1.7 * y + 0.8 * t)
  return [blow + 0.028 * nx, 0.12 * blow + 0.028 * ny, depth + 0.028 * nz]
}

function groundHeight(x: number, z: number): number {
  const mound = 0.07 * Math.exp(-(x * x + z * z) / 0.45)
  return mound + 0.018 * Math.sin(2.3 * x + 1) * Math.cos(2.9 * z)
}

function spinAbout(
  vx: number,
  vy: number,
  vz: number,
  ax: number,
  ay: number,
  az: number,
  angle: number,
): RGB {
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  const dot = vx * ax + vy * ay + vz * az
  const cx = ay * vz - az * vy
  const cy = az * vx - ax * vz
  const cz = ax * vy - ay * vx
  return [
    vx * c + cx * s + ax * dot * (1 - c),
    vy * c + cy * s + ay * dot * (1 - c),
    vz * c + cz * s + az * dot * (1 - c),
  ]
}

function makeSoil(): SheetStack {
  const nu = 44
  const nv = 14
  const data = new Float32Array(nu * nv * 3)
  const aVals = linspace(0, TAU, nu)
  const rVals = linspace(0.08, 1.0, nv)
  for (let i = 0; i < nu; i++) {
    const sa = Math.sin(aVals[i])
    const ca = Math.cos(aVals[i])
    for (let j = 0; j < nv; j++) {
      const r = rVals[j]
      const x = 1.9 * r * sa
      const z = 1.6 * r * ca
      const ptr = (i * nv + j) * 3
      data[ptr] = x
      data[ptr + 1] = groundHeight(x, z)
      data[ptr + 2] = z
    }
  }
  return { n: 1, nu, nv, data }
}

const STATIC_SOIL = makeSoil()

export function createCherryEpisode(): Episode {
  const tree = generateTree(17)
  const { levels, flowers, totalPetals } = tree
  const flowerCount = totalPetals / PETALS_PER_FLOWER

  let clock = -PREROLL
  const state = new Int32Array(totalPetals)
  const pos = new Float32Array(totalPetals * 3)
  const vel = new Float32Array(totalPetals * 3)
  const age = new Float32Array(totalPetals)
  const across = new Float32Array(flowers.across)
  const along = new Float32Array(flowers.along)
  const spin = new Float32Array(totalPetals)
  const axis = new Float32Array(totalPetals * 3)
  const whirl = new Float32Array(totalPetals)
  const weight = new Float32Array(totalPetals)
  const sail = new Float32Array(totalPetals)
  const hang = new Float32Array(totalPetals)
  const phase = new Float32Array(totalPetals)
  const flatAcross = new Float32Array(totalPetals * 3)
  const flatAlong = new Float32Array(totalPetals * 3)
  const grip = new Float32Array(totalPetals)
  const strain = new Float32Array(flowerCount)
  const carpet = new Int32Array(90 * 90)

  const rngStars = mulberry32(19)
  const starSheets = new Float32Array(STARS * 2 * 2 * 3)
  const starRate = new Float32Array(STARS)
  const starPhase = new Float32Array(STARS)
  const starLevel = new Float32Array(STARS)
  const starTone = new Float32Array(STARS * 4)

  const camAim: RGB = [-0.31, 1.54, 0]
  const camWay = rotatePoint(0, Math.sin(0.165), Math.cos(0.165), "y", 0)
  const camEye: RGB = [camAim[0] + camWay[0] * 12.9, camAim[1] + camWay[1] * 12.9, camAim[2] + camWay[2] * 12.9]
  const fwd = unit3(camAim[0] - camEye[0], camAim[1] - camEye[1], camAim[2] - camEye[2])
  const right = unit3(-fwd[2], 0, fwd[0])
  const up: RGB = [
    right[1] * fwd[2] - right[2] * fwd[1],
    right[2] * fwd[0] - right[0] * fwd[2],
    right[0] * fwd[1] - right[1] * fwd[0],
  ]

  for (let i = 0; i < STARS; i++) {
    const sx = -2.8 + rngStars() * 5.6
    const sy = 0.4 + Math.pow(rngStars(), 1.1) * 3.8
    const depth = 16 + rngStars() * 14
    const sz = 0.018 + 0.03 * Math.pow(rngStars(), 4)
    const cx = camEye[0] + sx * (depth / 12.9) * right[0] + (sy - 1.5) * (depth / 12.9) * up[0] + depth * fwd[0]
    const cy = camEye[1] + sx * (depth / 12.9) * right[1] + (sy - 1.5) * (depth / 12.9) * up[1] + depth * fwd[1]
    const cz = camEye[2] + sx * (depth / 12.9) * right[2] + (sy - 1.5) * (depth / 12.9) * up[2] + depth * fwd[2]

    const h = sz * 0.5
    const ax = h * right[0]
    const ay = h * right[1]
    const az = h * right[2]
    const lx = h * up[0]
    const ly = h * up[1]
    const lz = h * up[2]

    const base = i * 12
    starSheets[base] = cx - ax - lx
    starSheets[base + 1] = cy - ay - ly
    starSheets[base + 2] = cz - az - lz

    starSheets[base + 3] = cx - ax + lx
    starSheets[base + 4] = cy - ay + ly
    starSheets[base + 5] = cz - az + lz

    starSheets[base + 6] = cx + ax - lx
    starSheets[base + 7] = cy + ay - ly
    starSheets[base + 8] = cz + az - lz

    starSheets[base + 9] = cx + ax + lx
    starSheets[base + 10] = cy + ay + ly
    starSheets[base + 11] = cz + az + lz

    starRate[i] = 0.5 + 1.9 * rngStars()
    starPhase[i] = rngStars() * TAU
    starLevel[i] = 0.2 + 0.95 * Math.pow(rngStars(), 3.2)
    const hue = Math.pow(rngStars(), 0.6)
    starTone[i * 4] = hue
    starTone[i * 4 + 1] = hue
    starTone[i * 4 + 2] = hue
    starTone[i * 4 + 3] = hue
  }

  let totalNodes = 0
  for (const l of levels) totalNodes += l.n * l.nodes
  const nodeTurn = new Float32Array(totalNodes * 3)
  const nodeShift = new Float32Array(totalNodes * 3)
  const nodePos = new Float32Array(totalNodes * 3)

  function plant() {
    const rng = mulberry32(3)
    clock = -PREROLL
    state.fill(ATTACHED)
    pos.fill(0)
    vel.fill(0)
    age.fill(0)
    across.set(flowers.across)
    along.set(flowers.along)
    spin.fill(0)
    strain.fill(0)
    carpet.fill(0)
    for (const l of levels) {
      l.angle.fill(0)
      l.speed.fill(0)
      l.moved.set(l.path)
    }

    for (let i = 0; i < totalPetals; i++) {
      const ax = unit3(gaussianRng(rng), 0.45 * gaussianRng(rng), gaussianRng(rng))
      axis[i * 3] = ax[0]
      axis[i * 3 + 1] = ax[1]
      axis[i * 3 + 2] = ax[2]
      whirl[i] = (1.6 + 3.0 * rng()) * (rng() < 0.5 ? -1 : 1)
      weight[i] = 0.4 + 0.26 * rng()
      sail[i] = 0.7 + 0.8 * rng()
      hang[i] = 0.5 + 2.1 * rng()
      phase[i] = rng() * TAU
      const upN = unit3(0.3 * gaussianRng(rng), 1.0, 0.26 * gaussianRng(rng) + 0.22)
      const yaw = rng() * TAU
      const ray: RGB = [Math.cos(yaw), 0, Math.sin(yaw)]
      const side = unit3(
        upN[1] * ray[2] - upN[2] * ray[1],
        upN[2] * ray[0] - upN[0] * ray[2],
        upN[0] * ray[1] - upN[1] * ray[0],
      )
      const half = Math.hypot(along[i * 3], along[i * 3 + 1], along[i * 3 + 2])
      flatAcross[i * 3] = side[0] * half * 0.8
      flatAcross[i * 3 + 1] = side[1] * half * 0.8
      flatAcross[i * 3 + 2] = side[2] * half * 0.8
      const fAl: RGB = [
        side[1] * upN[2] - side[2] * upN[1],
        side[2] * upN[0] - side[0] * upN[2],
        side[0] * upN[1] - side[1] * upN[0],
      ]
      flatAlong[i * 3] = fAl[0] * half
      flatAlong[i * 3 + 1] = fAl[1] * half
      flatAlong[i * 3 + 2] = fAl[2] * half
      grip[i] = -Math.log(Math.max(1e-6, rng())) * 135.0
    }
  }

  function stepBranches(dt: number) {
    let offset = 0
    for (let l = 0; l < levels.length; l++) {
      const level = levels[l]
      const prevOffset = l === 0 ? 0 : offset - levels[l - 1].n * levels[l - 1].nodes
      const prevNodes = l === 0 ? 1 : levels[l - 1].nodes

      for (let i = 0; i < level.n; i++) {
        const tipX = level.tip[i * 3]
        const tipY = level.tip[i * 3 + 1]
        const tipZ = level.tip[i * 3 + 2]
        const air = simulateWind(tipX, tipY, tipZ, clock)
        const hx = level.heading[i * 3]
        const hy = level.heading[i * 3 + 1]
        const hz = level.heading[i * 3 + 2]
        const pushX = hy * air[2] - hz * air[1]
        const pushY = hz * air[0] - hx * air[2]
        const pushZ = hx * air[1] - hy * air[0]

        const rate = level.rate[i]
        const r2 = rate * rate
        const drag = 2 * level.damping * rate

        for (let k = 0; k < 3; k++) {
          const p = i * 3 + k
          const aim = level.give * (k === 0 ? pushX : k === 1 ? pushY : pushZ)
          const pull = r2 * (aim - level.angle[p]) - drag * level.speed[p]
          level.speed[p] += pull * dt
          level.angle[p] += level.speed[p] * dt
        }

        const parentGlobalIdx = l === 0 ? 0 : prevOffset + level.parent[i] * prevNodes + level.node[i]
        const rTurnX = l === 0 ? 0 : nodeTurn[parentGlobalIdx * 3]
        const rTurnY = l === 0 ? 0 : nodeTurn[parentGlobalIdx * 3 + 1]
        const rTurnZ = l === 0 ? 0 : nodeTurn[parentGlobalIdx * 3 + 2]
        const baseShiftX = l === 0 ? 0 : nodeShift[parentGlobalIdx * 3]
        const baseShiftY = l === 0 ? 0 : nodeShift[parentGlobalIdx * 3 + 1]
        const baseShiftZ = l === 0 ? 0 : nodeShift[parentGlobalIdx * 3 + 2]

        let shiftAccX = 0
        let shiftAccY = 0
        let shiftAccZ = 0

        for (let q = 0; q < level.nodes; q++) {
          const s = q / Math.max(level.nodes - 1, 1)
          const bendW = Math.pow(s, 1.4)
          const tx = rTurnX + level.angle[i * 3] * bendW
          const ty = rTurnY + level.angle[i * 3 + 1] * bendW
          const tz = rTurnZ + level.angle[i * 3 + 2] * bendW

          const vIdx = (i * level.nodes + q) * 3
          const pIdx = (i * level.nodes + Math.max(0, q - 1)) * 3
          const bx = q === 0 ? 0 : level.path[vIdx] - level.path[pIdx]
          const by = q === 0 ? 0 : level.path[vIdx + 1] - level.path[pIdx + 1]
          const bz = q === 0 ? 0 : level.path[vIdx + 2] - level.path[pIdx + 2]

          shiftAccX += ty * bz - tz * by
          shiftAccY += tz * bx - tx * bz
          shiftAccZ += tx * by - ty * bx

          const sx = baseShiftX + shiftAccX
          const sy = baseShiftY + shiftAccY
          const sz = baseShiftZ + shiftAccZ

          const mx = level.path[vIdx] + sx
          const my = level.path[vIdx + 1] + sy
          const mz = level.path[vIdx + 2] + sz

          level.moved[vIdx] = mx
          level.moved[vIdx + 1] = my
          level.moved[vIdx + 2] = mz

          const gPtr = (offset + i * level.nodes + q) * 3
          nodeTurn[gPtr] = tx
          nodeTurn[gPtr + 1] = ty
          nodeTurn[gPtr + 2] = tz
          nodeShift[gPtr] = sx
          nodeShift[gPtr + 1] = sy
          nodeShift[gPtr + 2] = sz
          nodePos[gPtr] = mx
          nodePos[gPtr + 1] = my
          nodePos[gPtr + 2] = mz
        }
      }
      offset += level.n * level.nodes
    }
  }

  function holdPetal(i: number): { pos: RGB; across: RGB; along: RGB } {
    const nIdx = flowers.node[i]
    const fIdx = flowers.flower[i]
    const flutter = 0.1 * Math.sin(5.1 * clock * sail[fIdx] + phase[fIdx])
    const tx = nodeTurn[nIdx * 3] * 1.5 + flutter * 0.6
    const ty = nodeTurn[nIdx * 3 + 1] * 1.5
    const tz = nodeTurn[nIdx * 3 + 2] * 1.5 + flutter

    const bend = (vx: number, vy: number, vz: number): RGB => [
      vx + (ty * vz - tz * vy),
      vy + (tz * vx - tx * vz),
      vz + (tx * vy - ty * vx),
    ]

    const off = bend(flowers.offset[i * 3], flowers.offset[i * 3 + 1], flowers.offset[i * 3 + 2])
    const ac = bend(flowers.across[i * 3], flowers.across[i * 3 + 1], flowers.across[i * 3 + 2])
    const al = bend(flowers.along[i * 3], flowers.along[i * 3 + 1], flowers.along[i * 3 + 2])

    return {
      pos: [nodePos[nIdx * 3] + off[0], nodePos[nIdx * 3 + 1] + off[1], nodePos[nIdx * 3 + 2] + off[2]],
      across: ac,
      along: al,
    }
  }

  function stepPetals(dt: number) {
    for (let f = 0; f < flowerCount; f++) {
      const p0 = f * PETALS_PER_FLOWER
      const nIdx = flowers.node[p0]
      const air = simulateWind(nodePos[nIdx * 3], nodePos[nIdx * 3 + 1], nodePos[nIdx * 3 + 2], clock)
      const speed = Math.hypot(air[0], air[1], air[2])
      strain[f] += Math.pow(speed / 0.2, 2) * dt

      for (let k = 0; k < PETALS_PER_FLOWER; k++) {
        const i = p0 + k
        if (state[i] === ATTACHED && strain[f] > grip[i]) {
          const held = holdPetal(i)
          pos[i * 3] = held.pos[0]
          pos[i * 3 + 1] = held.pos[1]
          pos[i * 3 + 2] = held.pos[2]
          across[i * 3] = held.across[0]
          across[i * 3 + 1] = held.across[1]
          across[i * 3 + 2] = held.across[2]
          along[i * 3] = held.along[0]
          along[i * 3 + 1] = held.along[1]
          along[i * 3 + 2] = held.along[2]
          const w = simulateWind(held.pos[0], held.pos[1], held.pos[2], clock)
          vel[i * 3] = 0.5 * w[0]
          vel[i * 3 + 1] = 0.5 * w[1]
          vel[i * 3 + 2] = 0.5 * w[2]
          state[i] = FALLING
        }
      }
    }

    const blend = Math.min(dt / 0.28, 1)
    for (let i = 0; i < totalPetals; i++) {
      if (state[i] !== FALLING) continue
      age[i] += dt
      const a = age[i]
      spin[i] += whirl[i] * smooth(0, 1.2, a) * dt
      const flat = 1 - 0.45 * Math.cos(spin[i]) * Math.cos(spin[i])
      const glide = smooth(-0.2, hang[i], a)
      const fall = weight[i] * flat * glide
      const px = pos[i * 3]
      const py = pos[i * 3 + 1]
      const pz = pos[i * 3 + 2]
      const wind = simulateWind(px, py, pz, clock)
      const aimX = wind[0] * sail[i] + 0.13 * Math.sin(1.9 * a + phase[i])
      const aimY = wind[1] * sail[i] - fall
      const aimZ = wind[2] * sail[i] + 0.11 * Math.cos(1.5 * a + phase[i]) - Math.max(pz - 0.95, 0)

      vel[i * 3] += (aimX - vel[i * 3]) * blend
      vel[i * 3 + 1] += (aimY - vel[i * 3 + 1]) * blend
      vel[i * 3 + 2] += (aimZ - vel[i * 3 + 2]) * blend

      pos[i * 3] += vel[i * 3] * dt
      pos[i * 3 + 1] += vel[i * 3 + 1] * dt
      pos[i * 3 + 2] += vel[i * 3 + 2] * dt

      const cx = clamp(Math.floor(pos[i * 3] * 15 + 45), 0, 89)
      const cz = clamp(Math.floor(pos[i * 3 + 2] * 15 + 45), 0, 89)
      const pile = Math.min(carpet[cx * 90 + cz], 12)
      const floorH = groundHeight(pos[i * 3], pos[i * 3 + 2]) + 0.014 + 0.003 * pile
      if (pos[i * 3 + 1] <= floorH) {
        pos[i * 3 + 1] = floorH
        vel[i * 3] = 0
        vel[i * 3 + 1] = 0
        vel[i * 3 + 2] = 0
        across[i * 3] = flatAcross[i * 3]
        across[i * 3 + 1] = flatAcross[i * 3 + 1]
        across[i * 3 + 2] = flatAcross[i * 3 + 2]
        along[i * 3] = flatAlong[i * 3]
        along[i * 3 + 1] = flatAlong[i * 3 + 1]
        along[i * 3 + 2] = flatAlong[i * 3 + 2]
        state[i] = LANDED
        carpet[cx * 90 + cz] += 1
      }
    }
  }

  function advance(t: number) {
    if (t < clock - 1.5 * STEP) plant()
    const stepSize = clock < t - 0.5 ? STEP * 2 : STEP
    let guard = 0
    while (clock < t - 0.5 * STEP && guard < 420) {
      clock += stepSize
      stepBranches(stepSize)
      stepPetals(stepSize)
      guard++
    }
  }

  plant()
  advance(0)

  return {
    id: "cherry",
    code: "OBJECT_04",
    title: "Cherry Tree",
    subtitle: "White blossom, alive at night",
    motto: "Damped branch springs, turbulent eddies, and drifting petals.",
    accentHex: "#c4b5fd",
    duration: 20.0,
    fov: 26.0,
    restTime: 0.0,
    formed: false,
    fill: 0.05,
    glow: 0.16,
    halo: 0.92,
    sparkle: 1.0,
    hollow: 1.0,
    swap: [0.62, -1.0],
    settle: [0.45, 0.8],
    driftFrom: 0,
    driftUntil: 0,
    driftShare: 0,
    lights: {
      key: [-0.5, 0.95, 0.62],
      keyGain: 0.95,
      ambient: 0.4,
      rim: 0.45,
      through: 0.6,
    },
    parts: [
      { name: "trunk", material: "bark", glyph: 0.044, density: 0.9, thin: true },
      { name: "limbs", material: "bark", glyph: 0.038, density: 0.85, thin: true },
      { name: "boughs", material: "bark", glyph: 0.032, density: 0.85, thin: true },
      { name: "sprigs", material: "bark", glyph: 0.028, density: 0.85 },
      { name: "twigs", material: "bark", glyph: 0.024, density: 0.85 },
      { name: "blossom", material: "petal", single: true },
      { name: "soil", material: "soil", glyph: 0.072, density: 0.55, even: true, lift: 0.65 },
      { name: "stars", material: "star", single: true, chars: "*+*x+*.+" },
    ],
    palette: {
      bark: [
        [0.13, 0.11, 0.21],
        [0.66, 0.65, 0.76],
        [1.0, 0.99, 1.0],
      ],
      petal: [
        [0.25, 0.22, 0.38],
        [0.8, 0.79, 0.9],
        [1.0, 0.98, 0.94],
      ],
      soil: [
        [0.03, 0.03, 0.05],
        [0.16, 0.15, 0.22],
        [0.3, 0.29, 0.38],
      ],
      star: [
        [0.0, 0.0, 0.0],
        [0.62, 0.6, 0.86],
        [1.0, 0.98, 0.95],
      ],
    },
    chapter: {
      kind: "career",
      badge: "CHAPTER 04 // CAREER & ROOTS",
      title: "Experience, Education & Cloud",
      subtitle: "Hexaware Technologies · Anna University · AZ-900",
      highlights: [
        "Fullstack Developer @ Hexaware Technologies Ltd. (Aug 2026 — Present)",
        "B.E. ECE — Panimalar Engineering College, Anna University (8.6 CGPA)",
        "Microsoft Azure Fundamentals (AZ-900) · DSA Mentoring & Workshops",
      ],
    },
    cues() {
      return [
        {
          start: 0.0,
          fnName: "generate_cherry_tree(seed=17)",
          status: "tree geometry",
          codeLines: [
            "def generate_cherry_tree(seed=17):",
            "  levels = [make_trunk()]",
            "  for rule in FORKS: levels.append(fork(rng, levels[-1], *rule))",
            "  return levels, open_flowers(rng, levels)",
          ],
        },
        {
          start: 2.6,
          fnName: "simulate_wind(p, t)",
          status: "wind blowing",
          codeLines: [
            "def simulate_wind(p, t):",
            "  swell = np.sin(0.61 * t - 0.7 * x + 0.4 * z)",
            "  gust = np.sin(1.33 * t - 1.6 * x - 0.5 * y + 1.0)",
            "  return np.stack([blow, 0.12 * blow, depth], -1) + curl",
          ],
        },
        {
          start: 5.5,
          fnName: "animate_branches(dt)",
          status: "branches swaying",
          codeLines: [
            "def animate_branches(dt):",
            "  pull = level.rate ** 2 * (aim - level.angle) - drag * speed",
            "  bend = level.angle[:, None] * s ** 1.4",
            "  level.moved = level.path + shift",
          ],
        },
        {
          start: 9.0,
          fnName: "detach_petals(dt)",
          status: "petals detaching",
          codeLines: [
            "def detach_petals(dt):",
            "  self.strain += (air / 0.20) ** 2 * dt",
            "  worn = np.repeat(self.strain, PETALS) > self.grip",
            "  self.state[free] = FALLING",
          ],
        },
        {
          start: 13.0,
          fnName: "update_petals(dt)",
          status: "petals falling",
          codeLines: [
            "def update_petals(dt):",
            "  flat = 1 - 0.45 * np.cos(self.spin) ** 2",
            "  self.pos += self.vel * dt",
            "  if pos.y <= floor(): accumulate_fallen_petals()",
          ],
        },
        {
          start: 16.5,
          fnName: "render_starfield(t)",
          status: "stars twinkling",
          codeLines: [
            "def render_starfield(t):",
            "  twinkle = 0.68 + 0.24 * slow + 0.08 * fast",
            "  return star.level * twinkle * star.haze",
          ],
        },
      ]
    },
    pose(t: number) {
      advance(t)
      const blossomData = new Float32Array(totalPetals * 2 * 2 * 3)
      for (let i = 0; i < totalPetals; i++) {
        let px: number, py: number, pz: number
        let acX: number, acY: number, acZ: number
        let alX: number, alY: number, alZ: number

        if (state[i] === ATTACHED) {
          const held = holdPetal(i)
          px = held.pos[0]
          py = held.pos[1]
          pz = held.pos[2]
          acX = held.across[0]
          acY = held.across[1]
          acZ = held.across[2]
          alX = held.along[0]
          alY = held.along[1]
          alZ = held.along[2]
        } else if (state[i] === FALLING) {
          px = pos[i * 3]
          py = pos[i * 3 + 1]
          pz = pos[i * 3 + 2]
          const floorH = groundHeight(px, pz) + 0.02
          const k = smooth(0.16, 0.0, py - floorH)
          const spAc = spinAbout(
            across[i * 3],
            across[i * 3 + 1],
            across[i * 3 + 2],
            axis[i * 3],
            axis[i * 3 + 1],
            axis[i * 3 + 2],
            spin[i],
          )
          const spAl = spinAbout(
            along[i * 3],
            along[i * 3 + 1],
            along[i * 3 + 2],
            axis[i * 3],
            axis[i * 3 + 1],
            axis[i * 3 + 2],
            spin[i],
          )
          const acLen = Math.hypot(spAc[0], spAc[1], spAc[2])
          const alLen = Math.hypot(spAl[0], spAl[1], spAl[2])
          const mAc = unit3(
            lerp(spAc[0], flatAcross[i * 3], k),
            lerp(spAc[1], flatAcross[i * 3 + 1], k),
            lerp(spAc[2], flatAcross[i * 3 + 2], k),
          )
          const mAl = unit3(
            lerp(spAl[0], flatAlong[i * 3], k),
            lerp(spAl[1], flatAlong[i * 3 + 1], k),
            lerp(spAl[2], flatAlong[i * 3 + 2], k),
          )
          acX = mAc[0] * acLen
          acY = mAc[1] * acLen
          acZ = mAc[2] * acLen
          alX = mAl[0] * alLen
          alY = mAl[1] * alLen
          alZ = mAl[2] * alLen
        } else {
          px = pos[i * 3]
          py = pos[i * 3 + 1]
          pz = pos[i * 3 + 2]
          acX = across[i * 3]
          acY = across[i * 3 + 1]
          acZ = across[i * 3 + 2]
          alX = along[i * 3]
          alY = along[i * 3 + 1]
          alZ = along[i * 3 + 2]
        }

        const b = i * 12
        blossomData[b] = px - acX - alX
        blossomData[b + 1] = py - acY - alY
        blossomData[b + 2] = pz - acZ - alZ

        blossomData[b + 3] = px - acX + alX
        blossomData[b + 4] = py - acY + alY
        blossomData[b + 5] = pz - acZ + alZ

        blossomData[b + 6] = px + acX - alX
        blossomData[b + 7] = py + acY - alY
        blossomData[b + 8] = pz + acZ - alZ

        blossomData[b + 9] = px + acX + alX
        blossomData[b + 10] = py + acY + alY
        blossomData[b + 11] = pz + acZ + alZ
      }

      const names = ["trunk", "limbs", "boughs", "sprigs", "twigs"] as const
      const out: Record<string, SheetStack> = {
        blossom: { n: totalPetals, nu: 2, nv: 2, data: blossomData },
        soil: {
          n: STATIC_SOIL.n,
          nu: STATIC_SOIL.nu,
          nv: STATIC_SOIL.nv,
          data: new Float32Array(STATIC_SOIL.data),
        },
        stars: { n: STARS, nu: 2, nv: 2, data: starSheets },
      }
      for (let i = 0; i < names.length; i++) {
        const lvl = levels[i]
        const girth = lvl.relief ?? lvl.radius
        out[names[i]] = tubes(
          lvl.moved,
          lvl.n,
          lvl.nodes,
          girth,
          SIDES[i],
          lvl.across,
          Boolean(lvl.relief),
        )
      }
      return out
    },
    births() {
      const p0 = this.pose(0)
      const out: Record<string, Float32Array> = {}
      const branchNames = ["trunk", "limbs", "boughs", "sprigs", "twigs"] as const
      const branchWindows: Array<[number, number]> = [
        [-0.2, 1.4],
        [0.8, 2.2],
        [1.6, 3.0],
        [2.2, 3.8],
        [2.8, 4.4],
      ]
      for (let idx = 0; idx < branchNames.length; idx++) {
        const name = branchNames[idx]
        const [n, nu, nv] = [p0[name].n, p0[name].nu, p0[name].nv]
        const [bStart, bEnd] = branchWindows[idx]
        const arr = new Float32Array(n * nu * nv)
        for (let s = 0; s < n; s++) {
          const sFrac = n > 1 ? s / (n - 1) : 0
          for (let i = 0; i < nu; i++) {
            const u = i / Math.max(nu - 1, 1)
            const tVal = lerp(bStart, bEnd, u) + sFrac * 0.35
            for (let j = 0; j < nv; j++) arr[(s * nu + i) * nv + j] = tVal
          }
        }
        out[name] = arr
      }

      const bl = p0.blossom
      const blArr = new Float32Array(bl.n * 4)
      for (let p = 0; p < bl.n; p++) {
        const y = bl.data[p * 12 + 1]
        const tVal = 3.2 + 1.8 * smooth(0.8, 3.1, y)
        blArr[p * 4] = tVal
        blArr[p * 4 + 1] = tVal
        blArr[p * 4 + 2] = tVal
        blArr[p * 4 + 3] = tVal
      }
      out.blossom = blArr

      const s = p0.soil
      const sArr = new Float32Array(s.nu * s.nv)
      for (let i = 0; i < s.nu; i++) {
        for (let j = 0; j < s.nv; j++) {
          sArr[i * s.nv + j] = -0.3 + 1.0 * (j / (s.nv - 1))
        }
      }
      out.soil = sArr

      const stArr = new Float32Array(STARS * 4)
      for (let i = 0; i < STARS; i++) {
        const tVal = 0.4 + 3.2 * (i / STARS)
        stArr[i * 4] = tVal
        stArr[i * 4 + 1] = tVal
        stArr[i * 4 + 2] = tVal
        stArr[i * 4 + 3] = tVal
      }
      out.stars = stArr
      return out
    },
    tones() {
      const p0 = this.pose(0)
      const rng = mulberry32(5)
      const out: Record<string, Float32Array> = {}
      for (const name of ["trunk", "limbs", "boughs", "sprigs", "twigs"]) {
        const d = p0[name].data
        const len = d.length / 3
        const arr = new Float32Array(len)
        for (let i = 0; i < len; i++) {
          arr[i] = 0.35 + 0.3 * smooth(0.2, 2.5, d[i * 3 + 1])
        }
        out[name] = arr
      }

      const bl = p0.blossom
      const blArr = new Float32Array(bl.n * 4)
      for (let p = 0; p < bl.n; p++) {
        const z = bl.data[p * 12 + 2]
        const y = bl.data[p * 12 + 1]
        const jitter = (rng() - 0.5) * 0.32
        const tVal = clamp(0.5 + 0.28 * z + 0.14 * (y - 1.9) + jitter, 0, 1)
        blArr[p * 4] = tVal
        blArr[p * 4 + 1] = tVal
        blArr[p * 4 + 2] = tVal
        blArr[p * 4 + 3] = tVal
      }
      out.blossom = blArr

      const s = p0.soil
      const sArr = new Float32Array(s.nu * s.nv)
      for (let i = 0; i < s.nu * s.nv; i++) {
        const far = Math.hypot(s.data[i * 3] / 2.3, (s.data[i * 3 + 2] - 0.1) / 1.9)
        sArr[i] = 0.4 - 1.4 * smooth(0.25, 1.0, far)
      }
      out.soil = sArr
      out.stars = starTone
      return out
    },
    camera(t: number) {
      const k = 0.5 - 0.5 * Math.cos((Math.PI * t) / 20.0)
      const turn = lerp(-0.045, 0.045, k)
      const dist = lerp(10.8, 10.4, k)
      const way = rotatePoint(0, Math.sin(0.165), Math.cos(0.165), "y", turn)
      const aim: RGB = [-0.15, 1.38, 0]
      return {
        eye: [aim[0] + way[0] * dist, aim[1] + way[1] * dist, aim[2] + way[2] * dist],
        target: aim,
        roll: 0,
      }
    },
    finish(t, gain, loose, partOf) {
      const outGain = new Float32Array(gain)
      const outLoose = new Float32Array(loose)
      let petalIdx = 0
      let starIdx = 0

      for (let i = 0; i < partOf.length; i++) {
        if (partOf[i] === 5) {
          const p = Math.min(petalIdx, totalPetals - 1)
          const free = state[p] !== ATTACHED ? smooth(0, 0.6, age[p]) : 0
          outGain[i] = 1 + 0.22 * free
          outLoose[i] = 0.4 * free
          petalIdx++
        } else if (partOf[i] === 7) {
          const s = Math.min(starIdx, STARS - 1)
          const slow = Math.sin(starRate[s] * t + starPhase[s])
          const fast = Math.sin(2.7 * starRate[s] * t + 5 * starPhase[s])
          const twinkle = 0.68 + 0.24 * slow + 0.08 * fast
          outGain[i] = starLevel[s] * twinkle
          outLoose[i] = 0.97
          starIdx++
        }
      }
      return { gain: outGain, loose: outLoose }
    },
  }
}
