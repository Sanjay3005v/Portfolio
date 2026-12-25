let audioCtx: AudioContext | null = null
let cachedNoiseBuffer: AudioBuffer | null = null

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

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer
  }
  const length = Math.floor(ctx.sampleRate * 0.5)
  const buf = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1
  }
  cachedNoiseBuffer = buf
  return buf
}

function playNoiseBurst(
  ctx: AudioContext,
  start: number,
  duration: number,
  filterFreq: number,
  q: number,
  peakGain: number,
): void {
  const src = ctx.createBufferSource()
  src.buffer = getNoiseBuffer(ctx)

  const filter = ctx.createBiquadFilter()
  filter.type = "bandpass"
  filter.frequency.setValueAtTime(filterFreq, start)
  filter.Q.setValueAtTime(q, start)

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.001, start)
  gain.gain.linearRampToValueAtTime(peakGain, start + Math.min(0.012, duration * 0.25))
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration)

  src.connect(filter).connect(gain).connect(ctx.destination)
  src.start(start)
  src.stop(start + duration + 0.01)
}

/**
 * Classic OS Omnitrix pneumatic pop-up latch + rising Galvan core chime.
 */
export function playPopup(): void {
  const ctx = getAudioContext()
  if (!ctx) return
  const now = ctx.currentTime

  try {
    // 1. Mechanical spring latch + pneumatic hiss
    const latch = ctx.createOscillator()
    const latchGain = ctx.createGain()
    latch.type = "triangle"
    latch.frequency.setValueAtTime(195, now)
    latch.frequency.exponentialRampToValueAtTime(58, now + 0.055)
    latchGain.gain.setValueAtTime(0.26, now)
    latchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06)
    latch.connect(latchGain).connect(ctx.destination)
    latch.start(now)
    latch.stop(now + 0.065)

    playNoiseBurst(ctx, now + 0.01, 0.14, 2400, 1.8, 0.11)

    // 2. Rising Galvan servo sweep
    const sweep = ctx.createOscillator()
    const sweepGain = ctx.createGain()
    const filter = ctx.createBiquadFilter()
    sweep.type = "sawtooth"
    sweep.frequency.setValueAtTime(220, now + 0.025)
    sweep.frequency.exponentialRampToValueAtTime(860, now + 0.26)

    filter.type = "bandpass"
    filter.frequency.setValueAtTime(700, now + 0.025)
    filter.frequency.exponentialRampToValueAtTime(2200, now + 0.26)
    filter.Q.setValueAtTime(3.0, now + 0.025)

    sweepGain.gain.setValueAtTime(0.001, now + 0.025)
    sweepGain.gain.linearRampToValueAtTime(0.15, now + 0.065)
    sweepGain.gain.exponentialRampToValueAtTime(0.001, now + 0.32)

    sweep.connect(filter).connect(sweepGain).connect(ctx.destination)
    sweep.start(now + 0.025)
    sweep.stop(now + 0.34)

    // 3. Dual-tone Classic OS ready chime
    ;[988, 1318].forEach((freq, i) => {
      const t = now + 0.14 + i * 0.055
      const ping = ctx.createOscillator()
      const pingGain = ctx.createGain()
      ping.type = "sine"
      ping.frequency.setValueAtTime(freq, t)
      pingGain.gain.setValueAtTime(0.09, t)
      pingGain.gain.exponentialRampToValueAtTime(0.001, t + 0.18)
      ping.connect(pingGain).connect(ctx.destination)
      ping.start(t)
      ping.stop(t + 0.19)
    })
  } catch {
    // Ignore audio errors on restricted environments
  }
}

/**
 * Crisp mechanical bezel gear ratchet + holographic alien silhouette chirp.
 */
export function playDialTurn(): void {
  const ctx = getAudioContext()
  if (!ctx) return
  const now = ctx.currentTime

  try {
    // Sharp mechanical gear click
    playNoiseBurst(ctx, now, 0.028, 3200, 2.5, 0.14)

    const tick = ctx.createOscillator()
    const tickGain = ctx.createGain()
    tick.type = "square"
    tick.frequency.setValueAtTime(640, now)
    tick.frequency.exponentialRampToValueAtTime(195, now + 0.026)
    tickGain.gain.setValueAtTime(0.11, now)
    tickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.03)
    tick.connect(tickGain).connect(ctx.destination)
    tick.start(now)
    tick.stop(now + 0.034)

    // Clean alien DNA hologram blip
    const chirp = ctx.createOscillator()
    const chirpGain = ctx.createGain()
    chirp.type = "sine"
    chirp.frequency.setValueAtTime(920, now + 0.01)
    chirp.frequency.exponentialRampToValueAtTime(1380, now + 0.065)
    chirpGain.gain.setValueAtTime(0.08, now + 0.01)
    chirpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08)
    chirp.connect(chirpGain).connect(ctx.destination)
    chirp.start(now + 0.01)
    chirp.stop(now + 0.085)
  } catch {
    // Ignore
  }
}

/**
 * Heavy wrist-slam impact + Classic 2005 green DNA transformation energy surge.
 */
export function playTransform(): void {
  const ctx = getAudioContext()
  if (!ctx) return
  const now = ctx.currentTime

  try {
    // 1. Sub-bass wrist slam + metallic impact transient
    const slam = ctx.createOscillator()
    const slamGain = ctx.createGain()
    slam.type = "sine"
    slam.frequency.setValueAtTime(155, now)
    slam.frequency.exponentialRampToValueAtTime(36, now + 0.24)
    slamGain.gain.setValueAtTime(0.38, now)
    slamGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28)
    slam.connect(slamGain).connect(ctx.destination)
    slam.start(now)
    slam.stop(now + 0.3)

    playNoiseBurst(ctx, now, 0.16, 1500, 1.2, 0.22)

    // 2. Dual-oscillator DNA energy surge (fundamental + fifth harmonic)
    const surge = ctx.createOscillator()
    const surge2 = ctx.createOscillator()
    const surgeFilter = ctx.createBiquadFilter()
    const surgeGain = ctx.createGain()

    surge.type = "sawtooth"
    surge2.type = "triangle"
    surge.frequency.setValueAtTime(140, now + 0.03)
    surge.frequency.exponentialRampToValueAtTime(780, now + 0.56)
    surge2.frequency.setValueAtTime(210, now + 0.03)
    surge2.frequency.exponentialRampToValueAtTime(1170, now + 0.56)

    surgeFilter.type = "bandpass"
    surgeFilter.frequency.setValueAtTime(380, now + 0.03)
    surgeFilter.frequency.exponentialRampToValueAtTime(3200, now + 0.54)
    surgeFilter.Q.setValueAtTime(2.6, now + 0.03)

    surgeGain.gain.setValueAtTime(0.001, now + 0.03)
    surgeGain.gain.linearRampToValueAtTime(0.2, now + 0.11)
    surgeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.74)

    surge.connect(surgeFilter)
    surge2.connect(surgeFilter)
    surgeFilter.connect(surgeGain).connect(ctx.destination)

    surge.start(now + 0.03)
    surge2.start(now + 0.03)
    surge.stop(now + 0.76)
    surge2.stop(now + 0.76)

    // 3. Shimmering green flash peak ring
    const shimmer = ctx.createOscillator()
    const shimmerGain = ctx.createGain()
    shimmer.type = "sine"
    shimmer.frequency.setValueAtTime(1560, now + 0.28)
    shimmer.frequency.exponentialRampToValueAtTime(880, now + 0.72)
    shimmerGain.gain.setValueAtTime(0.001, now + 0.28)
    shimmerGain.gain.linearRampToValueAtTime(0.085, now + 0.34)
    shimmerGain.gain.exponentialRampToValueAtTime(0.001, now + 0.74)
    shimmer.connect(shimmerGain).connect(ctx.destination)
    shimmer.start(now + 0.28)
    shimmer.stop(now + 0.76)
  } catch {
    // Ignore
  }
}

/**
 * Classic 4-pulse red-mode Omnitrix time-out / de-transform power-down chirp.
 */
export function playTimeout(): void {
  const ctx = getAudioContext()
  if (!ctx) return
  const now = ctx.currentTime

  try {
    const notes = [880, 698, 523, 349]
    notes.forEach((freq, i) => {
      const t = now + i * 0.082
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = "triangle"
      osc.frequency.setValueAtTime(freq, t)
      gain.gain.setValueAtTime(0.13, t)
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.075)
      osc.connect(gain).connect(ctx.destination)
      osc.start(t)
      osc.stop(t + 0.08)
    })
  } catch {
    // Ignore
  }
}
