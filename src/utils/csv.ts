import type { WordPair } from '../types';

export function parseCsvPairs(input: string): WordPair[] {
  const lines = input
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  return lines
    .map((line) => {
      const [first, second] = line.split(',').map((part) => part?.trim());
      if (!first || !second) return null;
      return { civilian: first, undercover: second };
    })
    .filter((pair): pair is WordPair => pair !== null);
}

export function toCsv(pairs: WordPair[]): string {
  return pairs.map((pair) => `${pair.civilian},${pair.undercover}`).join('\n');
}
