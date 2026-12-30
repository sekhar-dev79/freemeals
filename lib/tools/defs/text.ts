import { CaseSensitive, Hash, ListX, Pilcrow, Replace } from 'lucide-react';
import type { ToolDefinition } from '../types';

const PRIVATE: [string, string] = ['Is my text saved or sent anywhere?', 'No. It stays in this browser tab and is gone when you close it.'];

export const TEXT_TOOLS: ToolDefinition[] = [
  {
    category: 'text', slug: 'counter', name: 'Word counter', icon: Hash,
    description: 'Count words, characters and sentences, and see how long your text takes to read.',
    keywords: ['words', 'characters', 'count', 'essay', 'length', 'reading time', 'letters'], input: 'Text', output: 'Counts',
    steps: ['Type or paste your text.', 'Read the counts, which update as you type.', 'Set a word limit if your assignment has one.'],
    faq: [
      ['How is a word counted?', 'Anything between spaces that contains a letter or a number is one word, so “well-known” counts once. Word processors count the same way.'],
      ['How is reading time worked out?', 'At 200 words a minute, a common pace for reading silently. Reading aloud takes longer.'],
      ['Does it work for Telugu and Hindi?', 'Yes. Characters are counted as a reader sees them, so a letter with its vowel sign counts once.'],
      PRIVATE,
    ],
    limits: 'No fixed limit. Very long texts, such as whole books, may slow down typing.',
    load: () => import('@/tools/text/Counter'),
  },
  {
    category: 'text', slug: 'case', name: 'Case converter', icon: CaseSensitive,
    description: 'Switch text between capitals, small letters, title case and coding styles.',
    keywords: ['uppercase', 'lowercase', 'capital', 'title', 'sentence', 'camel', 'snake', 'letters'], input: 'Text', output: 'Text in the new case',
    steps: ['Type or paste your text.', 'Choose a style.', 'Copy the result.'],
    faq: [
      ['What is the difference between title and sentence case?', 'Title case capitalises most words, as in a heading. Sentence case capitalises only the first word of each sentence.'],
      ['Why did a name lose its capital?', 'Sentence case can’t tell that “Priya” is a name, so check names afterwards.'],
      ['What are camelCase and snake_case for?', 'Programmers use them to name things, because names in code can’t contain spaces.'],
      PRIVATE,
    ],
    limits: 'No fixed limit. Scripts without capital letters, such as Telugu, stay the same.',
    load: () => import('@/tools/text/CaseConverter'),
  },
  {
    category: 'text', slug: 'duplicate-lines', name: 'Remove duplicate lines', icon: ListX,
    description: 'Clean up a list by keeping one copy of each line.',
    keywords: ['unique', 'list', 'dedupe', 'lines', 'clean', 'sort', 'repeat'], input: 'A list, one item on each line', output: 'The list without repeats',
    steps: ['Paste your list with one item on each line.', 'Choose whether capitals and extra spaces matter.', 'Copy the clean list.'],
    faq: [
      ['Which copy is kept?', 'The first one. The other lines stay in their original order, unless you choose to sort them.'],
      ['Why are two lines that look the same both kept?', 'One may have an extra space or different capitals. Turn on both options to treat them as the same.'],
      ['What happens to blank lines?', 'They are kept, because they often separate groups. Turn on “Remove blank lines” to drop them.'],
      PRIVATE,
    ],
    limits: 'No fixed limit.',
    load: () => import('@/tools/text/DuplicateLines'),
  },
  {
    category: 'text', slug: 'find-replace', name: 'Find and replace', icon: Replace,
    description: 'Change a word or pattern everywhere in your text at once.',
    keywords: ['regex', 'substitute', 'replace', 'search', 'pattern', 'text'], input: 'Text', output: 'Text with the changes made',
    steps: ['Paste your text.', 'Type what to find and what to put in its place.', 'Turn on pattern matching if you need it.', 'Copy the result.'],
    faq: [
      ['What is a pattern?', 'A regular expression: a way to describe text instead of spelling it out. For example, \\d+ finds any run of digits.'],
      ['Can I reuse part of what was found?', 'Yes. Put brackets around it in the pattern, then write $1 in the replacement. $2 is the second pair of brackets.'],
      ['Why did it say the pattern took too long?', 'Some patterns need an enormous number of steps on some text. We stop them after two seconds so the page doesn’t freeze.'],
      PRIVATE,
    ],
    limits: 'Patterns use JavaScript’s regular expressions and are stopped after two seconds.',
    load: () => import('@/tools/text/FindReplace'),
  },
  {
    category: 'text', slug: 'lorem-ipsum', name: 'Lorem ipsum generator', icon: Pilcrow,
    description: 'Create filler text for posters, slides and page layouts.',
    keywords: ['placeholder', 'dummy', 'filler', 'design', 'generate', 'text'], input: 'How much you need', output: 'Filler text',
    steps: ['Choose paragraphs, sentences or words.', 'Set how many.', 'Copy the text.'],
    faq: [
      ['What does lorem ipsum mean?', 'Nothing useful. It is scrambled Latin, based on a text by Cicero, so readers look at the design and not the words.'],
      ['When should I use it?', 'While you are designing something and the real text isn’t written yet. Replace it before you publish or hand in your work.'],
      ['Is the text the same every time?', 'It always starts with the well-known “Lorem ipsum dolor sit amet”, and the rest is shuffled each time.'],
    ],
    limits: 'Up to 100 paragraphs, 500 sentences or 5,000 words at a time.',
    load: () => import('@/tools/text/LoremIpsum'),
  },
];
