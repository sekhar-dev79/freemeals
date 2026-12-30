import { Crop, EyeOff, ImageDown, RefreshCw, Scaling } from 'lucide-react';
import type { ToolDefinition } from '../types';

const PRIVATE: [string, string] = ['Are my pictures uploaded?', 'No. They are opened and changed inside your browser, and never leave your device.'];
const FORMATS = 'JPG, PNG, WebP, AVIF, GIF and BMP pictures up to 50 MB. For animated files, only the first frame is used.';

export const IMAGE_TOOLS: ToolDefinition[] = [
  {
    category: 'image', slug: 'compress', name: 'Compress image', icon: ImageDown,
    description: 'Make a photo or signature small enough for an online form, and compare it before you save.',
    keywords: ['reduce', 'size', 'kb', 'smaller', 'photo', 'jpg', 'compress', 'signature', 'form', 'exam', 'upload'], input: 'One picture', output: 'A smaller picture', maxFileMb: 50,
    steps: ['Add a picture.', 'Move the quality slider, or type the largest size the form allows.', 'Compare the size before and after.', 'Download the smaller picture.'],
    faq: [
      ['How do I get a photo under 50 KB?', 'Choose “Fit a size limit” and type 50. The tool lowers the quality first, and makes the picture smaller only if it has to.'],
      ['Why can’t I save as PNG here?', 'PNG always keeps every detail, so it can’t trade quality for size. For photos, JPG and WebP are far smaller.'],
      ['Which format should I choose?', 'Pick JPG for forms and portals, because all of them accept it. WebP is usually smaller, but some sites refuse it.'],
      PRIVATE,
    ],
    limits: FORMATS,
    load: () => import('@/tools/image/Compress'),
  },
  {
    category: 'image', slug: 'resize', name: 'Resize image', icon: Scaling,
    description: 'Set the exact width and height a form or website asks for.',
    keywords: ['dimensions', 'pixels', 'passport', 'photo', 'size', 'scale', 'width', 'height', 'form'], input: 'One picture', output: 'A picture in the new size', maxFileMb: 50,
    steps: ['Add a picture.', 'Type a width or height. The other side follows, unless you unlock it.', 'Resize and download.'],
    faq: [
      ['Will my picture look stretched?', 'Not while “Keep proportions” is on. If a form needs an exact shape, crop the picture first and then resize it.'],
      ['Can I make a picture bigger?', 'Yes, but no new detail can be added, so it will look softer.'],
      ['How do I turn centimetres into pixels?', 'Multiply by the print resolution and divide by 2.54. At 300 dots per inch, 3.5 cm is about 413 pixels.'],
      PRIVATE,
    ],
    limits: FORMATS,
    load: () => import('@/tools/image/Resize'),
  },
  {
    category: 'image', slug: 'crop', name: 'Crop image', icon: Crop,
    description: 'Cut a picture down to the part you want, in any shape.',
    keywords: ['cut', 'trim', 'photo', 'square', 'ratio', 'passport'], input: 'One picture', output: 'The part you kept', maxFileMb: 50,
    steps: ['Add a picture.', 'Drag the box or its corners, or type exact numbers.', 'Pick a fixed shape if you need one, such as a square.', 'Crop and download.'],
    faq: [
      ['Can I crop without a mouse?', 'Yes. Select the box and use the arrow keys to move it, or type the position and size.'],
      ['What shape is a passport photo?', 'It depends on the form. Many Indian forms ask for 3.5 cm by 4.5 cm, which is the 7:9 option here.'],
      ['Does cropping reduce quality?', 'The part you keep stays at full size. JPG and WebP are saved at high quality, and PNG loses nothing.'],
      PRIVATE,
    ],
    limits: FORMATS,
    load: () => import('@/tools/image/Crop'),
  },
  {
    category: 'image', slug: 'convert', name: 'Convert image', icon: RefreshCw,
    description: 'Change pictures between JPG, PNG, WebP and AVIF, one at a time or all together.',
    keywords: ['jpg', 'png', 'webp', 'avif', 'format', 'change', 'photo', 'convert'], input: 'One or more pictures', output: 'Pictures in the format you pick', maxFileMb: 50,
    steps: ['Add one or more pictures.', 'Choose the format you need.', 'Convert, then download each one or a ZIP of them all.'],
    faq: [
      ['What happens to see-through areas in a JPG?', 'JPG can’t be transparent, so those areas turn white. Choose PNG or WebP to keep them.'],
      ['Why is AVIF slow?', 'AVIF makes very small files, but takes far more work to create. Large photos can take a while on a phone.'],
      ['Can it open HEIC photos from an iPhone?', 'Only in browsers that support HEIC, such as Safari. Elsewhere, share the photo as a JPG first.'],
      PRIVATE,
    ],
    limits: FORMATS,
    load: () => import('@/tools/image/Convert'),
  },
  {
    category: 'image', slug: 'remove-metadata', name: 'Remove photo metadata', icon: EyeOff,
    description: 'Strip the hidden location, date and camera details from photos before you share them.',
    keywords: ['exif', 'gps', 'location', 'privacy', 'photo', 'metadata', 'hidden'], input: 'JPG, PNG or WebP pictures', output: 'The same pictures without hidden details', maxFileMb: 50,
    steps: ['Add one or more photos.', 'See which hidden details were found in each.', 'Download the clean copies.'],
    faq: [
      ['What is photo metadata?', 'Cameras and phones save extra facts inside a photo, such as when and where it was taken. Anyone you send the file to can read them.'],
      ['Does the picture itself change?', 'No. Only the hidden details are cut out. The picture is not saved again, so there is no loss of quality.'],
      ['Why is one detail sometimes kept?', 'Some photos are stored sideways with a note that says which way is up. That single note stays, or the photo would appear rotated.'],
      PRIVATE,
    ],
    limits: 'JPG, PNG and WebP pictures up to 50 MB each.',
    load: () => import('@/tools/image/RemoveMetadata'),
  },
];
