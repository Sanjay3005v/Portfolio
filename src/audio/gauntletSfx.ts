let audioCtx: AudioContext | null = null

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null
  try {
    if (!audioCtx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctx) return null
      audioCtx = new Ctx()
    }
    if (audioCtx.state === "suspended") {
      void audioCtx.resume()
    }
    return audioCtx
  } catch {
    return null
  }
}

export function playStoneHover(pitchHz: number): void {
  const ctx = getAudioContext()
  if (!ctx) return
  const now = ctx.currentTime
  try {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = "sine"
    osc.frequency.setValueAtTime(pitchHz * 1.5, now)
    osc.frequency.exponentialRampToValueAtTime(pitchHz * 2, now + 0.08)
    gain.gain.setValueAtTime(0.05, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11)
    osc.connect(gain).connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.12)
  } catch {
    // Ignore audio errors
  }
}

export function playStoneSelect(pitchHz: number): void {
  const ctx = getAudioContext()
  if (!ctx) return
  const now = ctx.currentTime
  try {
    const sub = ctx.createOscillator()
    const subGain = ctx.createGain()
    sub.type = "triangle"
    sub.frequency.setValueAtTime(110, now)
    sub.frequency.exponentialRampToValueAtTime(52, now + 0.35)
    subGain.gain.setValueAtTime(0.24, now)
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38)
    sub.connect(subGain).connect(ctx.destination)
    sub.start(now)
    sub.stop(now + 0.4)

    ;[1, 1.5, 2].forEach((mult, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = idx === 0 ? "triangle" : "sine"
      osc.frequency.setValueAtTime(pitchHz * mult, now + 0.02)
      gain.gain.setValueAtTime(0.001, now + 0.02)
      gain.gain.linearRampToValueAtTime(0.11 / (idx + 1), now + 0.08)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55)
      osc.connect(gain).connect(ctx.destination)
      osc.start(now + 0.02)
      osc.stop(now + 0.58)
    })
  } catch {
    // Ignore
  }
}

export function playStoneClose(): void {
  const ctx = getAudioContext()
  if (!ctx) return
  const now = ctx.currentTime
  try {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = "sine"
    osc.frequency.setValueAtTime(420, now)
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.16)
    gain.gain.setValueAtTime(0.08, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18)
    osc.connect(gain).connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.2)
  } catch {
    // Ignore
  }
}

/**
 * Rising Uru power tension as the fingers cock into the pre-snap pose.
 */
export function playSnapWindup(): void {
  const ctx = getAudioContext()
  if (!ctx) return
  const now = ctx.currentTime
  try {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = "sawtooth"
    osc.frequency.setValueAtTime(95, now)
    osc.frequency.exponentialRampToValueAtTime(360, now + 0.42)

    const filter = ctx.createBiquadFilter()
    filter.type = "lowpass"
    filter.frequency.setValueAtTime(350, now)
    filter.frequency.exponentialRampToValueAtTime(1600, now + 0.42)

    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.12, now + 0.36)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.44)

    osc.connect(filter).connect(gain).connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.45)
  } catch {
    // Ignore
  }
}

/**
 * Exact finger-snap metallic crack + deep cosmic shockwave at the moment of thumb/middle finger impact.
 */
export function playGauntletSnap(): void {
  const ctx = getAudioContext()
  if (!ctx) return
  const now = ctx.currentTime
  try {
    // Sharp metallic finger-snap click + noise crack
    const bufferSize = Math.floor(ctx.sampleRate * 0.08)
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.009))
    }
    const noise = ctx.createBufferSource()
    noise.buffer = buffer
    const bp = ctx.createBiquadFilter()
    bp.type = "bandpass"
    bp.frequency.setValueAtTime(2800, now)
    bp.Q.setValueAtTime(1.6, now)
    const nGain = ctx.createGain()
    nGain.gain.setValueAtTime(0.7, now)
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08)
    noise.connect(bp).connect(nGain).connect(ctx.destination)
    noise.start(now)

    const snapTone = ctx.createOscillator()
    const snapToneGain = ctx.createGain()
    snapTone.type = "triangle"
    snapTone.frequency.setValueAtTime(1950, now)
    snapTone.frequency.exponentialRampToValueAtTime(340, now + 0.055)
    snapToneGain.gain.setValueAtTime(0.32, now)
    snapToneGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06)
    snapTone.connect(snapToneGain).connect(ctx.destination)
    snapTone.start(now)
    snapTone.stop(now + 0.065)

    // Cosmic sub-bass shockwave
    const sub = ctx.createOscillator()
    const subGain = ctx.createGain()
    sub.type = "sine"
    sub.frequency.setValueAtTime(145, now + 0.015)
    sub.frequency.exponentialRampToValueAtTime(30, now + 0.9)
    subGain.gain.setValueAtTime(0.42, now + 0.015)
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.95)
    sub.connect(subGain).connect(ctx.destination)
    sub.start(now + 0.015)
    sub.stop(now + 0.98)

    // Golden cosmic resonance chord
    ;[293.66, 440, 587.33, 880].forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = "sine"
      osc.frequency.setValueAtTime(freq, now + 0.03)
      gain.gain.setValueAtTime(0.001, now + 0.03)
      gain.gain.linearRampToValueAtTime(0.085 / (idx * 0.4 + 1), now + 0.12)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.05)
      osc.connect(gain).connect(ctx.destination)
      osc.start(now + 0.03)
      osc.stop(now + 1.08)
    })
  } catch {
    // Ignore
  }
}
