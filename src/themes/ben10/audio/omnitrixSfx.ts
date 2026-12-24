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

/**
 * Classic OS Omnitrix pneumatic pop-up latch + rising energy hum.
 */
export function playPopup(): void {
  const ctx = getAudioContext()
  if (!ctx) return
  const now = ctx.currentTime

  try {
    // Latch click
    const clickOsc = ctx.createOscillator()
    const clickGain = ctx.createGain()
    clickOsc.type = "triangle"
    clickOsc.frequency.setValueAtTime(160, now)
    clickOsc.frequency.exponentialRampToValueAtTime(55, now + 0.05)
    clickGain.gain.setValueAtTime(0.24, now)
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055)
    clickOsc.connect(clickGain).connect(ctx.destination)
    clickOsc.start(now)
    clickOsc.stop(now + 0.06)

    // Rising sci-fi pop-up sweep
    const sweepOsc = ctx.createOscillator()
    const sweepGain = ctx.createGain()
    sweepOsc.type = "sawtooth"
    sweepOsc.frequency.setValueAtTime(210, now + 0.02)
    sweepOsc.frequency.exponentialRampToValueAtTime(680, now + 0.24)

    const filter = ctx.createBiquadFilter()
    filter.type = "bandpass"
    filter.frequency.setValueAtTime(900, now + 0.02)
    filter.Q.setValueAtTime(3.2, now + 0.02)

    sweepGain.gain.setValueAtTime(0.001, now + 0.02)
    sweepGain.gain.linearRampToValueAtTime(0.14, now + 0.06)
    sweepGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3)

    sweepOsc.connect(filter).connect(sweepGain).connect(ctx.destination)
    sweepOsc.start(now + 0.02)
    sweepOsc.stop(now + 0.32)

    // Clean top chime
    const ping = ctx.createOscillator()
    const pingGain = ctx.createGain()
    ping.type = "sine"
    ping.frequency.setValueAtTime(1040, now + 0.14)
    pingGain.gain.setValueAtTime(0.08, now + 0.14)
    pingGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34)
    ping.connect(pingGain).connect(ctx.destination)
    ping.start(now + 0.14)
    ping.stop(now + 0.35)
  } catch {
    // Ignore audio errors on restricted environments
  }
}

/**
 * Crisp mechanical bezel ratchet click + DNA selection blip.
 */
export function playDialTurn(): void {
  const ctx = getAudioContext()
  if (!ctx) return
  const now = ctx.currentTime

  try {
    // Mechanical ratchet tick
    const tick = ctx.createOscillator()
    const tickGain = ctx.createGain()
    tick.type = "square"
    tick.frequency.setValueAtTime(520, now)
    tick.frequency.exponentialRampToValueAtTime(180, now + 0.028)
    tickGain.gain.setValueAtTime(0.11, now)
    tickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.032)
    tick.connect(tickGain).connect(ctx.destination)
    tick.start(now)
    tick.stop(now + 0.035)

    // Alien silhouette hologram chirp
    const chirp = ctx.createOscillator()
    const chirpGain = ctx.createGain()
    chirp.type = "sine"
    chirp.frequency.setValueAtTime(840, now + 0.01)
    chirp.frequency.exponentialRampToValueAtTime(1260, now + 0.06)
    chirpGain.gain.setValueAtTime(0.075, now + 0.01)
    chirpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075)
    chirp.connect(chirpGain).connect(ctx.destination)
    chirp.start(now + 0.01)
    chirp.stop(now + 0.08)
  } catch {
    // Ignore
  }
}

/**
 * Slam-down impact + green DNA transformation surge.
 */
export function playTransform(): void {
  const ctx = getAudioContext()
  if (!ctx) return
  const now = ctx.currentTime

  try {
    // Sub-bass slam thud
    const slam = ctx.createOscillator()
    const slamGain = ctx.createGain()
    slam.type = "sine"
    slam.frequency.setValueAtTime(140, now)
    slam.frequency.exponentialRampToValueAtTime(38, now + 0.22)
    slamGain.gain.setValueAtTime(0.35, now)
    slamGain.gain.exponentialRampToValueAtTime(0.001, now + 0.26)
    slam.connect(slamGain).connect(ctx.destination)
    slam.start(now)
    slam.stop(now + 0.28)

    // Resonant green energy surge
    const surge = ctx.createOscillator()
    const surge2 = ctx.createOscillator()
    const surgeFilter = ctx.createBiquadFilter()
    const surgeGain = ctx.createGain()

    surge.type = "sawtooth"
    surge2.type = "triangle"
    surge.frequency.setValueAtTime(165, now + 0.03)
    surge.frequency.exponentialRampToValueAtTime(660, now + 0.45)
    surge2.frequency.setValueAtTime(247, now + 0.03)
    surge2.frequency.exponentialRampToValueAtTime(990, now + 0.45)

    surgeFilter.type = "bandpass"
    surgeFilter.frequency.setValueAtTime(420, now + 0.03)
    surgeFilter.frequency.exponentialRampToValueAtTime(2400, now + 0.42)
    surgeFilter.Q.setValueAtTime(2.4, now + 0.03)

    surgeGain.gain.setValueAtTime(0.001, now + 0.03)
    surgeGain.gain.linearRampToValueAtTime(0.18, now + 0.1)
    surgeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.62)

    surge.connect(surgeFilter)
    surge2.connect(surgeFilter)
    surgeFilter.connect(surgeGain).connect(ctx.destination)

    surge.start(now + 0.03)
    surge2.start(now + 0.03)
    surge.stop(now + 0.64)
    surge2.stop(now + 0.64)
  } catch {
    // Ignore
  }
}

/**
 * Classic 3-step descending Omnitrix power-down / de-transform chirp.
 */
export function playTimeout(): void {
  const ctx = getAudioContext()
  if (!ctx) return
  const now = ctx.currentTime

  try {
    const notes = [740, 554, 370]
    notes.forEach((freq, i) => {
      const t = now + i * 0.085
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = "triangle"
      osc.frequency.setValueAtTime(freq, t)
      gain.gain.setValueAtTime(0.12, t)
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08)
      osc.connect(gain).connect(ctx.destination)
      osc.start(t)
      osc.stop(t + 0.085)
    })
  } catch {
    // Ignore
  }
}
