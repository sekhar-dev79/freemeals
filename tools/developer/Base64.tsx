'use client';

import { useState } from 'react';
import { CheckField, Choices, CopyButton, StartOver, TextArea } from '@/components/tools/fields';
import { FileDropzone } from '@/components/tools/FileDropzone';
import { bytesToText, decodeBase64, encodeBase64 } from '@/lib/processing/developer';
import { ToolError, friendlyMessage } from '@/lib/processing/errors';
import { formatBytes, saveFile } from '@/lib/processing/files';

export default function Base64() {
  const [way, setWay] = useState<'encode' | 'decode'>('encode');
  const [text, setText] = useState('');
  const [file, setFile] = useState<{ name: string; bytes: Uint8Array }>();
  const [urlSafe, setUrlSafe] = useState(false);
  let result = '';
  let error = '';
  let binary: Uint8Array<ArrayBuffer> | undefined;
  try {
    if (way === 'encode') result = encodeBase64(file?.bytes ?? new TextEncoder().encode(text), urlSafe);
    else if (text.trim()) {
      const bytes = decodeBase64(text);
      const decoded = bytesToText(bytes);
      if (decoded === undefined) binary = bytes;
      else result = decoded;
    }
  } catch (problem) {
    if (!(problem instanceof ToolError)) throw problem;
    error = friendlyMessage(problem);
  }
  return (
    <>
      <Choices label="What do you want to do?" value={way} onChange={(next) => { setWay(next); setFile(undefined); setText(error || binary ? '' : result.slice(0, 1e6)); }} options={{ encode: 'Turn into Base64', decode: 'Turn back from Base64' }} />
      {file ? <p><strong>{file.name}</strong>, {formatBytes(file.bytes.length)} <button type="button" className="text-button" onClick={() => setFile(undefined)}>Use text instead</button></p>
        : <TextArea label={way === 'encode' ? 'Text' : 'Base64'} value={text} onChange={setText} rows={6} mono={way === 'decode'} error={error || undefined} />}
      {way === 'encode' && <><FileDropzone kind={{ accept: '*/*', label: 'file' }} maxMb={5} compact onFiles={async ([chosen]) => setFile({ name: chosen!.name, bytes: new Uint8Array(await chosen!.arrayBuffer()) })} /><CheckField label="Safe for web addresses (uses - and _)" checked={urlSafe} onChange={setUrlSafe} /></>}
      {binary ? <div className="notice"><p>This isn’t text. It is a file of {formatBytes(binary.length)}.</p><button type="button" className="button" onClick={() => saveFile({ name: 'decoded.bin', blob: new Blob([binary!]) })}>Download it</button></div>
        : <TextArea label="Result" value={result} rows={6} mono={way === 'encode'} />}
      <div className="button-row"><CopyButton text={result} label="Copy result" /><StartOver /></div>
    </>
  );
}
