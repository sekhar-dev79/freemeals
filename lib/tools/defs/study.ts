import { Layers, ListTodo, Quote, Timer } from 'lucide-react';
import type { ToolDefinition } from '../types';

export const STUDY_TOOLS: ToolDefinition[] = [
  {
    category: 'study', slug: 'pomodoro', name: 'Pomodoro timer', icon: Timer,
    description: 'Study in short, focused sessions with breaks in between.',
    keywords: ['timer', 'focus', 'study', 'break', 'concentration', 'clock'], input: 'Session lengths', output: 'A timer with breaks',
    steps: ['Pick one thing to work on.', 'Start the timer and work until it rings.', 'Take the short break, then start again.', 'After four sessions, take the long break.'],
    faq: [
      ['Does it work if I switch tabs?', 'Yes. The time left also shows in the tab title. The sound may come a few seconds late, because browsers slow down hidden tabs.'],
      ['Why 25 minutes?', 'It is short enough to feel easy to start. If you keep getting interrupted by the bell, try 50 minutes with a 10-minute break.'],
      ['Why is there no sound?', 'Check that your device isn’t muted. Phones in silent mode may block sound from web pages.'],
    ],
    limits: 'The page must stay open. A phone may pause it if the screen locks.',
  },
  {
    category: 'study', slug: 'flashcards', name: 'Flashcards', icon: Layers,
    description: 'Make your own cards and review each one just before you would forget it.',
    keywords: ['revision', 'memory', 'cards', 'spaced', 'repetition', 'learn', 'study', 'anki'], input: 'Questions and answers', output: 'Decks to review',
    steps: ['Create a deck and add cards, one at a time or by pasting a list.', 'Read the question, answer in your head, then show the answer.', 'Say how well you knew it.', 'Come back when cards are due.'],
    faq: [
      ['How does it decide when to show a card?', 'Each time you know a card, it waits longer: a day, then a few days, then weeks. Forgotten cards come back within a minute.'],
      ['Where are my cards kept?', 'In this browser, on this device. Nobody else can see them, but clearing your browsing data deletes them, so save a backup.'],
      ['Can I use them on my phone too?', 'Yes. Save a backup on one device and import it on the other. They don’t stay in step by themselves.'],
      ['What makes a good card?', 'One small fact on each. Two short cards work better than one long one.'],
    ],
    limits: 'Up to 5,000 cards in a deck. Text only.',
  },
  {
    category: 'study', slug: 'citation', name: 'Citation generator', icon: Quote,
    description: 'Format a book, article or web page in APA, MLA, Harvard or IEEE style.',
    keywords: ['reference', 'bibliography', 'apa', 'mla', 'harvard', 'ieee', 'essay', 'cite', 'project'], input: 'Details of a source', output: 'A formatted reference',
    steps: ['Choose a style and the kind of source.', 'Fill in what you know. Leave out what you don’t.', 'Copy the reference with its italics into your document.'],
    faq: [
      ['Which style should I use?', 'The one your teacher or journal asks for. Engineering often uses IEEE, psychology uses APA, and literature uses MLA.'],
      ['What if there is no author?', 'Leave it empty. The reference will start with the title, as these styles ask. For an organisation, use the last name box.'],
      ['Why does my college’s example look different?', 'Harvard in particular has many versions. Follow your college’s guide where it disagrees.'],
      ['Does it look up details for me?', 'No. It formats what you type, so check names and dates against the source.'],
    ],
    limits: 'Books, journal articles and web pages. Capital letters in titles are kept as you type them.',
  },
  {
    category: 'study', slug: 'to-do', name: 'To-do list', icon: ListTodo,
    description: 'Keep track of homework and deadlines, with the most urgent at the top.',
    keywords: ['tasks', 'homework', 'deadline', 'planner', 'list', 'study', 'checklist'], input: 'Tasks and dates', output: 'A sorted list',
    steps: ['Add a task, with a date if it has one.', 'Tick it when it is done.', 'Clear finished tasks when you want a tidy list.'],
    faq: [
      ['Is my list private?', 'Yes. It is kept in this browser and never sent anywhere.'],
      ['Will I get reminders?', 'No. Late tasks are marked in the list, but the page can’t alert you when it is closed.'],
      ['Can I see it on another device?', 'No. Each browser has its own list.'],
    ],
    limits: 'Kept until you clear your browsing data.',
  },
];
