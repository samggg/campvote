// Unlock audio during the confirmation click; play only after the vote is saved.
export function prepareVoteSound() {
  let context: AudioContext | undefined
  const dispose = () => {
    if (context && context.state !== 'closed') void context.close().catch(() => {})
  }

  try {
    context = new AudioContext()
    const audio = context
    const ready = audio.resume().then(() => true, () => false)
    return {
      dispose,
      play: () => {
        void ready.then(enabled => {
          if (!enabled || audio.state !== 'running') { dispose(); return }
          try {
            const start = audio.currentTime + 0.02
            // Three brief electronic pulses followed by the final confirmation tone.
            const notes = [
              { offset: 0, duration: 0.09, frequency: 880 },
              { offset: 0.13, duration: 0.09, frequency: 880 },
              { offset: 0.26, duration: 0.09, frequency: 880 },
              { offset: 0.42, duration: 0.48, frequency: 1320 },
            ]
            notes.forEach((note, index) => {
              const oscillator = audio.createOscillator()
              const gain = audio.createGain()
              const from = start + note.offset
              const end = from + note.duration
              oscillator.type = 'triangle'
              oscillator.frequency.value = note.frequency
              gain.gain.setValueAtTime(0, from)
              gain.gain.linearRampToValueAtTime(0.12, from + 0.008)
              gain.gain.setValueAtTime(0.12, end - 0.025)
              gain.gain.linearRampToValueAtTime(0, end)
              oscillator.connect(gain)
              gain.connect(audio.destination)
              oscillator.onended = () => {
                oscillator.disconnect()
                gain.disconnect()
                if (index === notes.length - 1) dispose()
              }
              oscillator.start(from)
              oscillator.stop(end)
            })
          } catch { dispose() }
        }).catch(dispose)
      },
    }
  } catch {
    dispose()
    // Sound is optional: unsupported or blocked audio must never interrupt voting.
    return { play: () => {}, dispose }
  }
}
