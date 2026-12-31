import type { FFmpeg } from '@ffmpeg/ffmpeg';
import { explainFailure } from './media';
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

/** Runs FFmpeg on one file, all inside this browser. */
export async function runMedia({ file, name, output, type, args }: MediaJob, { onProgress, signal }: JobOptions = {}): Promise<Blob> {
  const ffmpeg = await load();
  signal?.throwIfAborted();
  const input = `input.${/\.(\w{1,5})$/.exec(name)?.[1] ?? 'bin'}`;
  const result = `output.${output.split('.').pop()}`;
  const log: string[] = [];
  const onLog = ({ message }: { message: string }) => { log.push(message); if (log.length > 60) log.shift(); };
  const report = ({ progress }: { progress: number }) => onProgress?.(Math.min(1, Math.max(0, progress)));
  // Stopping FFmpeg midway means discarding it. The next job loads it again from the browser's cache.
  const stop = () => { ffmpeg.terminate(); loading = undefined; };
  signal?.addEventListener('abort', stop);
  ffmpeg.on('log', onLog);
  ffmpeg.on('progress', report);
  try {
    await ffmpeg.writeFile(input, new Uint8Array(await file.arrayBuffer()));
    const code = await ffmpeg.exec(['-hide_banner', '-y', ...args(input, result)]);
    const data = code === 0 ? ((await ffmpeg.readFile(result)) as Uint8Array<ArrayBuffer>) : undefined;
    if (!data?.length) throw explainFailure(log);
    return new Blob([data], { type });
  } catch (error) {
    signal?.throwIfAborted();
    // After running out of memory FFmpeg can't be trusted, so the next job starts fresh.
    if (error instanceof WebAssembly.RuntimeError || /memory|abort|crash/i.test(String(error))) stop();
    throw error;
  } finally {
    signal?.removeEventListener('abort', stop);
    if (ffmpeg.loaded) {
      ffmpeg.off('log', onLog);
      ffmpeg.off('progress', report);
      await Promise.allSettled([ffmpeg.deleteFile(input), ffmpeg.deleteFile(result)]);
    }
  }
}
