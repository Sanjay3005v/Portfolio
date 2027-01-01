let audioCtx: AudioContext | null = null

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null
  if (!audioCtx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (Ctor) audioCtx = new Ctor()
  }
  if (audioCtx && audioCtx.state === "suspended") {
    void audioCtx.resume()
  }
  return audioCtx
}

export function playKeyTick(muted: boolean, pitchOffset = 0) {
  if (muted) return
  const ctx = getCtx()
  if (!ctx) return
  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = "triangle"
  osc.frequency.setValueAtTime(760 + pitchOffset * 90, now)
  osc.frequency.exponentialRampToValueAtTime(220, now + 0.025)
  gain.gain.setValueAtTime(0.035, now)
  gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.028)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + 0.03)
}

export function playEpisodeChime(muted: boolean, baseHz = 440) {
  if (muted) return
  const ctx = getCtx()
  if (!ctx) return
  const now = ctx.currentTime
  const freqs = [baseHz, baseHz * 1.25, baseHz * 1.5]
  freqs.forEach((f, idx) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = "sine"
    const start = now + idx * 0.055
    osc.frequency.setValueAtTime(f, start)
    gain.gain.setValueAtTime(0.001, start)
    gain.gain.linearRampToValueAtTime(0.04, start + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0005, start + 0.35)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(start)
    osc.stop(start + 0.36)
  })
}
