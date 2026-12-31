'use client';

import { Download } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Choices, SelectField, StartOver, TextArea, TextField } from '@/components/tools/fields';
import { saveFile } from '@/lib/processing/files';

/** Wi-Fi codes need these characters escaped. */
const escapeWifi = (text: string) => text.replace(/([\\;,":])/g, '\\$1');

export default function QrCode() {
  const [kind, setKind] = useState<'text' | 'wifi'>('text');
  const [text, setText] = useState('');
  const [wifi, setWifi] = useState({ name: '', password: '' });
  const [size, setSize] = useState<'256' | '512' | '1024' | '2048'>('512');
  const [level, setLevel] = useState<'L' | 'M' | 'Q' | 'H'>('M');
  const content = kind === 'text' ? text : wifi.name && `WIFI:T:${wifi.password ? 'WPA' : 'nopass'};S:${escapeWifi(wifi.name)};${wifi.password ? `P:${escapeWifi(wifi.password)};` : ''};`;
  const [made, setMade] = useState<{ content: string; svg?: string }>();

  useEffect(() => {
    if (!content) return;
    let current = true;
    void import('qrcode').then((qr) => qr.toString(content, { type: 'svg', errorCorrectionLevel: level, margin: 4 })).then((svg) => current && setMade({ content, svg }), () => current && setMade({ content }));
    return () => { current = false; };
  }, [content, level]);
  const ready = content && made?.content === content ? made : undefined;

  async function savePng() {
    const { toCanvas } = await import('qrcode');
    const canvas = document.createElement('canvas');
    await toCanvas(canvas, content, { width: Number(size), errorCorrectionLevel: level, margin: 4 });
    canvas.toBlob((blob) => blob && saveFile({ name: 'qr-code.png', blob }), 'image/png');
  }
  return (
    <>
      <Choices label="What should it open?" value={kind} onChange={setKind} options={{ text: 'A link or text', wifi: 'A Wi-Fi network' }} />
      {kind === 'text' ? <TextArea label="Link or text" value={text} onChange={setText} rows={3} placeholder="https://" error={ready && !ready.svg ? 'That is too long for a QR code. Shorten it, or use a link.' : undefined} />
        : <div className="controls"><TextField label="Network name" value={wifi.name} onChange={(name) => setWifi({ ...wifi, name })} /><TextField label="Password" value={wifi.password} onChange={(password) => setWifi({ ...wifi, password })} hint="Anyone who scans the code can read it." /></div>}
      <div className="controls">
        <SelectField label="Picture size" value={size} onChange={setSize} options={{ 256: 'Small (256 pixels)', 512: 'Medium (512 pixels)', 1024: 'Large (1024 pixels)', 2048: 'Poster (2048 pixels)' }} />
        <SelectField label="Damage it can survive" value={level} onChange={setLevel} options={{ L: 'Low, simplest pattern', M: 'Medium', Q: 'High', H: 'Highest, for print' }} />
      </div>
      {ready?.svg && (
        <section className="result" aria-label="Result">
          <p className="live" role="status">Your QR code is ready</p>
          {/* eslint-disable-next-line @next/next/no-img-element -- made on this device */}
          <img src={`data:image/svg+xml,${encodeURIComponent(ready.svg)}`} alt="Your QR code" width={240} height={240} />
          <div className="button-row">
            <button type="button" className="button" onClick={savePng}><Download size={20} aria-hidden="true" />Download PNG</button>
            <button type="button" className="button quiet" onClick={() => saveFile({ name: 'qr-code.svg', blob: new Blob([ready.svg!], { type: 'image/svg+xml' }) })}><Download size={20} aria-hidden="true" />Download SVG</button>
            <StartOver />
          </div>
        </section>
      )}
    </>
  );
}
