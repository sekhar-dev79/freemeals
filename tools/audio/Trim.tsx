'use client';

import { Play } from 'lucide-react';
import { useRef, useState } from 'react';
import { FileDropzone } from '@/components/tools/FileDropzone';
import { AUDIO_FILE, FirstUse, TimeRange, Waveform, playFrom, useDecoded, useObjectUrl, useStopAt } from '@/components/tools/media';
import { ResultPanel } from '@/components/tools/ResultPanel';
import { TaskStatus } from '@/components/tools/TaskStatus';
import { useTask } from '@/components/tools/useTask';
import { runMedia } from '@/lib/processing/ffmpeg';
import { baseName, type OutputFile } from '@/lib/processing/files';
import { AUDIO_FORMATS, audioArgs, formatOf, type Range } from '@/lib/processing/media';

export default function Trim() {
  const [file, setFile] = useState<File>();
  const { decoded, failed } = useDecoded(file);
  const url = useObjectUrl(file);
  const audio = useRef<HTMLAudioElement>(null);
  const [chosen, setChosen] = useState<Range>();
  const range = chosen ?? { start: 0, end: decoded?.duration ?? 0 };
  useStopAt(audio, range.end);
  const task = useTask<OutputFile>();
  if (!file || failed)
    return <>{failed && <p className="alert" role="alert">This browser can’t open that file. Turn it into an MP3 with the audio converter first.</p>}<FileDropzone kind={AUDIO_FILE} maxMb={200} onFiles={([first]) => setFile(first)} /></>;
  if (!decoded) return <TaskStatus running />;
  const format = formatOf(file.name);
  const trim = () =>
    task.run(async (options) => {
      const name = `${baseName(file.name)}-trimmed.${format}`;
      return { name, blob: await runMedia({ file, name: file.name, output: name, type: AUDIO_FORMATS[format].mime, args: (input, output) => audioArgs(input, output, format, { range }) }, options) };
    });
  return (
    <>
      <p><strong>{file.name}</strong></p>
      <Waveform {...decoded} range={range} />
      <TimeRange range={range} duration={decoded.duration} onChange={(next) => { task.clear(); setChosen(next); }} />
      <audio ref={audio} src={url} />
      <div className="button-row">
        <button type="button" className="button quiet" onClick={() => playFrom(audio.current, range.start)}><Play size={20} aria-hidden="true" />Play this part</button>
        {!task.result && <button type="button" className="button" onClick={trim} disabled={task.running}>Trim audio</button>}
      </div>
      <TaskStatus {...task} onCancel={task.clear} />
      {task.result && <ResultPanel files={[task.result]} />}
      <FirstUse />
    </>
  );
}
