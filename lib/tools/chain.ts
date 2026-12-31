import type { ToolCategory } from './types';

interface NextStep {
  tool: string;
  label: string;
  /** Takes more than one file at a time. */
  many?: boolean;
}
const STEPS: Record<'pdf' | 'image' | 'audio' | 'video' | 'csv', NextStep[]> = {
  pdf: [
    { tool: 'pdf-compress', label: 'Compress' }, { tool: 'pdf-merge', label: 'Merge', many: true }, { tool: 'pdf-split', label: 'Split' },
    { tool: 'pdf-rotate', label: 'Rotate' }, { tool: 'pdf-reorder', label: 'Reorder' }, { tool: 'pdf-to-images', label: 'Turn into images' },
  ],
  image: [
    { tool: 'image-compress', label: 'Compress' }, { tool: 'image-resize', label: 'Resize' }, { tool: 'image-crop', label: 'Crop' },
    { tool: 'image-convert', label: 'Convert', many: true }, { tool: 'pdf-from-images', label: 'Make a PDF', many: true },
  ],
  audio: [
    { tool: 'audio-trim', label: 'Trim' }, { tool: 'audio-normalise', label: 'Even out volume' }, { tool: 'audio-speed', label: 'Change speed' }, { tool: 'audio-convert', label: 'Convert', many: true },
  ],
  video: [{ tool: 'video-trim', label: 'Trim' }, { tool: 'video-gif', label: 'Make a GIF' }, { tool: 'video-extract-audio', label: 'Get the audio' }],
  csv: [{ tool: 'documents-csv-json', label: 'Convert to JSON' }],
};

/** What else can be done with these finished files. */
export function nextSteps(files: { blob: Blob }[], currentPath: string): (NextStep & { href: string })[] {
  const types = new Set(files.map(({ blob }) => (blob.type === 'application/pdf' ? 'pdf' : blob.type === 'text/csv' ? 'csv' : blob.type === 'image/gif' ? '' : blob.type.split('/')[0]!)));
  const [type] = types;
  if (types.size !== 1 || !type || !(type in STEPS)) return [];
  return STEPS[type as keyof typeof STEPS]
    .filter((step) => files.length === 1 || step.many)
    .map((step) => {
      const [category, ...slug] = step.tool.split('-') as [ToolCategory, ...string[]];
      return { ...step, href: `/tools/${category}/${slug.join('-')}` };
    })
    .filter(({ href }) => href !== currentPath);
}

// Held in memory only, for the moment between leaving one tool and opening the next.
let waiting: File[] | undefined;
export const handOver = (files: { name: string; blob: Blob }[]) => { waiting = files.map(({ name, blob }) => new File([blob], name, { type: blob.type })); };
/** The files handed over by the last tool, once. */
export const collect = (): File[] | undefined => {
  const files = waiting;
  waiting = undefined;
  return files;
};
