'use client';

import { Play } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import type { JobOptions } from '@/lib/processing/worker-client';
import type { OutputFile } from '@/lib/processing/files';
import type { Range } from '@/lib/processing/media';
import { FileDropzone } from './FileDropzone';
import { FirstUse, TimeRange, VIDEO_FILE, playFrom, useObjectUrl, useStopAt, useVideo } from './media';
import { ResultPanel } from './ResultPanel';
import { TaskStatus } from './TaskStatus';
import { useTask } from './useTask';

/** Choose part of a video, then make something from it. Shared by the trim and GIF tools. */
export function VideoClip(props: { action: string; settings: string; longest?: number; make: (file: File, range: Range, options: JobOptions) => Promise<OutputFile>; children: ReactNode; preview: (url: string) => ReactNode }) {
  const [file, setFile] = useState<File>();
  return file
    ? <Clip {...props} file={file} />
    : <><FileDropzone kind={VIDEO_FILE} maxMb={300} onFiles={([first]) => setFile(first)} /><FirstUse /></>;
}

function Clip({ file, action, settings, longest = Infinity, make, children, preview }: { file: File } & Parameters<typeof VideoClip>[0]) {
  const url = useObjectUrl(file);
  const { ref, duration, failed, events } = useVideo();
  const [chosen, setChosen] = useState<Range>();
  const range = chosen ?? { start: 0, end: Math.min(duration ?? 0, longest) };
  useStopAt(ref, range.end);
  const task = useTask<{ file: OutputFile; key: string }>();
  const key = `${settings} ${range.start} ${range.end}`;
  const result = task.result?.key === key ? task.result.file : undefined;
  const made = useObjectUrl(result?.blob);
  const tooLong = range.end - range.start > longest + 0.05;
  const show = (time: number) => { if (ref.current?.paused) ref.current.currentTime = time; };
  return (
    <>
      <video ref={ref} className="preview" src={url} controls playsInline {...events} aria-label="Your video" />
      {failed && <p className="alert" role="alert">This browser can’t play that video, so a part can’t be chosen. Try an MP4 or WebM file.</p>}
      {duration && !failed && (
        <>
          <TimeRange range={range} duration={duration} onChange={(next) => { show(next.start !== range.start ? next.start : next.end); setChosen(next); }} />
          {children}
          {tooLong && <p className="error" role="alert">Choose {longest} seconds or less.</p>}
          <div className="button-row">
            <button type="button" className="button quiet" onClick={() => playFrom(ref.current, range.start)}><Play size={20} aria-hidden="true" />Play this part</button>
            {!result && <button type="button" className="button" disabled={task.running || tooLong} onClick={() => task.run(async (options) => ({ key, file: await make(file, range, options) }))}>{action}</button>}
          </div>
        </>
      )}
      <TaskStatus {...task} onCancel={task.clear} />
      {result && <ResultPanel files={[result]}>{made && preview(made)}</ResultPanel>}
      <FirstUse />
    </>
  );
}
