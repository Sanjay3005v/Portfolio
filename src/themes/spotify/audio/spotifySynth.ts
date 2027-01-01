// Gentle Web Audio lo-fi chord pulse for the Spotify player (only plays on explicit user Play + unmuted)
let ctx: AudioContext | null = null
let intervalId: number | null = null
let currentVolume = 0.35

const CHORDS = [
  [261.63, 329.63, 392.0, 493.88], // Cmaj7
  [220.0, 261.63, 329.63, 392.0], // Am7
  [174.61, 220.0, 261.63, 349.23], // Fmaj7
  [196.0, 246.94, 293.66, 392.0], // G6
]
let chordIdx = 0

function playSoftChord() {
  if (!ctx || ctx.state !== "running" || currentVolume <= 0.01) return
  const now = ctx.currentTime
  const chord = CHORDS[chordIdx % CHORDS.length]
  chordIdx += 1

  chord.forEach((freq, idx) => {
    if (!ctx) return
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = "sine"
    osc.frequency.setValueAtTime(freq, now + idx * 0.03)

    const peak = Math.min(0.035, currentVolume * 0.04)
    gain.gain.setValueAtTime(0.0001, now + idx * 0.03)
    gain.gain.exponentialRampToValueAtTime(peak, now + idx * 0.03 + 0.18)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now + idx * 0.03)
    osc.stop(now + 2.3)
  })
}

export function setSynthVolume(vol: number) {
  currentVolume = Math.max(0, Math.min(1, vol))
}

export function startAmbientPulse() {
  if (typeof window === "undefined") return
  try {
    if (!ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (!AudioCtx) return
      ctx = new AudioCtx()
    }
    if (ctx.state === "suspended") {
      void ctx.resume()
    }
    if (intervalId !== null) return
    playSoftChord()
    intervalId = window.setInterval(playSoftChord, 2600)
  } catch {
    // Ignore audio context restrictions
  }
}

export function stopAmbientPulse() {
  if (intervalId !== null) {
    window.clearInterval(intervalId)
    intervalId = null
  }
}
