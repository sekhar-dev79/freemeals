export interface SearchItem {
  href: string;
  name: string;
  /** What kind of thing it is, shown beside the name. */
  kind: string;
  /** Description and other words people might type. */
  text: string;
  external?: boolean;
}

/** True when the words differ by one letter: changed, missing, extra or swapped. */
export function nearlySame(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const [restA, restB] = [a.slice(i), b.slice(i)];
  return restA.slice(1) === restB.slice(1) || restA === restB.slice(1) || restA.slice(1) === restB || (restA.length > 1 && restA[0] === restB[1] && restA[1] === restB[0] && restA.slice(2) === restB.slice(2));
}

/** Things that match every word typed, best first. Forgives one wrong letter in longer words. */
export function search<T extends SearchItem>(items: T[], query: string): T[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return items;
  const score = (item: T) => {
    const name = item.name.toLowerCase();
    const nameWords = name.split(/[^\p{L}\p{M}\p{N}]+/u);
    const text = `${item.kind} ${item.text}`.toLowerCase();
    const textWords = text.split(/[^\p{L}\p{M}\p{N}]+/u);
    let total = name === words.join(' ') ? 20 : name.startsWith(words.join(' ')) ? 6 : 0;
    for (const word of words) {
      if (nameWords.includes(word)) total += 8;
      else if (nameWords.some((other) => other.startsWith(word))) total += 6;
      else if (name.includes(word)) total += 4;
      else if (textWords.includes(word)) total += 3;
      else if (text.includes(word)) total += 2;
      else if (word.length >= 4 && [...nameWords, ...textWords].some((other) => nearlySame(word, other) || nearlySame(word, other.slice(0, word.length)))) total += 1;
      else return 0;
    }
    return total;
  };
  return items.map((item) => ({ item, points: score(item) })).filter(({ points }) => points > 0).sort((a, b) => b.points - a.points).map(({ item }) => item);
}
