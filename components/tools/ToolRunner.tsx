'use client';

import dynamic from 'next/dynamic';

/**
 * The screen for each tool, by id. Listed here so that a page downloads only its own tool:
 * loading them from the registry would put every tool's code on every page. A test checks
 * that this list and the registry match.
 */
export const TOOL_SCREENS = {
  'calculators-scientific': dynamic(() => import('@/tools/calculators/Scientific')),
  'calculators-gpa': dynamic(() => import('@/tools/calculators/Gpa')),
  'calculators-cgpa-percentage': dynamic(() => import('@/tools/calculators/CgpaPercentage')),
  'calculators-grade': dynamic(() => import('@/tools/calculators/Grade')),
  'calculators-attendance': dynamic(() => import('@/tools/calculators/Attendance')),
  'calculators-loan-emi': dynamic(() => import('@/tools/calculators/Loan')),
  'calculators-interest': dynamic(() => import('@/tools/calculators/Interest')),
  'calculators-dates-age': dynamic(() => import('@/tools/calculators/Dates')),
  'calculators-units': dynamic(() => import('@/tools/calculators/Units')),
  'developer-json': dynamic(() => import('@/tools/developer/Json')),
  'developer-base64': dynamic(() => import('@/tools/developer/Base64')),
  'developer-regex': dynamic(() => import('@/tools/developer/Regex')),
  'developer-qr-code': dynamic(() => import('@/tools/developer/QrCode')),
  'developer-random': dynamic(() => import('@/tools/developer/Random')),
  'developer-graph': dynamic(() => import('@/tools/developer/Graph')),
  'image-compress': dynamic(() => import('@/tools/image/Compress')),
  'image-resize': dynamic(() => import('@/tools/image/Resize')),
  'image-crop': dynamic(() => import('@/tools/image/Crop')),
  'image-convert': dynamic(() => import('@/tools/image/Convert')),
  'image-remove-metadata': dynamic(() => import('@/tools/image/RemoveMetadata')),
  'pdf-merge': dynamic(() => import('@/tools/pdf/Merge')),
  'pdf-split': dynamic(() => import('@/tools/pdf/Split')),
  'pdf-compress': dynamic(() => import('@/tools/pdf/Compress')),
  'pdf-to-images': dynamic(() => import('@/tools/pdf/ToImages')),
  'pdf-from-images': dynamic(() => import('@/tools/pdf/FromImages')),
  'pdf-rotate': dynamic(() => import('@/tools/pdf/Rotate')),
  'pdf-reorder': dynamic(() => import('@/tools/pdf/Reorder')),
  'study-pomodoro': dynamic(() => import('@/tools/study/Pomodoro')),
  'study-flashcards': dynamic(() => import('@/tools/study/Flashcards')),
  'study-citation': dynamic(() => import('@/tools/study/Citation')),
  'study-to-do': dynamic(() => import('@/tools/study/Todo')),
  'text-counter': dynamic(() => import('@/tools/text/Counter')),
  'text-case': dynamic(() => import('@/tools/text/CaseConverter')),
  'text-duplicate-lines': dynamic(() => import('@/tools/text/DuplicateLines')),
  'text-find-replace': dynamic(() => import('@/tools/text/FindReplace')),
  'text-lorem-ipsum': dynamic(() => import('@/tools/text/LoremIpsum')),
  'audio-convert': dynamic(() => import('@/tools/audio/Convert')),
  'audio-trim': dynamic(() => import('@/tools/audio/Trim')),
  'audio-normalise': dynamic(() => import('@/tools/audio/Normalise')),
  'audio-speed': dynamic(() => import('@/tools/audio/Speed')),
  'audio-recorder': dynamic(() => import('@/tools/audio/Recorder')),
  'audio-metronome': dynamic(() => import('@/tools/audio/Metronome')),
  'audio-tone-generator': dynamic(() => import('@/tools/audio/Tone')),
  'video-extract-audio': dynamic(() => import('@/tools/video/ExtractAudio')),
  'video-trim': dynamic(() => import('@/tools/video/Trim')),
  'video-gif': dynamic(() => import('@/tools/video/Gif')),
  'documents-markdown-to-pdf': dynamic(() => import('@/tools/documents/MarkdownPdf')),
  'documents-csv-json': dynamic(() => import('@/tools/documents/CsvJson')),
  'documents-csv-cleaner': dynamic(() => import('@/tools/documents/CsvClean')),
};

export function ToolRunner({ id }: { id: string }) {
  const Screen = TOOL_SCREENS[id as keyof typeof TOOL_SCREENS];
  return <Screen />;
}
