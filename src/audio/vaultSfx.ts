const audioCache = new Map<string, HTMLAudioElement>()

function playClip(src: string, volume: number): void {
  if (typeof window === "undefined") return
  try {
    let base = audioCache.get(src)
    if (!base) {
      base = new Audio(src)
      base.preload = "auto"
      audioCache.set(src, base)
    }
    const inst = base.cloneNode(true) as HTMLAudioElement
    inst.volume = volume
    void inst.play().catch(() => {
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
