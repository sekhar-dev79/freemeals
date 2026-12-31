import { ToolError, friendlyMessage } from './errors';

export type Progress = (done: number) => void;
// Arguments vary per job, and callers are checked against the exact types in worker-client.ts.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Jobs = Record<string, (args: any, progress: Progress) => unknown>;

export type WorkerReply = { progress: number } | { result: unknown } | { error: string };

/** Runs inside a worker: answers one named job at a time. */
export function serve(jobs: Jobs) {
  const send = (reply: WorkerReply) => self.postMessage(reply);
  self.onmessage = async ({ data }: MessageEvent<{ name: string; args: unknown }>) => {
    try {
      const job = jobs[data.name];
      if (!job) throw new ToolError(`Unknown job ${data.name}`);
      send({ result: await job(data.args, (progress) => send({ progress })) });
    } catch (error) {
      if (!(error instanceof ToolError)) console.error(error);
      send({ error: friendlyMessage(error) });
    }
  };
}
