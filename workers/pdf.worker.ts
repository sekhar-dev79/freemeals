import { openImage } from '@/lib/processing/image';
import { jpegOrientation } from '@/lib/processing/metadata';
import { arrangePdf, compressPdf, imagesToPdf, mergePdfs, rotatePdf, splitPdf, type CompressionLevel, type PdfImage, type Shrink } from '@/lib/processing/pdf';
import { serve, type Progress } from '@/lib/processing/worker-host';

const read = async (file: Blob) => new Uint8Array(await file.arrayBuffer());

const shrink: Shrink = async (picture, maxSide, quality) => {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(picture.kind === 'jpeg' ? new Blob([picture.bytes as BlobPart]) : new ImageData(picture.rgba, picture.width, picture.height));
  } catch {
    return undefined;
  }
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = new OffscreenCanvas(Math.max(1, Math.round(bitmap.width * scale)), Math.max(1, Math.round(bitmap.height * scale)));
  const context = canvas.getContext('2d')!;
  context.imageSmoothingQuality = 'high';
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await canvas.convertToBlob({ type: 'image/jpeg', quality });
  return { bytes: await read(blob), width: canvas.width, height: canvas.height };
};

/** PDFs hold JPG and PNG. Other formats, and photos stored sideways, are redrawn first. */
async function toPdfImage(file: File): Promise<PdfImage> {
  const bytes = await read(file);
  if (file.type === 'image/png') return { bytes, type: 'png' };
  if (file.type === 'image/jpeg' && jpegOrientation(bytes) === 1) return { bytes, type: 'jpeg' };
  const image = await openImage(file);
  const canvas = new OffscreenCanvas(image.width, image.height);
  canvas.getContext('2d')!.drawImage(image, 0, 0);
  image.close();
  const type = file.type === 'image/jpeg' ? 'jpeg' : 'png';
  return { bytes: await read(await canvas.convertToBlob({ type: `image/${type}`, quality: 0.92 })), type };
}

const jobs = {
  merge: async ({ files }: { files: File[] }, progress: Progress) =>
    mergePdfs(await Promise.all(files.map(async (file) => ({ name: file.name, bytes: await read(file) }))), progress),
  split: async ({ file, groups }: { file: File; groups: number[][] }, progress: Progress) => splitPdf(await read(file), groups, progress),
  arrange: async ({ file, order }: { file: File; order: number[] }) => arrangePdf(await read(file), order),
  rotate: async ({ file, turns }: { file: File; turns: number[] }) => rotatePdf(await read(file), turns),
  compress: async ({ file, level }: { file: File; level: CompressionLevel }, progress: Progress) => compressPdf(await read(file), level, shrink, progress),
  fromImages: async ({ files, fit, margin }: { files: File[]; fit: 'a4' | 'image'; margin: number }, progress: Progress) => {
    const images: PdfImage[] = [];
    for (const [i, file] of files.entries()) {
      images.push(await toPdfImage(file));
      progress(((i + 1) / files.length) * 0.7);
    }
    return imagesToPdf(images, { fit, margin }, (done) => progress(0.7 + done * 0.3));
  },
};
export type PdfJobs = typeof jobs;
serve(jobs);
