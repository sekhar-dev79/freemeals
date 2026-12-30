import type { ImageJobs } from '@/workers/image.worker';
import type { PdfJobs } from '@/workers/pdf.worker';
import type { RegexJobs } from '@/workers/regex.worker';
import { workerCaller } from './worker-client';

export const pdfWorker = workerCaller<PdfJobs>(() => new Worker(new URL('../../workers/pdf.worker.ts', import.meta.url), { type: 'module' }));
export const imageWorker = workerCaller<ImageJobs>(() => new Worker(new URL('../../workers/image.worker.ts', import.meta.url), { type: 'module' }));
export const regexWorker = workerCaller<RegexJobs>(() => new Worker(new URL('../../workers/regex.worker.ts', import.meta.url), { type: 'module' }));
