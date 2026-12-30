export interface OutputFile {
  name: string;
  blob: Blob;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1000) return `${bytes} bytes`;
  const units = ['KB', 'MB', 'GB'];
  let value = bytes / 1000;
  let unit = 0;
  while (value >= 999.5 && unit < units.length - 1) {
    value /= 1000;
    unit++;
  }
  return `${value < 10 ? value.toFixed(1) : Math.round(value)} ${units[unit]}`;
}

/** "notes.final.pdf" gives "notes.final". */
export const baseName = (name: string) => name.replace(/\.[^.]+$/, '') || 'file';

export function saveFile({ name, blob }: OutputFile) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** Gives files that share a name a number, so none is lost inside a ZIP. */
export function uniqueNames(names: string[]): string[] {
  const seen = new Set<string>();
  return names.map((name) => {
    let candidate = name;
    for (let n = 2; seen.has(candidate.toLowerCase()); n++) candidate = name.replace(/(\.[^.]+)?$/, ` (${n})$1`);
    seen.add(candidate.toLowerCase());
    return candidate;
  });
}

export async function zipFiles(files: OutputFile[], name: string): Promise<OutputFile> {
  const { zip } = await import('fflate');
  const names = uniqueNames(files.map((file) => file.name));
  const entries: Record<string, [Uint8Array, { level: 0 }]> = {};
  // These formats are already compressed, so the ZIP only bundles them.
  for (const [i, file] of files.entries()) entries[names[i]!] = [new Uint8Array(await file.blob.arrayBuffer()), { level: 0 }];
  const data = await new Promise<Uint8Array<ArrayBuffer>>((resolve, reject) =>
    zip(entries, (error, result) => (error ? reject(error) : resolve(result as Uint8Array<ArrayBuffer>))),
  );
  return { name, blob: new Blob([data], { type: 'application/zip' }) };
}
