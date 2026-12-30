'use client';

import { useState, type ReactNode } from 'react';
import { runMedia } from '@/lib/processing/ffmpeg';
import { baseName, formatBytes, type OutputFile } from '@/lib/processing/files';
import { AUDIO_FORMATS, audioArgs, formatOf } from '@/lib/processing/media';
import { FileDropzone } from './FileDropzone';
import { AUDIO_FILE, FirstUse, useObjectUrl } from './media';
import { ResultPanel } from './ResultPanel';
import { TaskStatus } from './TaskStatus';
import { useTask } from './useTask';

/** One audio file in, one changed copy out. Shared by the volume and speed tools. */
export function AudioEffect({ filter, suffix, action, children }: { filter: string; suffix: string; action: string; children: ReactNode }) {
  const [file, setFile] = useState<File>();
  const task = useTask<OutputFile & { filter: string }>();
  // A result made with earlier settings is out of date, so it is hidden.
  const result = task.result?.filter === filter ? task.result : undefined;
  const before = useObjectUrl(file);
  const after = useObjectUrl(result?.blob);
  if (!file) return <><FileDropzone kind={AUDIO_FILE} maxMb={200} onFiles={([first]) => setFile(first)} /><FirstUse /></>;
  const format = formatOf(file.name);
  const apply = () =>
    task.run(async (options) => {
      const name = `${baseName(file.name)}-${suffix}.${format}`;
      return { name, filter, blob: await runMedia({ file, name: file.name, output: name, type: AUDIO_FORMATS[format].mime, args: (input, output) => audioArgs(input, output, format, { filter }) }, options) };
    });
  return (
    <>
      <p><strong>{file.name}</strong>, {formatBytes(file.size)}</p>
      <audio controls src={before} aria-label="Your original audio" />
      {children}
      {!result && <div><button type="button" className="button" onClick={apply} disabled={task.running}>{action}</button></div>}
      <TaskStatus {...task} onCancel={task.clear} />
      {result && <ResultPanel files={[result]}><audio controls src={after} aria-label="The new audio" /></ResultPanel>}
      <FirstUse />
    </>
  );
}
