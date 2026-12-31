'use client';

import { Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { NumberField, RangeField, SelectField } from '@/components/tools/fields';
import { noteName } from '@/lib/processing/media';
import { unlockSound } from '@/lib/processing/sound';

/** The slider moves in equal musical steps, the way hearing works. */
const toSlider = (frequency: number) => Math.round((Math.log(frequency / 20) / Math.log(1000)) * 1000);
const fromSlider = (value: number) => Math.round(20 * 1000 ** (value / 1000));

export default function Tone() {
  const [frequency, setFrequency] = useState('440');
  const [shape, setShape] = useState<'sine' | 'triangle' | 'square' | 'sawtooth'>('sine');
  const [volume, setVolume] = useState(20);
  const [playing, setPlaying] = useState(false);
  const sound = useRef<{ tone: OscillatorNode; gain: GainNode }>(undefined);
  const hertz = Number(frequency);
  const valid = hertz >= 20 && hertz <= 20_000;
  const level = (volume / 100) ** 2;

  function stop() {
    const current = sound.current;
    if (!current) return;
    sound.current = undefined;
    // A short fade avoids a click.
    const now = current.gain.context.currentTime;
    current.gain.gain.setTargetAtTime(0, now, 0.015);
    current.tone.stop(now + 0.12);
  }
  useEffect(() => stop, []);
  useEffect(() => {
    const current = sound.current;
    if (!current) return;
    const now = current.gain.context.currentTime;
    if (valid) current.tone.frequency.setTargetAtTime(hertz, now, 0.01);
    current.tone.type = shape;
    current.gain.gain.setTargetAtTime(level, now, 0.02);
  }, [hertz, valid, shape, level]);
  function toggle() {
    if (playing) stop();
    else {
      const audio = unlockSound();
      const tone = new OscillatorNode(audio, { frequency: hertz, type: shape });
      const gain = new GainNode(audio, { gain: 0 });
      gain.gain.setTargetAtTime(level, audio.currentTime, 0.02);
      tone.connect(gain).connect(audio.destination);
      tone.start();
      sound.current = { tone, gain };
    }
    setPlaying(!playing);
  }
  return (
    <>
      <div className="timer">
        <p className="timer-clock" style={{ fontSize: 'clamp(3rem, 12vw, 5rem)' }}>{valid ? `${hertz} Hz` : '–'}</p>
        <p>{valid && `Nearest note: ${noteName(hertz)}`}</p>
        <button type="button" className="button" onClick={toggle} disabled={!valid && !playing}>{playing ? <><Pause size={20} aria-hidden="true" />Stop</> : <><Play size={20} aria-hidden="true" />Play</>}</button>
      </div>
      <p className="alert">Start quietly, above all with headphones. High notes can harm your hearing even when they don’t sound loud.</p>
      <div className="field"><label htmlFor="tone-slider">Pitch</label><input id="tone-slider" type="range" min={0} max={1000} value={valid ? toSlider(hertz) : 0} aria-valuetext={`${hertz} hertz`} onChange={(event) => setFrequency(String(fromSlider(Number(event.target.value))))} /></div>
      <div className="controls">
        <NumberField label="Frequency" unit="Hz" value={frequency} onChange={setFrequency} min={20} max={20_000} error={valid ? undefined : 'Enter a number from 20 to 20,000.'} />
        <SelectField label="Sound" value={shape} onChange={setShape} options={{ sine: 'Sine, pure and smooth', triangle: 'Triangle, soft', square: 'Square, hollow', sawtooth: 'Sawtooth, buzzy' }} />
      </div>
      <RangeField label="Volume" value={volume} onChange={setVolume} min={1} max={100} unit="%" />
    </>
  );
}
