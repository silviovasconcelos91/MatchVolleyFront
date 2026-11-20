import type { PlayerRole } from './players';

export type ActionCount = {
  key: string;
  label: string;
  count: number;
};

export type ActionStats = {
  points: ActionCount[];
  faults: ActionCount[];
  neutral: ActionCount[];
};

export type AceZone = {
  zone: number;
  count: number;
};

export type AttackZone = {
  playerPosition: number | null;
  from: number | null;
  to: number | null;
  result: 'attack_pt' | 'attack_no_pt' | 'attack_fault';
  count: number;
};

export type ScopeStats = {
  actions: ActionStats;
  acesByZone: AceZone[];
  attacks: AttackZone[];
};

export type TimelineEntry = {
  myScore: number;
  oppScore: number;
  playerId: number | null;
  action: string;
  occurredAt: string;
};

// Temps mort : repère placé après timeline[afterPoint - 1] (0 = avant le premier point).
export type SetTimeout = {
  team: 'mine' | 'opp';
  afterPoint: number;
  myScore: number;
  oppScore: number;
  occurredAt: string;
};

export type SetAnalysis = {
  setNumber: number;
  myScore: number;
  oppScore: number;
  wonBy: 'mine' | 'opp' | null;
  stats: ScopeStats;
  timeline: TimelineEntry[];
  timeouts?: SetTimeout[]; // optionnel : absent sur un backend antérieur aux temps morts
  // Score avant le 1er point : 0-0, ou négatif si malus (ex. -2/0). Absent sur un backend antérieur.
  startScore?: { myScore: number; oppScore: number };
};

export type PlayerSetStats = {
  setNumber: number;
  poste: PlayerRole | null; // poste tenu pendant ce set (null si non renseigné)
  stats: ScopeStats;
};

export type PlayerAnalysis = {
  playerId: number;
  jersey: number;
  name: string;
  matchStats: ScopeStats;
  setStats: PlayerSetStats[];
};

export type LiveMatchAnalysis = {
  matchId: string;
  globalStats: ScopeStats;
  sets: SetAnalysis[];
  players: PlayerAnalysis[];
};