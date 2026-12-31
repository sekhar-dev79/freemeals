import { ToolError } from './errors';

export const AUDIO_FORMATS = {
  mp3: { label: 'MP3', mime: 'audio/mpeg', codec: (rate: string) => ['-c:a', 'libmp3lame', '-b:a', rate] },
  m4a: { label: 'M4A', mime: 'audio/mp4', codec: (rate: string) => ['-c:a', 'aac', '-b:a', rate, '-movflags', '+faststart'] },
  ogg: { label: 'OGG', mime: 'audio/ogg', codec: (rate: string) => ['-c:a', 'libvorbis', '-b:a', rate] },
  wav: { label: 'WAV', mime: 'audio/wav', codec: () => ['-c:a', 'pcm_s16le'] },
} as const;
export type AudioFormat = keyof typeof AUDIO_FORMATS;
export const AUDIO_LABELS = { mp3: 'MP3', m4a: 'M4A', ogg: 'OGG', wav: 'WAV' } satisfies Record<AudioFormat, string>;

/** The format a file already has, so an edited copy stays the same kind. MP3 when it isn't one we write. */
export const formatOf = (name: string): AudioFormat => {
  const extension = name.split('.').pop()?.toLowerCase() ?? '';
  return extension in AUDIO_FORMATS ? (extension as AudioFormat) : 'mp3';
};

/** "1:02:03.5", "2:03" or "3.5" as seconds. */
export function parseTime(text: string): number | undefined {
  const match = /^(?:(?:(\d+):)?(\d{1,2}):)?(\d+(?:\.\d+)?)$/.exec(text.trim());
  if (!match) return undefined;
  const [hours, minutes, seconds] = [Number(match[1] ?? 0), Number(match[2] ?? 0), Number(match[3])];
  return match[2] !== undefined && seconds >= 60 ? undefined : hours * 3600 + minutes * 60 + seconds;
}
export function formatTime(seconds: number): string {
  const tenths = Math.max(0, Math.round(seconds * 10));
  const [h, m, s] = [Math.floor(tenths / 36_000), Math.floor(tenths / 600) % 60, Math.floor(tenths / 10) % 60];
  return `${h ? `${h}:${String(m).padStart(2, '0')}` : m}:${String(s).padStart(2, '0')}${tenths % 10 ? `.${tenths % 10}` : ''}`;
}

/** The part of a recording to keep, in seconds. */
export interface Range {
  start: number;
  end: number;
}
// Placed before the input, these seek quickly and stop reading at the end.
const seek = ({ start, end }: Range) => ['-ss', start.toFixed(3), '-to', end.toFixed(3)];
const AUDIO_ONLY = ['-map', '0:a:0', '-vn', '-map_metadata', '0'];

export const audioArgs = (input: string, output: string, format: AudioFormat, { bitrate = '192k', range, filter }: { bitrate?: string; range?: Range; filter?: string } = {}) => [
  ...(range ? seek(range) : []), '-i', input, ...AUDIO_ONLY, ...(filter ? ['-af', filter] : []), ...AUDIO_FORMATS[format].codec(bitrate), output,
];
const LIMITER = 'alimiter=limit=0.8:level=false:attack=5:release=60';
/**
 * Lifts quiet passages towards the loud ones. The first gain brings any recording to the same
 * starting level, and the last setting leaves near-silence alone so that hiss isn't lifted too.
 */
const evenFilter = (measured: number) => `volume=${(-20 - measured).toFixed(2)}dB,dynaudnorm=f=250:g=9:p=0.6:m=25:r=0.15:t=0.01`;

/**
 * Finds the filter that brings a recording to an exact loudness in LUFS, the unit broadcasters
 * use. Tools that adjust as they go can miss by 3 units, so this measures, corrects and measures again.
 */
export async function planLoudness(target: number, measure: (filter?: string) => Promise<number>, corrections = 2): Promise<{ filter: string; before: number; after: number }> {
  const before = await measure();
  if (!(before > -69)) throw new ToolError('This recording is silent, or nearly so.');
  const even = evenFilter(before);
  let gain = target - (await measure(even));
  const build = () => `${even},volume=${gain.toFixed(2)}dB,${LIMITER}`;
  let best = { filter: build(), after: await measure(build()) };
  for (let i = 0; i < corrections && Math.abs(target - best.after) > 0.2; i++) {
    gain += target - best.after;
    const next = { filter: build(), after: await measure(build()) };
    // The limiter can only do so much. Stop when more gain no longer helps.
    if (Math.abs(target - next.after) >= Math.abs(target - best.after)) break;
    best = next;
  }
  return { ...best, before };
}
/** Reads the result FFmpeg's loudness meter prints. */
export function readLoudness(log: string[]): number {
  const found = log.join('\n').match(/Integrated loudness:\s+I:\s+(-?[\d.]+|-inf|nan) LUFS/);
  return found ? Number(found[1]!.replace('-inf', '-Infinity')) : NaN;
}
export const speedFilter = (speed: number) => `atempo=${speed}`;

export const trimVideoArgs = (input: string, output: string, range: Range, exact: boolean) => [
  ...seek(range), '-i', input, '-map', '0:v:0', '-map', '0:a:0?',
  ...(exact ? ['-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '23', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k'] : ['-c', 'copy', '-avoid_negative_ts', 'make_zero']),
  '-movflags', '+faststart', output,
];
/** Two passes in one: work out the best 256 colours, then draw with them. */
export const gifArgs = (input: string, output: string, range: Range, { width, fps }: { width: number; fps: number }) => [
  ...seek(range), '-i', input, '-an',
  '-filter_complex', `[0:v:0]fps=${fps},scale='min(${width},iw)':-2:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4`,
  '-loop', '0', output,
];

/** Loudest point in each slice, for drawing a waveform. */
export function peaks(samples: Float32Array, count: number): number[] {
  const size = samples.length / count;
  return Array.from({ length: count }, (_, i) => {
    let top = 0;
    // Looks at up to 400 samples a slice, which is plenty to see the shape.
    const step = Math.max(1, Math.floor(size / 400));
    for (let at = Math.floor(i * size); at < (i + 1) * size; at += step) top = Math.max(top, Math.abs(samples[at] ?? 0));
    return top;
  });
}

const NOTES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
/** The nearest musical note, with A4 at 440 Hz. */
export function noteName(frequency: number): string {
  const midi = Math.round(69 + 12 * Math.log2(frequency / 440));
  const cents = Math.round(1200 * Math.log2(frequency / (440 * 2 ** ((midi - 69) / 12))));
  return `${NOTES[((midi % 12) + 12) % 12]}${Math.floor(midi / 12) - 1}${cents ? ` ${cents > 0 ? '+' : '−'}${Math.abs(cents)} cents` : ''}`;
}

/** Turns what FFmpeg printed into something a person can act on. */
export function explainFailure(log: string[]): ToolError {
  const text = log.join('\n');
  if (/matches no streams|does not contain any stream|Output file #0 does not contain/i.test(text)) return new ToolError('There is no sound in this file.');
  if (/Invalid data found|moov atom not found|could not find codec/i.test(text)) return new ToolError('This file couldn’t be read. It may be damaged, or in a format this tool doesn’t support.');
  return new ToolError('This file couldn’t be processed. Try a shorter or smaller one, or a different format.');
}
