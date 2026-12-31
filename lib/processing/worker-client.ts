import { ToolError } from './errors';
import type { Jobs, Progress, WorkerReply } from './worker-host';

export interface JobOptions {
  onProgress?: Progress;
  signal?: AbortSignal;
  /** Stops a job that takes longer than this, in milliseconds. */
  timeout?: number;
}

/**
 * Runs one job in its own worker, then discards the worker. That frees all of the job's memory
 * and makes cancelling reliable, even in the middle of a calculation.
 */
export const workerCaller =
  <J extends Jobs>(create: () => Worker) =>
  <N extends keyof J & string>(name: N, args: Parameters<J[N]>[0], { onProgress, signal, timeout }: JobOptions = {}) =>
    new Promise<Awaited<ReturnType<J[N]>>>((resolve, reject) => {
      const worker = create();
      const finish = (settle: () => void) => {
        worker.terminate();
        clearTimeout(timer);
        signal?.removeEventListener('abort', cancel);
        settle();
      };
      const cancel = () => finish(() => reject(new DOMException('Cancelled', 'AbortError')));
      const timer = timeout ? setTimeout(() => finish(() => reject(new ToolError('This took too long, so we stopped it.'))), timeout) : undefined;
      if (signal?.aborted) return cancel();
      signal?.addEventListener('abort', cancel);
      worker.onmessage = ({ data }: MessageEvent<WorkerReply>) => {
        if ('progress' in data) onProgress?.(data.progress);
        else if ('error' in data) finish(() => reject(new ToolError(data.error)));
        else finish(() => resolve(data.result as Awaited<ReturnType<J[N]>>));
      };
      worker.onerror = (event) => finish(() => reject(new Error(event.message || 'The worker could not start')));
      worker.postMessage({ name, args });
    });
