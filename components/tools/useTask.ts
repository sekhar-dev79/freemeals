'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ToolError, friendlyMessage } from '@/lib/processing/errors';
import type { JobOptions } from '@/lib/processing/worker-client';

export interface TaskState<T> {
  running: boolean;
  /** 0 to 1, or nothing when it can't be known. */
  progress?: number;
  result?: T;
  error?: string;
}

/** Runs one piece of work at a time. Starting again, cancelling or leaving the page stops it. */
export function useTask<T>() {
  const [state, setState] = useState<TaskState<T>>({ running: false });
  const current = useRef<AbortController>(undefined);
  useEffect(() => () => current.current?.abort(), []);

  const run = useCallback(async (job: (options: Required<Pick<JobOptions, 'signal' | 'onProgress'>>) => Promise<T>) => {
    current.current?.abort();
    const controller = new AbortController();
    current.current = controller;
    const update = (next: TaskState<T>) => !controller.signal.aborted && setState(next);
    update({ running: true });
    try {
      update({ running: false, result: await job({ signal: controller.signal, onProgress: (progress) => update({ running: true, progress }) }) });
    } catch (error) {
      if (!controller.signal.aborted && !(error instanceof ToolError)) console.error(error);
      update({ running: false, error: friendlyMessage(error) });
    }
  }, []);
  const clear = useCallback(() => {
    current.current?.abort();
    setState({ running: false });
  }, []);
  return { ...state, run, clear };
}
