const audioCache = new Map<string, HTMLAudioElement>()

function playClip(src: string, volume: number): void {
  if (typeof window === "undefined") return
  try {
    let audio = audioCache.get(src)
    if (!audio) {
      audio = new Audio(src)
      audio.preload = "auto"
      audioCache.set(src, audio)
    }
    audio.volume = volume
    audio.currentTime = 0
    void audio.play().catch(() => {
      // Ignore autoplay restrictions before user gesture
    })
  } catch {
    // Ignore audio errors
  }
}

export function playStoneHover(): void {
  playClip("/audio/chime.ogg", 0.14)
}

export function playStoneStep(): void {
  playClip("/audio/whoosh.ogg", 0.18)
}

export function playStoneOpen(): void {
  playClip("/audio/gong.ogg", 0.24)
}

export function playStoneClose(): void {
  playClip("/audio/impact.ogg", 0.16)
}
