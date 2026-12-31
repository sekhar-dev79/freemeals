'use client';

import { useState } from 'react';
import { SelectField } from '@/components/tools/fields';
import { FileDropzone } from '@/components/tools/FileDropzone';
import { FirstUse, VIDEO_FILE, useObjectUrl } from '@/components/tools/media';
import { ResultPanel } from '@/components/tools/ResultPanel';
import { TaskStatus } from '@/components/tools/TaskStatus';
import { useTask } from '@/components/tools/useTask';
import { runMedia } from '@/lib/processing/ffmpeg';
import { baseName, formatBytes, type OutputFile } from '@/lib/processing/files';
import { audioArgs } from '@/lib/processing/media';

export default function ExtractAudio() {
  const [file, setFile] = useState<File>();
  const [bitrate, setBitrate] = useState<'96k' | '128k' | '192k' | '320k'>('192k');
  const task = useTask<OutputFile>();
  const url = useObjectUrl(task.result?.blob);
  if (!file) return <><FileDropzone kind={VIDEO_FILE} maxMb={300} onFiles={([first]) => setFile(first)} /><FirstUse /></>;
  const extract = () =>
    task.run(async (options) => {
      const name = `${baseName(file.name)}.mp3`;
      return { name, blob: await runMedia({ file, name: file.name, output: name, type: 'audio/mpeg', args: (input, output) => audioArgs(input, output, 'mp3', { bitrate }) }, options) };
    });
  return (
    <>
      <p><strong>{file.name}</strong>, {formatBytes(file.size)}</p>
      <SelectField label="Quality" value={bitrate} onChange={(next) => { task.clear(); setBitrate(next); }} options={{ '96k': 'Speech, smallest (96 kbps)', '128k': 'Good (128 kbps)', '192k': 'Very good (192 kbps)', '320k': 'Best (320 kbps)' }} />
      {!task.result && <div><button type="button" className="button" onClick={extract} disabled={task.running}>Get the audio</button></div>}
      <TaskStatus {...task} onCancel={task.clear} />
      {task.result && <ResultPanel files={[task.result]}><audio controls src={url} aria-label="The audio from your video" /></ResultPanel>}
      <FirstUse />
    </>
  );
}
