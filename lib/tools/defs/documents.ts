import { FileJson2, FileText, Sparkles } from 'lucide-react';
import type { ToolDefinition } from '../types';

const PRIVATE: [string, string] = ['Is my file uploaded?', 'No. It is opened and changed in your browser, and stays on your device.'];

export const DOCUMENT_TOOLS: ToolDefinition[] = [
  {
    category: 'documents', slug: 'markdown-to-pdf', name: 'Markdown to PDF', icon: FileText,
    description: 'Write or open Markdown, see it laid out, and save it as a clean PDF.',
    keywords: ['markdown', 'md', 'pdf', 'convert', 'report', 'notes', 'readme'], input: 'Markdown text', output: 'A PDF', maxFileMb: 5,
    steps: ['Type Markdown, or open a file.', 'Check the preview.', 'Choose Save as PDF, then pick “Save as PDF” in the print window.'],
    faq: [
      ['What is Markdown?', 'Plain text with a few symbols for layout, such as # for a heading and ** for bold. Many note apps use it.'],
      ['Why does a print window open?', 'Your browser makes the PDF itself. That keeps text sharp and searchable, and handles every script correctly.'],
      ['How do I remove the date and web address?', 'In the print window, open More settings and turn off “Headers and footers”.'],
      ['Why is a picture missing?', 'Pictures from other websites are blocked to protect your privacy.'],
    ],
    limits: 'Text files up to 5 MB. Prints on A4 with standard margins.',
  },
  {
    category: 'documents', slug: 'csv-json', name: 'CSV to JSON and back', icon: FileJson2,
    description: 'Convert spreadsheet data to JSON for code, or JSON to CSV for Excel.',
    keywords: ['csv', 'json', 'convert', 'excel', 'spreadsheet', 'data', 'sheet'], input: 'CSV or JSON', output: 'JSON or CSV', maxFileMb: 20,
    steps: ['Choose which way to convert.', 'Paste your data, or open a file.', 'Check the result, then download or copy it.'],
    faq: [
      ['Why did “007” stay as text?', 'Turning it into a number would lose the zeros. The same goes for very long IDs and phone numbers.'],
      ['What happens to data inside data?', 'It becomes extra columns with a dot in the name, such as address.city.'],
      ['Can it open Excel files?', 'Not directly. In Excel, choose Save As and pick CSV UTF-8.'],
      PRIVATE,
    ],
    limits: 'Files up to 20 MB. The first row of a CSV must hold the headings.',
  },
  {
    category: 'documents', slug: 'csv-cleaner', name: 'CSV cleaner', icon: Sparkles,
    description: 'Fix a messy table: remove repeats, empty rows and stray spaces.',
    keywords: ['csv', 'clean', 'duplicates', 'spreadsheet', 'data', 'excel', 'tidy'], input: 'One CSV file', output: 'A clean CSV', maxFileMb: 20,
    steps: ['Open a CSV file.', 'Choose what to clean.', 'Check the preview and the list of changes.', 'Download the clean file.'],
    faq: [
      ['When do two rows count as repeats?', 'When every cell matches. Keep “Tidy extra spaces” on so that a stray space doesn’t hide a repeat.'],
      ['Why do Telugu or Hindi letters break in Excel?', 'Excel guesses the wrong encoding. Files saved here carry a marker that tells it to read them correctly.'],
      ['Which separator should I use?', 'Commas suit most programs. Some versions of Excel in Europe expect semicolons.'],
      PRIVATE,
    ],
    limits: 'Files up to 20 MB. The first row must hold the headings.',
  },
];
