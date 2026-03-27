export type Difficulty = 'easy' | 'medium' | 'hard' | 'legendary';
export type PerkId = 'sniper' | 'demo' | 'heavy' | 'medic' | 'scout' | 'commander';
export type EffectType = 'poison' | 'freeze' | 'shield' | 'enrage';
export type GameStatus = 'waiting' | 'perk_select' | 'countdown' | 'active' | 'finished';
export type Screen = 'landing' | 'lobby' | 'room' | 'perk_select' | 'game' | 'post_game' | 'leaderboard' | 'spectate';

export interface Word {
  id: string;
  text: string;
  difficulty: Difficulty;
  baseDamage: number;
}

export interface ActiveEffect {
  type: EffectType;
  turnsLeft?: number; // for multi-turn effects
  expiresAt?: number; // timestamp for timed effects
  value?: number;
}

export interface Player {
  id: string;
  name: string;
  hp: number;
  maxHp: number;
  perkId: PerkId | null;
  words: Word[];
  completedWords: number;
  damageDealt: number;
  effects: ActiveEffect[];
  ready: boolean;
  perkCharges?: number;
  startedAt?: number;        // for WPM calc
}

export interface Room {
  id: string;
  name: string;
  isPrivate: boolean;
  code: string;
  status: GameStatus;
  players: Player[];
  spectatorIds: string[];
  createdAt: number;
  startedAt?: number;
  winsRequired: number;
  hpMultiplier: number;
  roundScores: Record<string, number>;
  currentRound: number;
  rematchVotes: string[];   // playerIds who voted rematch
}

export interface DamageEvent {
  attackerId: string;
  targetId: string;
  damage: number;
  wordText: string;
  difficulty: Difficulty;
  effectTriggered?: EffectType;
  isCrit?: boolean;
  selfHeal?: number;
  blockedByShield?: boolean;
  enrageGain?: number;
}
