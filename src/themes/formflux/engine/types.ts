export type RGB = [number, number, number]
export type PaletteEntry = [RGB, RGB, RGB] // [shade, deep, pale]

export interface PartConfig {
  name: string
  material: string
  glyph?: number
  density?: number
  lift?: number
  gloss?: number
  relief?: number
  single?: boolean
  thin?: boolean
  even?: boolean
  ramp?: number
  chars?: string
}

export interface SheetStack {
  n: number
  nu: number
  nv: number
  data: Float32Array // length = n * nu * nv * 3
}

export interface CueSpec {
  start: number
  fnName: string
  status: string
  codeLines: string[]
}

export interface LightsConfig {
  key: RGB
  keyGain: number
  ambient: number
  rim: number
  through: number
}

export type EpisodeId = "rose" | "butterfly" | "watch" | "cherry" | "astronaut" | "bouquet"

export type ChapterKind =
  | "profile"
  | "ai"
  | "flagship"
  | "career"
  | "builds"
  | "skills-contact"

export interface EpisodeChapter {
  kind: ChapterKind
  badge: string
  title: string
  subtitle: string
  highlights: string[]
}

export interface PixelLayerSpec {
  width: number
  height: number
  x: number
  y: number
  data: Uint8Array // RGBA
}

export interface Episode {
  id: EpisodeId
  code: string
  title: string
  subtitle: string
  motto: string
  accentHex: string
  duration: number
  fov: number
  restTime: number
  formed: boolean
  fill: number
  glow: number
  halo: number
  sparkle: number
  hollow: number
  swap: [number, number]
  settle: [number, number]
  driftFrom: number
  driftUntil: number
  driftShare: number
  lights: LightsConfig
  parts: PartConfig[]
  palette: Record<string, PaletteEntry>
  chapter: EpisodeChapter
  cues: () => CueSpec[]
  pose: (t: number) => Record<string, SheetStack>
  births: () => Record<string, Float32Array>
  tones: () => Record<string, Float32Array>
  camera: (t: number) => { eye: RGB; target: RGB; roll: number }
  finish?: (
    t: number,
    gain: Float32Array,
    loose: Float32Array,
    partOf: Int32Array,
  ) => { gain: Float32Array; loose: Float32Array }
  backdrop?: (t: number) => PixelLayerSpec[] | null
}
