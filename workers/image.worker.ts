import { processImage } from '@/lib/processing/image';
import { serve } from '@/lib/processing/worker-host';

const jobs = { process: processImage };
export type ImageJobs = typeof jobs;
serve(jobs);
