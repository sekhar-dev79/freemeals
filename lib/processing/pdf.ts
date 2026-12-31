import { decompressSync } from 'fflate';
import { EncryptedPDFError, PDFArray, PDFDict, PDFDocument, PDFName, PDFNumber, PDFRawStream, PDFRef, degrees } from 'pdf-lib';
import { ToolError } from './errors';
import type { Progress } from './worker-host';

type Bytes = Uint8Array<ArrayBuffer>;

async function open(bytes: Uint8Array, name = 'This PDF'): Promise<PDFDocument> {
  try {
    const pdf = await PDFDocument.load(bytes, { updateMetadata: false });
    if (!pdf.getPageCount()) throw new Error('No pages');
    return pdf;
  } catch (error) {
    if (error instanceof EncryptedPDFError)
      throw new ToolError(`${name} is locked with a password. Open it in a PDF reader, print or save an unlocked copy, then try again.`);
    throw new ToolError(`${name} couldn’t be opened. It may be damaged, or not a PDF.`);
  }
}
const save = async (pdf: PDFDocument) => (await pdf.save({ useObjectStreams: true, updateFieldAppearances: false })) as Bytes;

async function pick(source: PDFDocument, pages: number[]): Promise<Bytes> {
  const out = await PDFDocument.create({ updateMetadata: false });
  for (const page of await out.copyPages(source, pages)) out.addPage(page);
  return save(out);
}

export async function mergePdfs(files: { name: string; bytes: Uint8Array }[], progress: Progress): Promise<Bytes> {
  const out = await PDFDocument.create();
  for (const [i, file] of files.entries()) {
    const source = await open(file.bytes, `“${file.name}”`);
    for (const page of await out.copyPages(source, source.getPageIndices())) out.addPage(page);
    progress((i + 1) / files.length);
  }
  return save(out);
}

export async function splitPdf(bytes: Uint8Array, groups: number[][], progress: Progress): Promise<Bytes[]> {
  const source = await open(bytes);
  const out: Bytes[] = [];
  for (const [i, pages] of groups.entries()) {
    out.push(await pick(source, pages));
    progress((i + 1) / groups.length);
  }
  return out;
}

/** Puts the pages in a new order. Pages that aren't listed are left out. */
export const arrangePdf = async (bytes: Uint8Array, order: number[]) => pick(await open(bytes), order);

/** Turns each page by the given number of degrees, on top of its current rotation. */
export async function rotatePdf(bytes: Uint8Array, turns: number[]): Promise<Bytes> {
  const pdf = await open(bytes);
  for (const [i, page] of pdf.getPages().entries()) if (turns[i]) page.setRotation(degrees((((page.getRotation().angle + turns[i]!) % 360) + 360) % 360));
  return save(pdf);
}

export interface PdfImage {
  bytes: Uint8Array;
  type: 'jpeg' | 'png';
}
const A4: [number, number] = [595.28, 841.89];

export async function imagesToPdf(images: PdfImage[], { fit, margin }: { fit: 'a4' | 'image'; margin: number }, progress: Progress): Promise<Bytes> {
  const pdf = await PDFDocument.create();
  for (const [i, image] of images.entries()) {
    const embedded = image.type === 'jpeg' ? await pdf.embedJpg(image.bytes) : await pdf.embedPng(image.bytes);
    // Treats pictures as 144 dots per inch when the page takes the picture's size.
    const [w, h] = [embedded.width / 2, embedded.height / 2];
    const [short, long] = A4;
    const [pageWidth, pageHeight] = fit === 'image' ? [w + margin * 2, h + margin * 2] : embedded.width > embedded.height ? [long, short] : [short, long];
    const scale = Math.min((pageWidth - margin * 2) / w, (pageHeight - margin * 2) / h, fit === 'image' ? 1 : Infinity);
    pdf.addPage([pageWidth, pageHeight]).drawImage(embedded, {
      x: (pageWidth - w * scale) / 2, y: (pageHeight - h * scale) / 2, width: w * scale, height: h * scale,
    });
    progress((i + 1) / images.length);
  }
  return save(pdf);
}

// ---------------------------------------------------------------------------
// Compression: shrinks the pictures inside a PDF and leaves its text alone.
// ---------------------------------------------------------------------------
export type RawPicture = { kind: 'jpeg'; bytes: Uint8Array } | { kind: 'pixels'; rgba: Uint8ClampedArray<ArrayBuffer>; width: number; height: number };
/** Returns a JPG no larger than `maxSide`, or nothing if the picture can't be read. */
export type Shrink = (picture: RawPicture, maxSide: number, quality: number) => Promise<{ bytes: Uint8Array; width: number; height: number } | undefined>;

export const COMPRESSION = {
  light: { maxSide: 2400, quality: 0.82 },
  balanced: { maxSide: 1700, quality: 0.65 },
  strong: { maxSide: 1100, quality: 0.45 },
} as const;
export type CompressionLevel = keyof typeof COMPRESSION;

const name = (value: unknown) => (value instanceof PDFName ? value.decodeText() : undefined);

/** Undoes the row filters that PNG-style compression adds before deflating. */
export function undoPngPrediction(data: Uint8Array, bytesPerRow: number, bytesPerPixel: number): Uint8Array<ArrayBuffer> {
  const rows = Math.floor(data.length / (bytesPerRow + 1));
  const out = new Uint8Array(rows * bytesPerRow);
  for (let row = 0; row < rows; row++) {
    const filter = data[row * (bytesPerRow + 1)]!;
    for (let i = 0; i < bytesPerRow; i++) {
      const at = row * bytesPerRow + i;
      const left = i >= bytesPerPixel ? out[at - bytesPerPixel]! : 0;
      const up = row ? out[at - bytesPerRow]! : 0;
      const corner = row && i >= bytesPerPixel ? out[at - bytesPerRow - bytesPerPixel]! : 0;
      let guess = 0;
      if (filter === 1) guess = left;
      else if (filter === 2) guess = up;
      else if (filter === 3) guess = (left + up) >> 1;
      else if (filter === 4) {
        const p = left + up - corner;
        const [a, b, c] = [Math.abs(p - left), Math.abs(p - up), Math.abs(p - corner)];
        guess = a <= b && a <= c ? left : b <= c ? up : corner;
      }
      out[at] = data[row * (bytesPerRow + 1) + 1 + i]! + guess;
    }
  }
  return out;
}

const jpegChannels = (bytes: Uint8Array) => {
  for (let at = 2; at + 9 < bytes.length && bytes[at] === 0xff; at += 2 + ((bytes[at + 2]! << 8) | bytes[at + 3]!)) {
    const marker = bytes[at + 1]!;
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return bytes[at + 9]!;
  }
  return 0;
};

function readPicture(pdf: PDFDocument, stream: PDFRawStream): RawPicture | undefined {
  const { dict } = stream;
  const get = (key: string) => dict.lookup(PDFName.of(key));
  if (get('ImageMask') || get('Decode') || get('Mask') instanceof PDFArray) return undefined;
  const single = (value: unknown) => (value instanceof PDFArray && value.size() === 1 ? pdf.context.lookup(value.get(0)) : value);
  const filter = name(single(get('Filter')));
  const bytes = stream.getContents();
  // CMYK pictures are left alone: browsers don't convert their colours reliably.
  if (filter === 'DCTDecode') return [1, 3].includes(jpegChannels(bytes)) ? { kind: 'jpeg', bytes } : undefined;
  if (filter !== 'FlateDecode' || (get('BitsPerComponent') as PDFNumber | undefined)?.asNumber() !== 8) return undefined;

  const space = get('ColorSpace');
  let channels = { DeviceRGB: 3, CalRGB: 3, DeviceGray: 1, CalGray: 1 }[name(space instanceof PDFArray ? space.get(0) : space) ?? ''];
  if (space instanceof PDFArray && name(space.get(0)) === 'ICCBased') {
    const profile = pdf.context.lookup(space.get(1));
    if (profile instanceof PDFRawStream) channels = (profile.dict.lookup(PDFName.of('N')) as PDFNumber | undefined)?.asNumber();
  }
  if (channels !== 1 && channels !== 3) return undefined;
  const width = (get('Width') as PDFNumber).asNumber();
  const height = (get('Height') as PDFNumber).asNumber();
  let data = decompressSync(bytes);
  const parms = single(get('DecodeParms'));
  const predictor = parms instanceof PDFDict ? (parms.lookup(PDFName.of('Predictor')) as PDFNumber | undefined)?.asNumber() ?? 1 : 1;
  if (predictor >= 10) data = undoPngPrediction(data, width * channels, channels);
  else if (predictor !== 1) return undefined;
  if (data.length < width * height * channels) return undefined;
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    for (let c = 0; c < 3; c++) rgba[i * 4 + c] = data[i * channels + (channels === 3 ? c : 0)]!;
    rgba[i * 4 + 3] = 255;
  }
  return { kind: 'pixels', rgba, width, height };
}

export async function compressPdf(bytes: Uint8Array, level: CompressionLevel, shrink: Shrink, progress: Progress): Promise<{ bytes: Bytes; pictures: number }> {
  const pdf = await open(bytes);
  const { maxSide, quality } = COMPRESSION[level];
  const images = pdf.context.enumerateIndirectObjects().filter((entry): entry is [PDFRef, PDFRawStream] => entry[1] instanceof PDFRawStream && name(entry[1].dict.lookup(PDFName.of('Subtype'))) === 'Image');
  // Transparency masks must keep their exact values.
  const masks = new Set(images.map(([, image]) => image.dict.get(PDFName.of('SMask'))?.toString()));
  let pictures = 0;
  for (const [i, [ref, image]] of images.entries()) {
    progress(i / images.length);
    if (masks.has(ref.toString())) continue;
    let picture: RawPicture | undefined;
    try {
      picture = readPicture(pdf, image);
    } catch {} // An unusual or damaged picture stays as it was.
    const smaller = picture && (await shrink(picture, maxSide, quality));
    if (!smaller || smaller.bytes.length >= image.getContents().length * 0.95) continue;
    const dict = image.dict.clone(pdf.context);
    dict.delete(PDFName.of('DecodeParms'));
    dict.set(PDFName.of('Filter'), PDFName.of('DCTDecode'));
    dict.set(PDFName.of('ColorSpace'), PDFName.of('DeviceRGB'));
    dict.set(PDFName.of('BitsPerComponent'), PDFNumber.of(8));
    dict.set(PDFName.of('Width'), PDFNumber.of(smaller.width));
    dict.set(PDFName.of('Height'), PDFNumber.of(smaller.height));
    dict.set(PDFName.of('Length'), PDFNumber.of(smaller.bytes.length));
    pdf.context.assign(ref, PDFRawStream.of(dict, smaller.bytes));
    pictures++;
  }
  return { bytes: await save(pdf), pictures };
}
