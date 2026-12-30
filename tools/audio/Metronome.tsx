'use client';

import { Hand, Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { NumberField, RangeField, SelectField } from '@/components/tools/fields';
import { unlockSound } from '@/lib/processing/sound';

const clamp = (bpm: number) => Math.min(300, Math.max(30, Math.round(bpm)));

export default function Metronome() {
  const [bpm, setBpm] = useState(100);
  const [typed, setTyped] = useState<string>();
  const [beats, setBeats] = useState<'1' | '2' | '3' | '4' | '5' | '6' | '7'>('4');
  const [playing, setPlaying] = useState(false);
  const [beat, setBeat] = useState(-1);
  const taps = useRef<number[]>([]);
  const settings = useRef({ bpm, beats: Number(beats) });
  useEffect(() => { settings.current = { bpm, beats: Number(beats) }; }, [bpm, beats]);

  useEffect(() => {
    if (!playing) return;
    const audio = unlockSound();
    let next = audio.currentTime + 0.08;
    let count = 0;
    const lights = new Set<ReturnType<typeof setTimeout>>();
    // Books each click slightly ahead on the audio clock, which is far steadier than page timers.
    const timer = setInterval(() => {
      while (next < audio.currentTime + 0.2) {
        const place = count % settings.current.beats;
        const click = new OscillatorNode(audio, { frequency: place === 0 ? 1500 : 1000 });
        const volume = new GainNode(audio, { gain: 0 });
        volume.gain.setValueAtTime(place === 0 ? 0.6 : 0.35, next);
        volume.gain.exponentialRampToValueAtTime(0.001, next + 0.05);
        click.connect(volume).connect(audio.destination);
        click.start(next);
        click.stop(next + 0.06);
        const light = setTimeout(() => { lights.delete(light); setBeat(place); }, Math.max(0, (next - audio.currentTime) * 1000));
        lights.add(light);
        next += 60 / settings.current.bpm;
        count++;
      }
    }, 40);
    return () => {
      clearInterval(timer);
      lights.forEach(clearTimeout);
      setBeat(-1);
    };
  }, [playing]);

  function tap() {
    const now = performance.now();
    taps.current = [...taps.current.filter((at) => now - at < 8000 && now - (taps.current.at(-1) ?? now) < 2500), now].slice(-6);
    if (taps.current.length > 1) setBpm(clamp(60_000 / ((now - taps.current[0]!) / (taps.current.length - 1))));
  }
  return (
    <>
      <div className="timer">
        <p className="timer-clock">{bpm}</p>
        <p>beats a minute</p>
        <div className="beats" aria-hidden="true">{Array.from({ length: Number(beats) }, (_, i) => <span key={i} data-on={beat === i} />)}</div>
        <div className="button-row">
          <button type="button" className="button" onClick={() => { unlockSound(); setPlaying(!playing); }}>{playing ? <><Pause size={20} aria-hidden="true" />Stop</> : <><Play size={20} aria-hidden="true" />Start</>}</button>
          <button type="button" className="button quiet" onClick={tap}><Hand size={20} aria-hidden="true" />Tap the tempo</button>
        </div>
      </div>
      <RangeField label="Tempo" value={bpm} onChange={setBpm} min={30} max={300} />
      <div className="controls">
        <div onBlur={() => setTyped(undefined)}><NumberField label="Exact tempo" value={typed ?? String(bpm)} min={30} max={300} step={1} onChange={(value) => { setTyped(value); if (Number(value) >= 30 && Number(value) <= 300) setBpm(clamp(Number(value))); }} hint="From 30 to 300." /></div>
        <SelectField label="Beats in a bar" value={beats} onChange={setBeats} options={{ 1: '1, no accent', 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7' }} />
      </div>
    </>
  );
}
