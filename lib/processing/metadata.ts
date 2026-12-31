import { ToolError } from './errors';

export interface MetadataReport {
  bytes: Uint8Array<ArrayBuffer>;
  /** What was found, in plain words. */
  found: string[];
}

const ascii = (bytes: Uint8Array, at: number, length: number) => String.fromCharCode(...bytes.subarray(at, at + length));
const join = (parts: Uint8Array[]) => {
  const out = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
};

/** The parts of EXIF worth telling someone about. `tiff` starts at the byte-order mark. */
export function readExif(tiff: Uint8Array): { orientation: number; found: string[] } {
  const view = new DataView(tiff.buffer, tiff.byteOffset, tiff.byteLength);
  const found = new Set<string>();
  let orientation = 1;
  try {
    const little = view.getUint16(0) === 0x4949;
    const readTags = (offset: number) => {
      const count = view.getUint16(offset, little);
      for (let i = 0; i < count; i++) {
        const entry = offset + 2 + i * 12;
        const tag = view.getUint16(entry, little);
        if (tag === 0x0112) orientation = view.getUint16(entry + 8, little);
        if (tag === 0x010f || tag === 0x0110) found.add('Camera or phone model');
        if (tag === 0x0132 || tag === 0x9003) found.add('Date and time taken');
        if (tag === 0x013b || tag === 0x8298) found.add('Author or copyright');
        if (tag === 0x0131) found.add('Editing software');
        if (tag === 0x8769) readTags(view.getUint32(entry + 8, little));
        if (tag === 0x8825 && view.getUint16(view.getUint32(entry + 8, little), little) > 0) found.add('GPS location');
      }
    };
    readTags(view.getUint32(4, little));
  } catch {
    // Damaged EXIF is still removed, it just can't be described.
  }
  return { orientation: orientation >= 1 && orientation <= 8 ? orientation : 1, found: [...found] };
}

/** A minimal EXIF block that only says which way up the photo is. */
const orientationSegment = (orientation: number) =>
  new Uint8Array([0xff, 0xe1, 0, 34, 0x45, 0x78, 0x69, 0x66, 0, 0, 0x4d, 0x4d, 0, 42, 0, 0, 0, 8, 0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, orientation, 0, 0, 0, 0, 0, 0]);

export function jpegOrientation(bytes: Uint8Array): number {
  let at = 2;
  while (at + 4 < bytes.length && bytes[at] === 0xff && bytes[at + 1] !== 0xda) {
    const length = (bytes[at + 2]! << 8) | bytes[at + 3]!;
    if (bytes[at + 1] === 0xe1 && ascii(bytes, at + 4, 4) === 'Exif') return readExif(bytes.subarray(at + 10, at + 2 + length)).orientation;
    at += 2 + length;
  }
  return 1;
}

function cleanJpeg(bytes: Uint8Array): MetadataReport {
  const found = new Set<string>();
  const kept: Uint8Array[] = [bytes.subarray(0, 2)];
  let orientation = 1;
  let at = 2;
  while (at + 4 <= bytes.length) {
    if (bytes[at] !== 0xff) throw new ToolError('This JPG is damaged, so its details can’t be removed safely.');
    const marker = bytes[at + 1]!;
    if (marker === 0xff) { at++; continue; } // Padding.
    if (marker === 0xda) break; // The picture itself starts here.
    const end = at + 2 + ((bytes[at + 2]! << 8) | bytes[at + 3]!);
    const label = ascii(bytes, at + 4, 14);
    if (marker === 0xe1 && label.startsWith('Exif')) {
      const exif = readExif(bytes.subarray(at + 10, end));
      orientation = exif.orientation;
      exif.found.forEach((item) => found.add(item));
      if (!exif.found.length && exif.orientation === 1) found.add('Camera settings');
    } else if (marker === 0xe1) found.add('Editing history (XMP)');
    else if (marker === 0xed) found.add('Captions and keywords (IPTC)');
    else if (marker === 0xfe) found.add('Comments');
    // Keeps the structure, the JFIF header, the colour profile and Adobe's colour marker.
    const keep = marker < 0xe0 || marker === 0xe0 || (marker === 0xe2 && label.startsWith('ICC_PROFILE')) || marker === 0xee;
    if (keep && marker !== 0xfe) kept.push(bytes.subarray(at, end));
    at = end;
  }
  if (orientation !== 1) kept.splice(1, 0, orientationSegment(orientation));
  // Some phones append extra data, such as a second picture, after the end of the image.
  const rest = bytes.subarray(at);
  let finish = rest.length;
  for (let i = 0; i + 1 < rest.length; i++) if (rest[i] === 0xff && rest[i + 1] === 0xd9) { finish = i + 2; break; }
  if (finish < rest.length) found.add('Extra data after the picture');
  kept.push(rest.subarray(0, finish));
  return { bytes: join(kept), found: [...found] };
}

function cleanPng(bytes: Uint8Array): MetadataReport {
  const found = new Set<string>();
  const kept: Uint8Array[] = [bytes.subarray(0, 8)];
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let at = 8;
  while (at + 12 <= bytes.length) {
    const end = at + 12 + view.getUint32(at);
    const type = ascii(bytes, at + 4, 4);
    if (type === 'eXIf') {
      const exif = readExif(bytes.subarray(at + 8, end - 4));
      (exif.found.length ? exif.found : ['Camera settings']).forEach((item) => found.add(item));
    } else if (/^[tzi]TXt$|^tEXt$/.test(type)) found.add('Text notes');
    else if (type === 'tIME') found.add('Date last changed');
    else kept.push(bytes.subarray(at, end));
    at = end;
    if (type === 'IEND') break;
  }
  return { bytes: join(kept), found: [...found] };
}

function cleanWebp(bytes: Uint8Array): MetadataReport {
  const found = new Set<string>();
  const kept: Uint8Array[] = [];
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let at = 12;
  while (at + 8 <= bytes.length) {
    const size = view.getUint32(at + 4, true);
    const end = Math.min(bytes.length, at + 8 + size + (size % 2));
    const type = ascii(bytes, at, 4);
    if (type === 'EXIF') {
      const start = ascii(bytes, at + 8, 4) === 'Exif' ? at + 14 : at + 8;
      const exif = readExif(bytes.subarray(start, end));
      (exif.found.length ? exif.found : ['Camera settings']).forEach((item) => found.add(item));
    } else if (type === 'XMP ') found.add('Editing history (XMP)');
    else {
      const chunk = bytes.slice(at, end);
      if (type === 'VP8X') chunk[8] = chunk[8]! & ~0b1100; // Clears the "has EXIF" and "has XMP" flags.
      kept.push(chunk);
    }
    at = end;
  }
  const body = join(kept);
  const header = bytes.slice(0, 12);
  new DataView(header.buffer).setUint32(4, body.length + 4, true);
  return { bytes: join([header, body]), found: [...found] };
}

/** Removes hidden details without touching the picture, so there is no loss of quality. */
export function removeMetadata(bytes: Uint8Array): MetadataReport {
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return cleanJpeg(bytes);
  if (bytes[0] === 0x89 && ascii(bytes, 1, 3) === 'PNG') return cleanPng(bytes);
  if (ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 4) === 'WEBP') return cleanWebp(bytes);
  throw new ToolError('This isn’t a JPG, PNG or WebP picture.');
}
