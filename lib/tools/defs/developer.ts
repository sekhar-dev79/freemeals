import { Binary, Braces, ChartSpline, KeyRound, QrCode, Regex } from 'lucide-react';
import type { ToolDefinition } from '../types';

const PRIVATE: [string, string] = ['Is what I paste sent anywhere?', 'No. Everything happens in this browser tab.'];

export const DEVELOPER_TOOLS: ToolDefinition[] = [
  {
    category: 'developer', slug: 'json', name: 'JSON formatter', icon: Braces,
    description: 'Tidy up JSON, check that it is valid, and find the exact spot of a mistake.',
    keywords: ['json', 'validate', 'format', 'pretty', 'minify', 'code', 'api'], input: 'JSON', output: 'Formatted JSON',
    steps: ['Paste your JSON.', 'Fix any mistake it points to.', 'Choose a layout and copy the result.'],
    faq: [
      ['Why are single quotes not allowed?', 'The JSON standard only accepts double quotes. JavaScript is more relaxed, so code copied from it often needs changing.'],
      ['Why did a long number change?', 'Browsers can’t hold whole numbers beyond about 16 digits exactly. Put long IDs in quotes to keep them safe.'],
      ['Can I add comments?', 'No. JSON has no comments, so remove them before checking.'],
      PRIVATE,
    ],
    limits: 'Very large files, above about 10 MB, may be slow.',
  },
  {
    category: 'developer', slug: 'base64', name: 'Base64 encoder and decoder', icon: Binary,
    description: 'Turn text or a small file into Base64, and back again.',
    keywords: ['encode', 'decode', 'base64', 'convert', 'code', 'data'], input: 'Text, Base64 or a file', output: 'Base64 or the original',
    steps: ['Choose which way to convert.', 'Paste your text, or add a file.', 'Copy the result.'],
    faq: [
      ['What is Base64 for?', 'It writes any data using plain letters and digits, so it can travel through systems made for text, such as email.'],
      ['Is it a way to hide a password?', 'No. Anyone can turn it back in a second. It isn’t encryption.'],
      ['Why is the result longer?', 'Four characters are used for every three bytes, so it grows by about a third.'],
      PRIVATE,
    ],
    limits: 'Files up to 5 MB. Text is treated as UTF-8.', maxFileMb: 5,
  },
  {
    category: 'developer', slug: 'regex', name: 'Regex tester', icon: Regex,
    description: 'Try a regular expression on your own text and see every match and group.',
    keywords: ['regex', 'pattern', 'match', 'regular expression', 'code', 'test'], input: 'A pattern and some text', output: 'Highlighted matches',
    steps: ['Type a pattern.', 'Paste some text to test it on.', 'Look at the highlights and the table of groups.'],
    faq: [
      ['Which kind of regex is this?', 'JavaScript’s. Most patterns also work in Python or Java, but there are small differences, mainly in special features.'],
      ['What are groups?', 'The parts of a match inside round brackets. They let you pull out pieces, such as the year in a date.'],
      ['Why was my pattern stopped?', 'Patterns with repeats inside repeats, such as (a+)+, can take almost forever. We stop them after two seconds.'],
      PRIVATE,
    ],
    limits: 'Shows up to 1,000 matches. Patterns are stopped after two seconds.',
  },
  {
    category: 'developer', slug: 'qr-code', name: 'QR code generator', icon: QrCode,
    description: 'Make a QR code for a link, some text or your Wi-Fi, ready to print.',
    keywords: ['qr', 'code', 'link', 'wifi', 'poster', 'scan', 'generate'], input: 'A link, text or Wi-Fi details', output: 'A PNG or SVG picture',
    steps: ['Type a link or text, or choose Wi-Fi.', 'Pick a size.', 'Download it as PNG, or as SVG for print.', 'Scan it with your phone before you print copies.'],
    faq: [
      ['Will the code stop working one day?', 'No. The link is inside the code itself, with nothing in between. It works for as long as the link does.'],
      ['PNG or SVG?', 'PNG works everywhere. SVG stays sharp at any size, so it is better for posters.'],
      ['Why won’t my code scan?', 'Keep the white border, print it at least 2 cm wide and use dark on light. Shorter links make simpler codes.'],
      PRIVATE,
    ],
    limits: 'Up to about 2,900 characters, and fewer with higher damage protection.',
  },
  {
    category: 'developer', slug: 'random', name: 'Password and random numbers', icon: KeyRound,
    description: 'Create a strong password, or draw fair random numbers for a game or raffle.',
    keywords: ['password', 'random', 'number', 'generator', 'secure', 'raffle', 'dice'], input: 'Your rules', output: 'A password or numbers',
    steps: ['Choose a password or random numbers.', 'Set the length or the range.', 'Create it, then copy the result.'],
    faq: [
      ['Is it safe to use a password from a website?', 'This one is made on your device with the browser’s secure random source, and never sent or saved. Keep it in a password manager.'],
      ['How long should a password be?', 'At least 12 characters, and 16 is better. Length helps more than symbols do.'],
      ['Are the numbers really fair?', 'Every number in the range has the same chance, and nothing depends on earlier draws.'],
    ],
    limits: 'Passwords of 8 to 64 characters, and up to 10,000 numbers at a time.',
  },
  {
    category: 'developer', slug: 'graph', name: 'Graph plotter', icon: ChartSpline,
    description: 'Draw the graph of a function, or compare up to four at once.',
    keywords: ['graph', 'plot', 'function', 'maths', 'curve', 'equation', 'draw'], input: 'Functions of x', output: 'A graph',
    steps: ['Type a function of x, such as x^2 − 3.', 'Add more functions to compare them.', 'Drag to move and use the buttons to zoom.', 'Download the picture.'],
    faq: [
      ['How do I write powers and roots?', 'Use ^ for powers, as in x^3, and sqrt(x) for square roots. You can write 2x without a multiplication sign.'],
      ['Why does part of the graph have a gap?', 'The function has no value there. For example, 1/x has none at zero, and sqrt(x) has none below zero.'],
      ['Can it plot circles?', 'Not from one equation. Plot the two halves instead: sqrt(9 − x^2) and −sqrt(9 − x^2).'],
    ],
    limits: 'Functions of x only. Angles are in radians.',
  },
];
