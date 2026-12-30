import { ArrowDownUp, Combine, FileImage, FileInput, Images, RotateCw, Scissors } from 'lucide-react';
import type { ToolDefinition } from '../types';

const PRIVATE: [string, string] = ['Is my PDF uploaded anywhere?', 'No. The work happens in your browser, on your own device. You can load this page, go offline and it still works.'];
const LOCKED: [string, string] = ['Does it work with password-protected PDFs?', 'No. Open the file in a PDF reader with its password, save or print an unlocked copy, and use that.'];

export const PDF_TOOLS: ToolDefinition[] = [
  {
    category: 'pdf', slug: 'merge', name: 'Merge PDF', icon: Combine,
    description: 'Join several PDFs into one file, in the order you choose.',
    keywords: ['combine', 'join', 'pdf', 'assignments', 'pages'], input: 'Two or more PDF files', output: 'One PDF', maxFileMb: 100,
    steps: ['Add two or more PDFs.', 'Use the arrows to put them in order.', 'Choose Merge, then download the new file.'],
    faq: [
      PRIVATE,
      ['Is there a limit on how many files I can join?', 'There is no fixed number. Very large sets depend on how much memory your phone or computer has.'],
      ['Will the pages look different?', 'No. Pages are copied as they are, so text stays sharp and can still be selected.'],
      LOCKED,
    ],
    limits: 'PDF files up to 100 MB each. Bookmarks from the original files are not carried over.',
    load: () => import('@/tools/pdf/Merge'),
  },
  {
    category: 'pdf', slug: 'split', name: 'Split PDF', icon: Scissors,
    description: 'Take out the pages you need, or cut a PDF into separate files.',
    keywords: ['extract', 'separate', 'pages', 'pdf', 'cut', 'range'], input: 'One PDF file', output: 'One or more PDFs', maxFileMb: 100,
    steps: ['Add your PDF.', 'Type the pages you want, such as 1-3, 5.', 'Choose whether you want one file or one for each part.', 'Split it and download the result.'],
    faq: [
      ['How do I write page ranges?', 'Use a dash for a range and commas between parts. “1-3, 7” means pages 1, 2, 3 and 7. “8-” means page 8 to the end.'],
      ['Can I get every page as its own file?', 'Yes. Choose “Every page as its own file” and you get a ZIP with one PDF for each page.'],
      PRIVATE, LOCKED,
    ],
    limits: 'One PDF up to 100 MB. Bookmarks are not carried over.',
    load: () => import('@/tools/pdf/Split'),
  },
  {
    category: 'pdf', slug: 'compress', name: 'Compress PDF', icon: FileInput,
    description: 'Make a PDF small enough to email or upload by shrinking the pictures inside it.',
    keywords: ['reduce', 'shrink', 'size', 'smaller', 'pdf', 'compress', 'kb', 'upload'], input: 'One PDF file', output: 'A smaller PDF', maxFileMb: 100,
    steps: ['Add your PDF.', 'Pick how much to shrink it. Balanced suits most scans.', 'Compare the size before and after, then download.'],
    faq: [
      ['Why did my file hardly shrink?', 'This tool shrinks pictures. A PDF that is mostly text has little to remove, so there isn’t much to gain.'],
      ['Will my text get blurry?', 'Real text stays sharp. In a scan the page is itself a picture, so with Strong the letters can look softer.'],
      ['Can I compress to an exact size?', 'Not exactly. Start with Balanced, and use Strong if the result is still too big for the form you are filling in.'],
      PRIVATE,
    ],
    limits: 'One PDF up to 100 MB. Pictures in CMYK, JPEG 2000 or fax formats are left as they are.',
    load: () => import('@/tools/pdf/Compress'),
  },
  {
    category: 'pdf', slug: 'to-images', name: 'PDF to images', icon: FileImage,
    description: 'Save the pages of a PDF as JPG or PNG pictures.',
    keywords: ['convert', 'jpg', 'png', 'pdf', 'pictures', 'export', 'photo'], input: 'One PDF file', output: 'JPG or PNG pictures', maxFileMb: 100,
    steps: ['Add your PDF.', 'Choose JPG or PNG, and how sharp the pictures should be.', 'Convert, then download one page or all of them.'],
    faq: [
      ['Should I pick JPG or PNG?', 'JPG files are smaller and suit photos and scans. PNG keeps text and diagrams crisper, but the files are bigger.'],
      ['What does the resolution mean?', 'It is the number of dots for each inch of the page. 150 is fine on screens. Choose 300 if you plan to print.'],
      PRIVATE, LOCKED,
    ],
    limits: 'One PDF up to 100 MB. Very large pages at 300 dots per inch may be too much for some phones.',
    load: () => import('@/tools/pdf/ToImages'),
  },
  {
    category: 'pdf', slug: 'from-images', name: 'Images to PDF', icon: Images,
    description: 'Turn photos of notes, certificates or homework into a single PDF.',
    keywords: ['jpg', 'photo', 'scan', 'convert', 'pdf', 'pictures', 'notes', 'images'], input: 'JPG, PNG, WebP or AVIF pictures', output: 'One PDF', maxFileMb: 50,
    steps: ['Add your pictures.', 'Put them in order with the arrows.', 'Choose A4 pages or pages that match each picture.', 'Create the PDF and download it.'],
    faq: [
      ['Will my photos lose quality?', 'JPG and PNG pictures go in unchanged. Photos that were stored sideways, and other formats, are redrawn at high quality.'],
      ['My iPhone photos won’t open. Why?', 'iPhones often save HEIC files, which most browsers can’t read. Share the photo as a JPG first, or set the camera to “Most Compatible”.'],
      ['The PDF is too big to upload. What now?', 'Run it through Compress PDF, which shrinks the pictures inside it.'],
      PRIVATE,
    ],
    limits: 'JPG, PNG, WebP and AVIF pictures up to 50 MB each.',
    load: () => import('@/tools/pdf/FromImages'),
  },
  {
    category: 'pdf', slug: 'rotate', name: 'Rotate PDF', icon: RotateCw,
    description: 'Turn sideways or upside-down pages the right way up.',
    keywords: ['turn', 'sideways', 'pages', 'pdf', 'orientation'], input: 'One PDF file', output: 'One PDF', maxFileMb: 100,
    steps: ['Add your PDF and look at the page previews.', 'Turn a single page, or all of them at once.', 'Save and download the fixed file.'],
    faq: [
      ['Does the change stay when I open it elsewhere?', 'Yes. The new direction is saved in the file, so every PDF reader and printer will use it.'],
      ['Does rotating reduce quality?', 'No. Only the direction of the page is changed, nothing is redrawn.'],
      PRIVATE, LOCKED,
    ],
    limits: 'One PDF up to 100 MB.',
    load: () => import('@/tools/pdf/Rotate'),
  },
  {
    category: 'pdf', slug: 'reorder', name: 'Reorder PDF pages', icon: ArrowDownUp,
    description: 'Move pages into the right order and remove the ones you don’t need.',
    keywords: ['arrange', 'move', 'delete', 'remove', 'pages', 'pdf', 'sort', 'organise'], input: 'One PDF file', output: 'One PDF', maxFileMb: 100,
    steps: ['Add your PDF.', 'Drag the pages, or use the arrows under each one.', 'Remove any page you don’t want.', 'Save and download the new file.'],
    faq: [
      ['Can I undo removing a page?', 'Yes. Removed pages are listed under the others until you save, and you can put any of them back.'],
      ['Can I do this without a mouse?', 'Yes. Every page has buttons to move and remove it, which work with a keyboard or by touch.'],
      PRIVATE, LOCKED,
    ],
    limits: 'One PDF up to 100 MB. Bookmarks are not carried over.',
    load: () => import('@/tools/pdf/Reorder'),
  },
];
