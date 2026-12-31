'use client';

import { useState } from 'react';
import { AudioEffect } from '@/components/tools/AudioEffect';
import { RangeField } from '@/components/tools/fields';
import { speedFilter } from '@/lib/processing/media';

export default function Speed() {
  const [speed, setSpeed] = useState(1.25);
  return (
    <AudioEffect settings={String(speed)} plan={() => ({ filter: speedFilter(speed) })} suffix={`${speed}x`} action="Change the speed">
      <RangeField label="Speed" value={speed} onChange={setSpeed} min={0.5} max={2} step={0.05} unit="×" />
    </AudioEffect>
  );
}
