import type { WordPair } from './types';

export const STORAGE_KEYS = {
  players: 'undercover.players.v1',
  wordPairs: 'undercover.wordpairs.v1',
  usedPairs: 'undercover.usedpairs.v1'
} as const;

export const DEFAULT_WORD_PAIRS: WordPair[] = [
  { civilian: 'Strand', undercover: 'Wüste' },
  { civilian: 'Kaffee', undercover: 'Tee' },
  { civilian: 'Pizza', undercover: 'Burger' },
  { civilian: 'Laptop', undercover: 'Tablet' },
  { civilian: 'Berg', undercover: 'Hügel' }
];
