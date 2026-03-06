export type Role = 'civilian' | 'undercover' | 'mr_white';

export type Phase =
  | 'setup'
  | 'words'
  | 'entry'
  | 'reveal'
  | 'round'
  | 'mrwhite_guess'
  | 'game_over';

export type WordPair = {
  civilian: string;
  undercover: string;
};

export type Assignment = {
  name: string;
  role: Role;
  word: string;
  alive: boolean;
};

export type RoleConfig = {
  undercovers: number;
  mrWhites: number;
};
