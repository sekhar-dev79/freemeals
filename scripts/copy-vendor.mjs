// Copies the files that heavy libraries load at run time into public/vendor, so the site
// serves them itself instead of relying on a third-party CDN. Runs before dev and build.
import { cp, mkdir, rm } from 'node:fs/promises';

const out = 'public/vendor';
const pdfjs = 'node_modules/pdfjs-dist';
const ffmpeg = 'node_modules/@ffmpeg';

await rm(out, { recursive: true, force: true });
await mkdir(`${out}/pdfjs`, { recursive: true });
await mkdir(`${out}/ffmpeg`, { recursive: true });
await Promise.all([
  cp(`${pdfjs}/build/pdf.worker.min.mjs`, `${out}/pdfjs/pdf.worker.min.mjs`),
  ...['cmaps', 'standard_fonts', 'wasm', 'iccs'].map((dir) => cp(`${pdfjs}/${dir}`, `${out}/pdfjs/${dir}`, { recursive: true })),
  ...['worker.js', 'const.js', 'errors.js', 'utils.js'].map((file) => cp(`${ffmpeg}/ffmpeg/dist/esm/${file}`, `${out}/ffmpeg/${file}`)),
  ...['ffmpeg-core.js', 'ffmpeg-core.wasm'].map((file) => cp(`${ffmpeg}/core/dist/esm/${file}`, `${out}/ffmpeg/${file}`)),
]);
