'use client';

import { useState } from 'react';
import { AudioEffect } from '@/components/tools/AudioEffect';
import { Choices, Stats } from '@/components/tools/fields';
import { measureLoudness } from '@/lib/processing/ffmpeg';
import { planLoudness } from '@/lib/processing/media';

/** Long recordings get one correction instead of two, because each takes another pass. */
const LONG_BYTES = 15e6;

export default function Normalise() {
  const [target, setTarget] = useState<'-14' | '-16' | '-19'>('-16');
  return (
    <AudioEffect
      settings={target} suffix="even" action="Even out the volume"
      plan={async (file, { signal, onProgress }) => {
        let pass = 0;
        const { filter, before, after } = await planLoudness(Number(target), (candidate) => { pass++; return measureLoudness(file, file.name, candidate, { signal, onProgress: (done) => onProgress?.(Math.min(0.95, (pass - 1 + done) / 5)) }); }, file.size > LONG_BYTES ? 1 : 2);
        return { filter, note: <Stats items={[['Loudness before', `${before.toFixed(1)} LUFS`], ['Loudness after', `${after.toFixed(1)} LUFS`], ['Target', `${target} LUFS`]]} /> };
      }}
    >
      <Choices label="How loud should it be?" value={target} onChange={setTarget} options={{ '-14': 'Loud, like music apps', '-16': 'Standard, for podcasts and lectures', '-19': 'Gentle' }} />
    </AudioEffect>
  );
}
