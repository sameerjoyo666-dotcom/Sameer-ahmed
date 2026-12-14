/** The tune of a Karachi bus horn. */
export function playHorn(audio: AudioContext) {
  const now = audio.currentTime + 0.02
  const out = audio.createGain()
  out.gain.value = 0.09
  out.connect(audio.destination)
  const tune = [587, 740, 880, 740, 880, 988]
  tune.forEach((pitch, i) => {
    const at = now + i * 0.11
    const long = i === tune.length - 1 ? 0.32 : 0.1
    for (const [k, detune] of [[1, 0], [1.26, 6]] as const) {
      const voice = audio.createOscillator()
      const level = audio.createGain()
      voice.type = "sawtooth"
      voice.frequency.value = pitch * k * 0.5
      voice.detune.value = detune
      level.gain.setValueAtTime(0, at)
      level.gain.linearRampToValueAtTime(0.7, at + 0.012)
      level.gain.setValueAtTime(0.7, at + long - 0.03)
      level.gain.linearRampToValueAtTime(0, at + long)
      voice.connect(level).connect(out)
      voice.start(at)
      voice.stop(at + long + 0.02)
    }
  })
}
