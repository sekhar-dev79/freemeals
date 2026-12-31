'use client';

import { useState } from 'react';
import { AudioEffect } from '@/components/tools/AudioEffect';
import { Choices } from '@/components/tools/fields';
import { loudnessFilter } from '@/lib/processing/media';

export default function Normalise() {
  const [target, setTarget] = useState<'-14' | '-16' | '-19'>('-16');
  return (
    <AudioEffect filter={loudnessFilter(Number(target))} suffix="even" action="Even out the volume">
      <Choices label="How loud should it be?" value={target} onChange={setTarget} options={{ '-14': 'Loud, like music apps', '-16': 'Standard, for podcasts and lectures', '-19': 'Gentle' }} />
    </AudioEffect>
  );
}
