/**
 * Every tool is defined once, here. Navigation, search and related links read from this list.
 * `ready` turns true when the tool itself is built.
 */
export const TOOL_CATEGORIES = {
  pdf: { name: 'PDF', description: 'Combine, split and tidy up PDF files.' },
  image: { name: 'Image', description: 'Resize, convert and shrink pictures.' },
  text: { name: 'Text', description: 'Count, clean and change text.' },
} as const;
export type ToolCategory = keyof typeof TOOL_CATEGORIES;

export interface Tool {
  id: string;
  category: ToolCategory;
  slug: string;
  name: string;
  description: string;
  ready: boolean;
}

const tool = (category: ToolCategory, slug: string, name: string, description: string): Tool => ({
  id: `${category}-${slug}`, category, slug, name, description, ready: false,
});

export const TOOLS: Tool[] = [
  tool('pdf', 'merge', 'Merge PDF', 'Join several PDFs into one file.'),
  tool('pdf', 'split', 'Split PDF', 'Pull out the pages you need.'),
  tool('pdf', 'compress', 'Compress PDF', 'Make a scanned PDF small enough to upload.'),
  tool('pdf', 'to-images', 'PDF to images', 'Save each page as a picture.'),
  tool('pdf', 'from-images', 'Images to PDF', 'Turn photos of your notes into one PDF.'),
  tool('pdf', 'rotate', 'Rotate PDF', 'Fix pages that are sideways.'),
  tool('pdf', 'reorder', 'Reorder PDF pages', 'Put pages in the right order.'),
  tool('image', 'compress', 'Compress image', 'Shrink a photo and compare the size.'),
  tool('image', 'resize', 'Resize image', 'Set the exact width and height a form asks for.'),
  tool('image', 'crop', 'Crop image', 'Cut a picture down to the part you want.'),
  tool('image', 'convert', 'Convert image', 'Switch between PNG, JPG, WebP and AVIF.'),
  tool('image', 'remove-metadata', 'Remove photo metadata', 'Strip location and camera details from a photo.'),
  tool('text', 'counter', 'Word counter', 'Count words, characters and reading time.'),
  tool('text', 'case', 'Case converter', 'Change text to upper, lower or title case.'),
  tool('text', 'duplicate-lines', 'Remove duplicate lines', 'Keep one copy of each line in a list.'),
  tool('text', 'find-replace', 'Find and replace', 'Change text in bulk, with pattern matching.'),
  tool('text', 'lorem-ipsum', 'Lorem ipsum', 'Generate filler text for a layout.'),
];
