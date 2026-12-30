'use client';

import { useState } from 'react';
import { SelectField } from '@/components/tools/fields';
import { VideoClip } from '@/components/tools/VideoClip';
import { runMedia } from '@/lib/processing/ffmpeg';
import { baseName } from '@/lib/processing/files';
import { gifArgs } from '@/lib/processing/media';

export default function Gif() {
  const [width, setWidth] = useState<'240' | '360' | '480' | '640'>('360');
  const [fps, setFps] = useState<'8' | '12' | '20'>('12');
  return (
    <VideoClip
      action="Create GIF" settings={`${width} ${fps}`} longest={15}
      // eslint-disable-next-line @next/next/no-img-element -- made on this device
      preview={(url) => <img className="preview" src={url} alt="Your GIF" />}
      make={async (file, range, options) => {
        const name = `${baseName(file.name)}.gif`;
        return { name, blob: await runMedia({ file, name: file.name, output: name, type: 'image/gif', args: (input, output) => gifArgs(input, output, range, { width: Number(width), fps: Number(fps) }) }, options) };
      }}
    >
      <div className="controls">
        <SelectField label="Width" value={width} onChange={setWidth} options={{ 240: 'Small (240 pixels)', 360: 'Medium (360 pixels)', 480: 'Large (480 pixels)', 640: 'Very large (640 pixels)' }} />
        <SelectField label="Smoothness" value={fps} onChange={setFps} options={{ 8: 'Smallest file (8 frames a second)', 12: 'Balanced (12)', 20: 'Smooth (20)' }} />
      </div>
    </VideoClip>
  );
}
