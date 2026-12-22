export function playTransmissionBeep() {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    const now = audioContext.currentTime

    const osc1 = audioContext.createOscillator()
    const osc2 = audioContext.createOscillator()
    const gain = audioContext.createGain()

    osc1.type = "sine"
    osc2.type = "sine"
    osc1.frequency.setValueAtTime(800, now)
    osc2.frequency.setValueAtTime(600, now)

    gain.gain.setValueAtTime(0.1, now)
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15)

    osc1.connect(gain)
    osc2.connect(gain)
    gain.connect(audioContext.destination)

    osc1.start(now)
    osc2.start(now)
    osc1.stop(now + 0.15)
    osc2.stop(now + 0.15)
  } catch (e) {
    // Audio context not available
  }
}

export function playDownloadProgress() {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    const now = audioContext.currentTime
    const duration = 2.5

    const osc = audioContext.createOscillator()
    const gain = audioContext.createGain()

    osc.type = "triangle"
    osc.frequency.setValueAtTime(200, now)
    osc.frequency.exponentialRampToValueAtTime(600, now + duration)

    gain.gain.setValueAtTime(0.05, now)
    gain.gain.setValueAtTime(0.08, now + duration * 0.9)
    gain.gain.exponentialRampToValueAtTime(0.01, now + duration)

    osc.connect(gain)
    gain.connect(audioContext.destination)

    osc.start(now)
    osc.stop(now + duration)
  } catch (e) {
    // Audio context not available
  }
}

export function playSuccessChime() {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    const now = audioContext.currentTime

    const notes = [1046.5, 1318.51, 1567.98]
    const noteDuration = 0.2
    const gapDuration = 0.05

    notes.forEach((freq, idx) => {
      const startTime = now + idx * (noteDuration + gapDuration)
      const osc = audioContext.createOscillator()
      const gain = audioContext.createGain()

      osc.type = "sine"
      osc.frequency.setValueAtTime(freq, startTime)

      gain.gain.setValueAtTime(0.1, startTime)
      gain.gain.exponentialRampToValueAtTime(0.01, startTime + noteDuration)

      osc.connect(gain)
      gain.connect(audioContext.destination)

      osc.start(startTime)
      osc.stop(startTime + noteDuration)
    })
  } catch (e) {
    // Audio context not available
  }
}
