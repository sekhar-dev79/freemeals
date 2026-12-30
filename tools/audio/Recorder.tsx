'use client';

import { Mic, Pause, Play, Square } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useObjectUrl } from '@/components/tools/media';
import { ResultPanel } from '@/components/tools/ResultPanel';
import { TaskStatus } from '@/components/tools/TaskStatus';
import { useTask } from '@/components/tools/useTask';
import { runMedia } from '@/lib/processing/ffmpeg';
import type { OutputFile } from '@/lib/processing/files';
import { audioArgs, formatTime } from '@/lib/processing/media';

export default function Recorder() {
  const [state, setState] = useState<'idle' | 'asking' | 'recording' | 'paused'>('idle');
  const [error, setError] = useState('');
  const [seconds, setSeconds] = useState(0);
  const [level, setLevel] = useState(0);
  const [recording, setRecording] = useState<OutputFile>();
  const recorder = useRef<MediaRecorder>(undefined);
  const release = useRef<() => void>(undefined);
  const mp3 = useTask<OutputFile>();
  const url = useObjectUrl(recording?.blob);
  useEffect(() => () => release.current?.(), []);
  useEffect(() => {
    if (state !== 'recording') return;
    const timer = setInterval(() => setSeconds((n) => n + 0.1), 100);
    return () => clearInterval(timer);
  }, [state]);

  async function start() {
    setError('');
    setState('asking');
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (problem) {
      setState('idle');
      return setError((problem as Error).name === 'NotFoundError' ? 'No microphone was found.' : 'The microphone is blocked for this site. Allow it in your browser settings, then try again.');
    }
    const audio = new AudioContext();
    const analyser = new AnalyserNode(audio, { fftSize: 1024 });
    audio.createMediaStreamSource(stream).connect(analyser);
    const samples = new Float32Array(analyser.fftSize);
    const meter = setInterval(() => {
      analyser.getFloatTimeDomainData(samples);
      setLevel(Math.min(1, Math.max(...samples.map(Math.abs)) * 1.4));
    }, 80);
    release.current = () => {
      clearInterval(meter);
      stream.getTracks().forEach((track) => track.stop()); // Turns the browser's recording light off.
      void audio.close();
      release.current = undefined;
    };
    const parts: Blob[] = [];
    const active = new MediaRecorder(stream);
    active.ondataavailable = ({ data }) => { if (data.size) parts.push(data); };
    active.onstop = () => {
      release.current?.();
      const type = active.mimeType.split(';')[0] || 'audio/webm';
      setRecording({ name: `recording.${type === 'audio/mp4' ? 'm4a' : type === 'audio/ogg' ? 'ogg' : 'webm'}`, blob: new Blob(parts, { type }) });
      setState('idle');
      setLevel(0);
    };
    recorder.current = active;
    active.start(1000);
    setSeconds(0);
    setRecording(undefined);
    mp3.clear();
    setState('recording');
  }
  function pause() {
    if (state === 'paused') { recorder.current?.resume(); setState('recording'); } else { recorder.current?.pause(); setState('paused'); }
  }
  const convert = () => recording && mp3.run(async (options) => ({ name: 'recording.mp3', blob: await runMedia({ file: recording.blob, name: recording.name, output: 'recording.mp3', type: 'audio/mpeg', args: (input, output) => audioArgs(input, output, 'mp3', { bitrate: '128k' }) }, options) }));
  const live = state === 'recording' || state === 'paused';
  return (
    <>
      {!recording && (
        <div className="timer">
          <p className="timer-phase" role="status">{state === 'recording' ? 'Recording' : state === 'paused' ? 'Paused' : 'Ready to record'}</p>
          <p className="timer-clock" role="timer">{formatTime(Math.floor(seconds))}</p>
          <div className="meter" aria-hidden="true"><span style={{ scale: `${level} 1` }} /></div>
          <div className="button-row">
            {live ? <><button type="button" className="button" onClick={() => recorder.current?.stop()}><Square size={20} aria-hidden="true" />Stop</button><button type="button" className="button quiet" onClick={pause}>{state === 'paused' ? <><Play size={20} aria-hidden="true" />Carry on</> : <><Pause size={20} aria-hidden="true" />Pause</>}</button></>
              : <button type="button" className="button" onClick={start} disabled={state === 'asking'}><Mic size={20} aria-hidden="true" />{state === 'asking' ? 'Waiting for permission…' : 'Record'}</button>}
          </div>
        </div>
      )}
      <div role="alert">{error && <p className="alert">{error}</p>}</div>
      {recording && (
        <>
          <ResultPanel files={[mp3.result ?? recording]}>
            <audio controls src={url} aria-label="Your recording" />
          </ResultPanel>
          {!mp3.result && <div><button type="button" className="button quiet" onClick={convert} disabled={mp3.running}>Make it an MP3</button></div>}
          <TaskStatus {...mp3} onCancel={mp3.clear} />
        </>
      )}
      <p className="hint">Ask people before you record them. The recording exists only on this page until you download it.</p>
    </>
  );
}
