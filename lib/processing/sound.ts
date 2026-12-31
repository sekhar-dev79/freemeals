let context: AudioContext | undefined;

/** Browsers only allow sound after a click or key press, so this must be called from one. */
export function unlockSound(): AudioContext {
  context ??= new AudioContext();
  void context.resume();
  return context;
}
/** Two soft notes. */
export function chime() {
  const audio = unlockSound();
  for (const [i, pitch] of [660, 880].entries()) {
    const start = audio.currentTime + i * 0.25;
    const note = new OscillatorNode(audio, { frequency: pitch });
    const volume = new GainNode(audio, { gain: 0 });
    volume.gain.setValueAtTime(0, start);
    volume.gain.linearRampToValueAtTime(0.25, start + 0.02);
    volume.gain.exponentialRampToValueAtTime(0.001, start + 0.9);
    note.connect(volume).connect(audio.destination);
    note.start(start);
    note.stop(start + 1);
  }
}
