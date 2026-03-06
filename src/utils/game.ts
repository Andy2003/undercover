import type { Assignment, Role, RoleConfig, WordPair } from '../types';

function shuffle<T>(array: T[]): T[] {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function pickRandom<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

export function buildAssignments(players: string[], roleConfig: RoleConfig, pair: WordPair): Assignment[] {
  const shuffledIdx = shuffle(players.map((_, idx) => idx));
  const assignments: Assignment[] = players.map((name) => ({
    name,
    role: 'civilian',
    word: pair.civilian,
    alive: true
  }));

  for (let i = 0; i < roleConfig.undercovers; i += 1) {
    const idx = shuffledIdx[i];
    if (idx === undefined) continue;
    assignments[idx] = {
      ...assignments[idx],
      role: 'undercover',
      word: pair.undercover
    };
  }

  for (let i = 0; i < roleConfig.mrWhites; i += 1) {
    const idx = shuffledIdx[roleConfig.undercovers + i];
    if (idx === undefined) continue;
    assignments[idx] = {
      ...assignments[idx],
      role: 'mr_white',
      word: ''
    };
  }

  return assignments;
}

export function countAlive(assignments: Assignment[], role: Role): number {
  return assignments.filter((p) => p.alive && p.role === role).length;
}

export function firstAliveIndex(assignments: Assignment[]): number {
  return assignments.findIndex((p) => p.alive);
}

function eligibleClueStarterIndexes(assignments: Assignment[]): number[] {
  const nonMrWhite = assignments
    .map((p, idx) => (p.alive && p.role !== 'mr_white' ? idx : -1))
    .filter((idx) => idx >= 0);

  if (nonMrWhite.length > 0) return nonMrWhite;

  return assignments
    .map((p, idx) => (p.alive ? idx : -1))
    .filter((idx) => idx >= 0);
}

export function randomClueStarterIndex(assignments: Assignment[]): number {
  const eligible = eligibleClueStarterIndexes(assignments);
  if (eligible.length === 0) return -1;
  return pickRandom(eligible);
}

export function nextAliveIndex(assignments: Assignment[], current: number): number {
  const aliveIndexes = assignments
    .map((p, idx) => (p.alive ? idx : -1))
    .filter((idx) => idx >= 0);

  if (aliveIndexes.length === 0) return -1;

  const pos = aliveIndexes.indexOf(current);
  if (pos === -1) return aliveIndexes[0] ?? -1;
  return aliveIndexes[(pos + 1) % aliveIndexes.length] ?? -1;
}

export function nextClueStarterIndex(assignments: Assignment[], current: number): number {
  const eligible = eligibleClueStarterIndexes(assignments);

  if (eligible.length === 0) return -1;

  const pos = eligible.indexOf(current);
  if (pos === -1) return eligible[0] ?? -1;
  return eligible[(pos + 1) % eligible.length] ?? -1;
}

export function maxUndercovers(playerCount: number, mrWhites: number): number {
  const byPlayers = Math.max(0, playerCount - mrWhites);
  const byMajority = Math.max(0, Math.floor((playerCount - 1) / 2));
  return Math.min(byPlayers, byMajority);
}

export function maxMrWhites(playerCount: number, undercovers: number): number {
  return Math.min(1, Math.max(0, playerCount - undercovers));
}
