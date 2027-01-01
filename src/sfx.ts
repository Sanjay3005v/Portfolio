let ctx: AudioContext | null = null

function playTone(freq: number, duration: number, type: OscillatorType = "square", gain = 0.04) {
  try {
    if (!ctx) {
      ctx = new AudioContext()
    }
    if (ctx.state === "suspended") {
      void ctx.resume()
    }
    const osc = ctx.createOscillator()
    const vol = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, ctx.currentTime)
    vol.gain.setValueAtTime(gain, ctx.currentTime)
    vol.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)
    osc.connect(vol)
    vol.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + duration)
  } catch {
    // Ignore audio errors if blocked by browser autoplay policy
  }
}

export function playStageJump() {
  playTone(440, 0.06, "square", 0.035)
  setTimeout(() => playTone(660, 0.09, "square", 0.035), 55)
}
