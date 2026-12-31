'use client';

import { useState } from 'react';
import { Choices } from '@/components/tools/fields';
import { VideoClip } from '@/components/tools/VideoClip';
import { runMedia } from '@/lib/processing/ffmpeg';
import { baseName } from '@/lib/processing/files';
import { trimVideoArgs } from '@/lib/processing/media';

export default function Trim() {
  const [mode, setMode] = useState<'fast' | 'exact'>('fast');
  return (
    <VideoClip
      action="Trim video" settings={mode} preview={(url) => <video className="preview" src={url} controls playsInline aria-label="The trimmed video" />}
      make={async (file, range, options) => {
        const kept = /\.(mp4|m4v|mov|webm|mkv)$/i.exec(file.name)?.[1]?.toLowerCase();
        const extension = mode === 'exact' || !kept ? 'mp4' : kept;
        const name = `${baseName(file.name)}-trimmed.${extension}`;
        return { name, blob: await runMedia({ file, name: file.name, output: name, type: extension === 'webm' ? 'video/webm' : 'video/mp4', args: (input, output) => trimVideoArgs(input, output, range, mode === 'exact') }, options) };
      }}
    >
      <Choices label="How should it cut?" value={mode} onChange={setMode} options={{ fast: 'Fast, keeps full quality', exact: 'Exact, slower' }} />
      <p className="hint">Fast may start a second or two early, because video can only be cut cleanly at certain frames.</p>
    </VideoClip>
  );
}
