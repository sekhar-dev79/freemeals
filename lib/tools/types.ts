import type { LucideIcon } from 'lucide-react';
import type { ComponentType } from 'react';

export const TOOL_CATEGORIES = {
  pdf: { name: 'PDF', description: 'Combine, split, shrink and convert PDF files.' },
  image: { name: 'Image', description: 'Shrink, resize, crop and convert pictures.' },
  text: { name: 'Text', description: 'Count, clean and change text.' },
  calculators: { name: 'Calculators', description: 'Marks, money, dates and units.' },
  study: { name: 'Study', description: 'Plan, revise and cite.' },
  developer: { name: 'Code and maths', description: 'Check, encode, generate and plot.' },
  audio: { name: 'Audio', description: 'Convert, trim, record and practise.' },
  video: { name: 'Video', description: 'Quick jobs on short clips.' },
  documents: { name: 'Documents', description: 'Work with Markdown and CSV files.' },
} as const;
export type ToolCategory = keyof typeof TOOL_CATEGORIES;

export interface Tool {
  id: string;
  category: ToolCategory;
  slug: string;
  name: string;
  /** One plain sentence. Also used in search results. */
  description: string;
  icon: LucideIcon;
  /** Other words people search for. */
  keywords: string[];
  /** What goes in and what comes out, in plain words. */
  input: string;
  output: string;
  /** Per file. Missing for tools that don't take files. */
  maxFileMb?: number;
  /** Three to five steps. */
  steps: string[];
  /** Three to five questions with answers. */
  faq: [question: string, answer: string][];
  /** Limits worth knowing before starting. */
  limits: string;
  load: () => Promise<{ default: ComponentType }>;
}
export type ToolDefinition = Omit<Tool, 'id'>;
