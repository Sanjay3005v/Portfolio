const audioCache = new Map<string, HTMLAudioElement>()

let humCtx: AudioContext | null = null
let humBuffer: AudioBuffer | null = null
let humLoading: Promise<AudioBuffer | null> | null = null
let humSource: AudioBufferSourceNode | null = null
let humGain: GainNode | null = null
let humActive = false

function getHumContext(): AudioContext | null {
  if (typeof window === "undefined") return null
  try {
    if (!humCtx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctx) return null
      humCtx = new Ctx()
    }
    if (humCtx.state === "suspended") {
      void humCtx.resume()
    }
    return humCtx
  } catch {
    return null
  }
}

async function loadHumBuffer(ctx: AudioContext): Promise<AudioBuffer | null> {
  if (humBuffer) return humBuffer
  if (!humLoading) {
    humLoading = fetch("/audio/omnitrix-hum.ogg")
      .then((res) => res.arrayBuffer())
      .then((arr) => ctx.decodeAudioData(arr))
      .then((decoded) => {
        // Crossfade the final 80ms into the start of the loop region for a 100% seamless loop
        const channels = decoded.numberOfChannels
        const sampleRate = decoded.sampleRate
        const startOffset = Math.floor(0.05 * sampleRate)
        const endOffset = Math.max(startOffset + 1024, decoded.length - Math.floor(0.05 * sampleRate))
        const fadeLen = Math.min(Math.floor(0.08 * sampleRate), Math.floor((endOffset - startOffset) / 4))
        for (let ch = 0; ch < channels; ch++) {
          const data = decoded.getChannelData(ch)
          for (let i = 0; i < fadeLen; i++) {
            const t = i / fadeLen
            const headIdx = startOffset + i
            const tailIdx = endOffset - fadeLen + i
            const mixed = data[headIdx] * t + data[tailIdx] * (1 - t)
            data[headIdx] = mixed
            data[tailIdx] = mixed
          }
        }
        humBuffer = decoded
        return decoded
      })
      .catch(() => null)
  }
  return humLoading
}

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

/**
 * Starts a sample-accurate seamless Omnitrix active core hum while the dial is popped up.
 */
export function startDialHum(): void {
  if (typeof window === "undefined" || humActive) return
  const ctx = getHumContext()
  if (!ctx) return
  humActive = true

  void loadHumBuffer(ctx).then((buffer) => {
    if (!buffer || !humActive) return
    if (humSource) return

    const src = ctx.createBufferSource()
    src.buffer = buffer
    src.loop = true
    src.loopStart = 0.05
    src.loopEnd = Math.max(0.2, buffer.duration - 0.05)

    const gain = ctx.createGain()
    const now = ctx.currentTime
    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.24, now + 0.14)

    src.connect(gain).connect(ctx.destination)
    src.start(now, 0.05)

    humSource = src
    humGain = gain
  })
}

/**
 * Stops the continuous Omnitrix active core hum when the dial retracts or transforms.
 */
export function stopDialHum(): void {
  humActive = false
  if (humSource && humGain && humCtx) {
    try {
      const now = humCtx.currentTime
      humGain.gain.cancelScheduledValues(now)
      humGain.gain.setValueAtTime(humGain.gain.value, now)
      humGain.gain.linearRampToValueAtTime(0.0001, now + 0.08)
      humSource.stop(now + 0.09)
    } catch {
      // Ignore already-stopped nodes
    }
  }
  humSource = null
  humGain = null
}
