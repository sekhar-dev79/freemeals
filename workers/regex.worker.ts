import { findAndReplace, findMatches, type ReplaceOptions } from '@/lib/processing/text';
import { serve } from '@/lib/processing/worker-host';

// Some patterns take practically forever on some text. In a worker they can be stopped.
const jobs = {
  replace: ({ text, options }: { text: string; options: ReplaceOptions }) => findAndReplace(text, options),
  match: ({ text, source, flags }: { text: string; source: string; flags: string }) => findMatches(text, source, flags),
};
export type RegexJobs = typeof jobs;
serve(jobs);
