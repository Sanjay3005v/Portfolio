import { useVaultStore } from "../store/useVaultStore"

export type SoundEffect = "gong" | "chime" | "impact" | "whoosh"

const SOUND_URLS: Record<SoundEffect, string> = {
  gong: "/audio/gong.ogg",
  chime: "/audio/chime.ogg",
  impact: "/audio/impact.ogg",
  whoosh: "/audio/whoosh.ogg",
}

const cache: Partial<Record<SoundEffect, HTMLAudioElement>> = {}

/**
 * Plays royalty-free CC0 Kenney sound effects from /public/audio/ when audio is unmuted.
 */
export function playSfx(effect: SoundEffect, volume = 0.45): void {
  if (typeof window === "undefined") return
  if (useVaultStore.getState().muted) return

  try {
    let audio = cache[effect]
    if (!audio) {
      audio = new Audio(SOUND_URLS[effect])
      audio.preload = "auto"
      cache[effect] = audio
    }
    const instance = audio.cloneNode(true) as HTMLAudioElement
    instance.volume = Math.min(1, Math.max(0, volume))
    void instance.play().catch(() => {
      // Ignore browser autoplay block gracefully
    })
  } catch {
    // Audio playback unavailable
  }
}
