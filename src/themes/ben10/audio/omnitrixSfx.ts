const audioCache = new Map<string, HTMLAudioElement>()

function playClip(src: string, volume: number, overlap = false): void {
  if (typeof window === "undefined") return
  try {
    let base = audioCache.get(src)
    if (!base) {
      base = new Audio(src)
      base.preload = "auto"
      audioCache.set(src, base)
    }

    const player = overlap ? (base.cloneNode(true) as HTMLAudioElement) : base
    player.volume = volume
    if (!overlap) player.currentTime = 0
    void player.play().catch(() => {
      // Ignore autoplay restrictions before user gesture
    })
  } catch {
    // Ignore audio errors
  }
}

/**
 * Classic OS Omnitrix prototype core pop-up latch & chime (extracted from show SFX).
 */
export function playPopup(): void {
  playClip("/audio/omnitrix-popup.ogg", 0.55)
}

/**
 * Crisp mechanical Omnitrix bezel gear ratchet & DNA blip (extracted from show SFX).
 */
export function playDialTurn(): void {
  playClip("/audio/omnitrix-dial.ogg", 0.48, true)
}

/**
 * Heavy wrist-slam impact & green DNA transformation surge (extracted from show SFX).
 */
export function playTransform(): void {
  playClip("/audio/omnitrix-transform.ogg", 0.65)
}

/**
 * Classic red-mode Omnitrix time-out / de-transform chirp (extracted from show SFX).
 */
export function playTimeout(): void {
  playClip("/audio/omnitrix-timeout.ogg", 0.45)
}

let dialHumAudio: HTMLAudioElement | null = null

/**
 * Starts the continuous Omnitrix active core hum while the dial is popped up.
 */
export function startDialHum(): void {
  if (typeof window === "undefined") return
  try {
    if (!dialHumAudio) {
      dialHumAudio = new Audio("/audio/omnitrix-hum.ogg")
      dialHumAudio.loop = true
      dialHumAudio.preload = "auto"
    }
    dialHumAudio.volume = 0.24
    if (dialHumAudio.paused) {
      void dialHumAudio.play().catch(() => {
        // Ignore autoplay restrictions before user gesture
      })
    }
  } catch {
    // Ignore audio errors
  }
}

/**
 * Stops the continuous Omnitrix active core hum when the dial retracts or transforms.
 */
export function stopDialHum(): void {
  if (!dialHumAudio) return
  try {
    dialHumAudio.pause()
    dialHumAudio.currentTime = 0
  } catch {
    // Ignore audio errors
  }
}
