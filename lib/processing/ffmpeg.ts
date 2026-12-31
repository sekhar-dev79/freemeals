import type { FFmpeg } from '@ffmpeg/ffmpeg';
import { explainFailure, readLoudness } from './media';
import type { JobOptions } from './worker-client';

const VENDOR = '/vendor/ffmpeg';
let loading: Promise<FFmpeg> | undefined;

/** Fetched only when a tool first needs it, then kept for as long as the page is open. */
function load(): Promise<FFmpeg> {
  loading ??= (async () => {
    const { FFmpeg } = await import('@ffmpeg/ffmpeg');
    const ffmpeg = new FFmpeg();
    const url = (file: string) => new URL(`${VENDOR}/${file}`, window.location.href).href;
    await ffmpeg.load({ classWorkerURL: url('worker.js'), coreURL: url('ffmpeg-core.js'), wasmURL: url('ffmpeg-core.wasm') });
    return ffmpeg;
  })();
  loading.catch(() => (loading = undefined));
  return loading;
}

export interface MediaJob {
  file: Blob;
  /** Only its extension matters. */
  name: string;
  output: string;
  type: string;
  args: (input: string, output: string) => string[];
}

/** Opens a file in FFmpeg, does some work with it, and tidies up. All inside this browser. */
async function withFile<T>(file: Blob, name: string, signal: AbortSignal | undefined, work: (exec: (args: string[], onProgress?: (done: number) => void) => Promise<string[]>, ffmpeg: FFmpeg, input: string) => Promise<T>): Promise<T> {
  const ffmpeg = await load();
  signal?.throwIfAborted();
  const input = `input.${/\.(\w{1,5})$/.exec(name)?.[1] ?? 'bin'}`;
  // Stopping FFmpeg midway means discarding it. The next job loads it again from the browser's cache.
  const stop = () => { ffmpeg.terminate(); loading = undefined; };
  signal?.addEventListener('abort', stop);
  const exec = async (args: string[], onProgress?: (done: number) => void) => {
    const log: string[] = [];
    const onLog = ({ message }: { message: string }) => { log.push(message); if (log.length > 80) log.shift(); };
    const report = ({ progress }: { progress: number }) => onProgress?.(Math.min(1, Math.max(0, progress)));
    ffmpeg.on('log', onLog);
    ffmpeg.on('progress', report);
    try {
      if ((await ffmpeg.exec(['-hide_banner', '-y', ...args])) !== 0) throw explainFailure(log);
      return log;
    } finally {
      ffmpeg.off('log', onLog);
      ffmpeg.off('progress', report);
    }
  };
  try {
    await ffmpeg.writeFile(input, new Uint8Array(await file.arrayBuffer()));
    return await work(exec, ffmpeg, input);
  } catch (error) {
    signal?.throwIfAborted();
    // After running out of memory FFmpeg can't be trusted, so the next job starts fresh.
    if (error instanceof WebAssembly.RuntimeError || /memory|abort|crash/i.test(String(error))) stop();
    throw error;
  } finally {
    signal?.removeEventListener('abort', stop);
    if (ffmpeg.loaded) await ffmpeg.deleteFile(input).catch(() => {});
  }
}

export const runMedia = ({ file, name, output, type, args }: MediaJob, { onProgress, signal }: JobOptions = {}): Promise<Blob> =>
  withFile(file, name, signal, async (exec, ffmpeg, input) => {
    const result = `output.${output.split('.').pop()}`;
    try {
      const log = await exec(args(input, result), onProgress);
      const data = (await ffmpeg.readFile(result)) as Uint8Array<ArrayBuffer>;
      if (!data.length) throw explainFailure(log);
      return new Blob([data], { type });
    } finally {
      if (ffmpeg.loaded) await ffmpeg.deleteFile(result).catch(() => {});
    }
  });

/** Measures the loudness of a file as a filter would leave it, without saving anything. */
export const measureLoudness = (file: Blob, name: string, filter: string | undefined, { onProgress, signal }: JobOptions = {}): Promise<number> =>
  withFile(file, name, signal, async (exec, _ffmpeg, input) => {
    const log = await exec(['-i', input, '-map', '0:a:0', '-vn', '-af', `${filter ? `${filter},` : ''}ebur128=framelog=quiet`, '-f', 'null', '-'], onProgress);
    return readLoudness(log);
  });
