import { z } from 'zod';
import { ToolError } from './errors';

const cardSchema = z.object({
  id: z.string().min(1).max(100),
  front: z.string().min(1).max(2000),
  back: z.string().min(1).max(2000),
  /** When it should be shown next, in milliseconds. */
  due: z.number().default(0),
  /** Days until the next review. 0 while it is being learnt. */
  interval: z.number().min(0).max(36_500).default(0),
  /** How quickly the gaps grow. */
  ease: z.number().min(1.3).max(5).default(2.5),
});
const deckSchema = z.object({ id: z.string().min(1).max(100), name: z.string().min(1).max(100), cards: z.array(cardSchema).max(5000) });
export const decksSchema = z.array(deckSchema).max(500);
export type Card = z.infer<typeof cardSchema>;
export type Deck = z.infer<typeof deckSchema>;

export const RATINGS = { again: 'Again', hard: 'Hard', good: 'Good', easy: 'Easy' } as const;
export type Rating = keyof typeof RATINGS;
const MINUTE = 60_000;
const DAY = 86_400_000;

/** Spaced repetition based on the SM-2 method: easy cards wait longer, forgotten ones come back at once. */
export function review(card: Card, rating: Rating, now: number): Card {
  const { interval } = card;
  const ease = Math.min(5, Math.max(1.3, card.ease + { again: -0.2, hard: -0.15, good: 0, easy: 0.15 }[rating]));
  if (rating === 'again') return { ...card, ease, interval: 0, due: now + MINUTE };
  if (interval === 0 && rating === 'hard') return { ...card, ease, due: now + 10 * MINUTE };
  const days = interval === 0 ? (rating === 'easy' ? 4 : 1) : Math.max(interval + 1, Math.round(interval * { hard: 1.2, good: ease, easy: ease * 1.3 }[rating]));
  const next = Math.min(days, 36_500);
  return { ...card, ease, interval: next, due: now + next * DAY };
}
export function nextGap(card: Card, rating: Rating): string {
  const gap = review(card, rating, 0).due;
  if (gap < DAY) return `${Math.round(gap / MINUTE)} min`;
  const days = Math.round(gap / DAY);
  return days < 31 ? `${days} ${days === 1 ? 'day' : 'days'}` : days < 365 ? `${Math.round(days / 30)} mo` : `${(days / 365).toFixed(1)} yr`;
}
export const dueCards = (deck: Deck, now: number) => deck.cards.filter((card) => card.due <= now).sort((a, b) => a.due - b.due);

export const exportDecks = (decks: Deck[]) => JSON.stringify({ format: 'freemeals-flashcards', version: 1, decks }, null, 2);
export function importDecks(text: string): Deck[] {
  try {
    const data: unknown = JSON.parse(text);
    return decksSchema.parse(Array.isArray(data) ? data : (data as { decks: unknown }).decks);
  } catch {
    throw new ToolError('That file isn’t a flashcard export from this tool.');
  }
}
/** Adds imported decks. A deck that is already here is replaced, so importing twice doesn't duplicate it. */
export const mergeDecks = (current: Deck[], added: Deck[]) => [...current.filter((deck) => !added.some(({ id }) => id === deck.id)), ...added];
/** One card a line, with a tab or " - " between the two sides. */
export const parseCards = (text: string): Pick<Card, 'front' | 'back'>[] =>
  text.split(/\r?\n/).flatMap((line) => {
    const match = /^(.+?)(?:\t|\s+[-–—]\s+|\s*\|\s*)(.+)$/.exec(line.trim());
    return match ? [{ front: match[1]!.trim(), back: match[2]!.trim() }] : [];
  });
