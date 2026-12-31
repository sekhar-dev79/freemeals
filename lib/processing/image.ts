// Runs inside a worker.
import { ToolError } from './errors';
import type { Progress } from './worker-host';

export const IMAGE_FORMATS = {
  jpeg: { label: 'JPG', mime: 'image/jpeg', extension: 'jpg', lossy: true },
  png: { label: 'PNG', mime: 'image/png', extension: 'png', lossy: false },
  webp: { label: 'WebP', mime: 'image/webp', extension: 'webp', lossy: true },
  avif: { label: 'AVIF', mime: 'image/avif', extension: 'avif', lossy: true },
} as const;
export type ImageFormat = keyof typeof IMAGE_FORMATS;

export interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}
export interface ImageJob {
  file: Blob;
  format: ImageFormat;
  /** 1 to 100. Ignored for PNG. */
  quality: number;
  crop?: Area;
  width?: number;
  height?: number;
  /** Lowers quality, then size, until the file fits. */
  targetBytes?: number;
}
export interface ImageResult {
  blob: Blob;
  width: number;
  height: number;
  quality: number;
}

const MAX_PIXELS = 100_000_000;

export async function openImage(file: Blob): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(file);
  } catch {
    throw new ToolError('This browser can’t open that picture. It may be damaged, or in a format like HEIC that browsers don’t support.');
  }
}

function draw(image: ImageBitmap, area: Area, width: number, height: number, opaque: boolean) {
  if (width * height > MAX_PIXELS) throw new ToolError('That size is too large. Keep it under 100 megapixels.');
  const canvas = new OffscreenCanvas(width, height);
  const context = canvas.getContext('2d');
  if (!context) throw new ToolError('This device ran out of memory. Try a smaller picture.');
  if (opaque) {
    // JPG can't be see-through, so transparent areas turn white instead of black.
    context.fillStyle = '#fff';
    context.fillRect(0, 0, width, height);
  }
  context.imageSmoothingQuality = 'high';
  // Halving in steps keeps detail that a single large reduction would blur or alias.
  let source: CanvasImageSource = image;
  let from = area;
  while (from.width > width * 2 && from.height > height * 2) {
    const half = { x: 0, y: 0, width: Math.round(from.width / 2), height: Math.round(from.height / 2) };
    const step = new OffscreenCanvas(half.width, half.height);
    const stepContext = step.getContext('2d')!;
    stepContext.imageSmoothingQuality = 'high';
    stepContext.drawImage(source, from.x, from.y, from.width, from.height, 0, 0, half.width, half.height);
    source = step;
    from = half;
  }
  context.drawImage(source, from.x, from.y, from.width, from.height, 0, 0, width, height);
  return { canvas, context };
}

async function encode({ canvas, context }: ReturnType<typeof draw>, format: ImageFormat, quality: number): Promise<Blob> {
  const { mime } = IMAGE_FORMATS[format];
  if (format !== 'avif') {
    const blob = await canvas.convertToBlob({ type: mime, quality: quality / 100 });
    if (blob.type === mime) return blob; // Browsers that can't write a format quietly return a PNG.
  }
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  const encoded =
    format === 'avif'
      ? await (await import('./avif')).encodeAvif(pixels, quality)
      : await (await import('@jsquash/webp/encode')).default(pixels, { quality });
  return new Blob([encoded], { type: mime });
}

export async function processImage(job: ImageJob, progress: Progress): Promise<ImageResult> {
  const image = await openImage(job.file);
  try {
    const area = job.crop ?? { x: 0, y: 0, width: image.width, height: image.height };
    let width = Math.max(1, Math.round(job.width ?? area.width));
    let height = Math.max(1, Math.round(job.height ?? area.height));
    const opaque = job.format === 'jpeg';
    let picture = draw(image, area, width, height, opaque);
    progress(0.3);
    if (!job.targetBytes) {
      const blob = await encode(picture, job.format, job.quality);
      return { blob, width, height, quality: job.quality };
    }
    for (let round = 0; round < 12; round++) {
      // The best quality that still fits, found by halving the range.
      let low = 20;
      let high = 95;
      let best: ImageResult | undefined;
      while (low <= high) {
        const quality = Math.round((low + high) / 2);
        const blob = await encode(picture, job.format, quality);
        if (blob.size <= job.targetBytes) {
          best = { blob, width, height, quality };
          low = quality + 1;
        } else high = quality - 1;
        if (!IMAGE_FORMATS[job.format].lossy) break;
      }
      if (best) return best;
      width = Math.max(1, Math.round(width * 0.8));
      height = Math.max(1, Math.round(height * 0.8));
      picture = draw(image, area, width, height, opaque);
      progress(0.3 + round * 0.05);
    }
    throw new ToolError('The picture can’t be made that small. Choose a larger target size.');
  } finally {
    image.close();
  }
}
