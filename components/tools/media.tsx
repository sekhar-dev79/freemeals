'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import { formatTime, parseTime, peaks, type Range } from '@/lib/processing/media';
import { TextField } from './fields';
import type { FileKind } from './FileDropzone';

export const AUDIO_FILE: FileKind = { accept: 'audio/*,.mp3,.wav,.ogg,.oga,.opus,.m4a,.aac,.flac,.wma,.amr,.webm', label: 'audio' };
export const VIDEO_FILE: FileKind = { accept: 'video/*,.mp4,.mov,.mkv,.webm,.avi,.3gp,.m4v', label: 'video' };

/** A link to a file on this device, for playing it on the page. */
export function useObjectUrl(blob?: Blob): string | undefined {
  const [state, setState] = useState<{ blob: Blob; url: string }>();
  useEffect(() => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the link must be created and removed together
    setState({ blob, url });
    return () => URL.revokeObjectURL(url);
  }, [blob]);
  return state && state.blob === blob ? state.url : undefined;
}

export const FirstUse = () => <p className="hint">The first time, your browser fetches the media engine, which is about 12 MB. After that it starts quickly. Your files stay on this device.</p>;

function TimeField({ label, value, max, onChange }: { label: string; value: number; max: number; onChange: (value: number) => void }) {
  const [text, setText] = useState<string>();
  const parsed = text === undefined ? value : parseTime(text);
  const bad = parsed === undefined || parsed > max + 0.05;
  return (
    <div onBlur={() => setText(undefined)}>
      <TextField label={label} value={text ?? formatTime(value)} error={bad ? `Write it like 1:05, up to ${formatTime(max)}.` : undefined}
        onChange={(next) => { setText(next); const time = parseTime(next); if (time !== undefined && time <= max + 0.05) onChange(Math.min(time, max)); }} />
    </div>
  );
}

/** Picks a start and end. Sliders for touch, boxes for exact times. */
export function TimeRange({ range, duration, onChange }: { range: Range; duration: number; onChange: (range: Range) => void }) {
  const least = Math.min(0.1, duration);
  const setStart = (start: number) => onChange({ start: Math.min(start, duration - least), end: Math.max(range.end, Math.min(duration, start + least)) });
  const setEnd = (end: number) => onChange({ start: Math.min(range.start, Math.max(0, end - least)), end: Math.max(end, least) });
  return (
    <div className="time-range">
      <input type="range" min={0} max={duration} step={0.1} value={range.start} aria-label="Start" aria-valuetext={formatTime(range.start)} onChange={(event) => setStart(Number(event.target.value))} />
      <input type="range" min={0} max={duration} step={0.1} value={range.end} aria-label="End" aria-valuetext={formatTime(range.end)} onChange={(event) => setEnd(Number(event.target.value))} />
      <div className="controls">
        <TimeField label="Start at" value={range.start} max={duration} onChange={setStart} />
        <TimeField label="End at" value={range.end} max={duration} onChange={setEnd} />
      </div>
      <p role="status">Keeping {formatTime(range.end - range.start)}</p>
    </div>
  );
}

/** Pauses at the end of the chosen part. */
export function useStopAt(media: RefObject<HTMLMediaElement | null>, end: number) {
  useEffect(() => {
    const element = media.current;
    if (!element) return;
    const check = () => { if (!element.paused && element.currentTime >= end) element.pause(); };
    element.addEventListener('timeupdate', check);
    return () => element.removeEventListener('timeupdate', check);
  }, [media, end]);
}
export function playFrom(element: HTMLMediaElement | null, start: number) {
  if (!element) return;
  element.currentTime = start;
  void element.play();
}

export interface Decoded {
  duration: number;
  shape: number[];
}
/** Reads an audio file's length and shape. `failed` means this browser can't play the format. */
export function useDecoded(file?: File): { decoded?: Decoded; failed: boolean } {
  const [state, setState] = useState<{ file: File; decoded?: Decoded }>();
  useEffect(() => {
    if (!file) return;
    let current = true;
    void (async () => {
      let decoded: Decoded | undefined;
      try {
        // A low sample rate keeps an hour of audio from filling the memory.
        const audio = await new OfflineAudioContext(1, 1, 8000).decodeAudioData(await file.arrayBuffer());
        decoded = { duration: audio.duration, shape: peaks(audio.getChannelData(0), 300) };
      } catch {}
      if (current) setState({ file, decoded });
    })();
    return () => { current = false; };
  }, [file]);
  const loaded = state?.file === file ? state : undefined;
  return { decoded: loaded?.decoded, failed: Boolean(loaded && !loaded.decoded) };
}

export function Waveform({ shape, duration, range }: { shape: number[]; duration: number; range: Range }) {
  const top = Math.max(0.01, ...shape);
  const kept = (i: number) => { const at = ((i + 0.5) / shape.length) * duration; return at >= range.start && at <= range.end; };
  const bars = (wanted: boolean) => shape.map((value, i) => (kept(i) === wanted ? `M${i + 0.5} ${50 - (value / top) * 46}V${50 + (value / top) * 46 + 1}` : '')).join('');
  return (
    <svg className="waveform" viewBox={`0 0 ${shape.length} 100`} preserveAspectRatio="none" role="img" aria-label="The shape of the sound, with the part you are keeping highlighted">
      <path d={bars(false)} className="wave-out" /><path d={bars(true)} className="wave-in" />
    </svg>
  );
}

/** Reads a video's length once the browser has opened it. */
export function useVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [duration, setDuration] = useState<number>();
  const [failed, setFailed] = useState(false);
  return { ref, duration, failed, events: { onLoadedMetadata: () => { const length = ref.current?.duration; if (length && Number.isFinite(length)) setDuration(length); else setFailed(true); }, onError: () => setFailed(true) } };
}
