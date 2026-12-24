import type { Theme } from "./theme"

export interface InkParams {
  /** Seconds for the spread (before the 150ms fade). */
  duration: number
  /** Tendril reach multiplier, 0 = clean blob. */
  tendril: number
  /** Noise frequency multiplier: lower = bigger, lazier shapes. */
  noiseScale: number
  /** Frontier half-width in CSS px. */
  softness: number
  /** Speed at which the shape evolves during the spread. */
  drift: number
  /** Global playback rate. */
  timeScale: number
}

export const inkParams: InkParams = {
  duration: 1.35,
  tendril: 1,
  noiseScale: 1,
  softness: 1.4,
  drift: 1,
  timeScale: 1,
}

/** Pigment colour pooled at the frontier, keyed by the theme being revealed. */
export const RIM_COLOR: Record<Theme, [number, number, number]> = {
  dark: [0.02, 0.03, 0.07], // Deep cobalt-black ink pooled at frontier
  light: [0.985, 0.965, 0.915], // Luminous warm parchment bleach edge
}
