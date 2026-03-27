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
  turnsLeft?: number;
  expiresAt?: number;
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
  startedAt?: number;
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
  rematchVotes: string[];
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

export interface DamagePopup {
  id: string;
  value: number;
  isCrit: boolean;
  x: number;
  y: number;
  isHeal?: boolean;
  side: 'left' | 'right';
}


export interface PerkInfo {
  id: PerkId;
  name: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  passives: string[];
}

export const PERK_INFO: Record<PerkId, PerkInfo> = {
  sniper: {
    id: 'sniper',
    name: 'Мэргэн Буудагч',
    title: 'Нэг Буудалт — Нэг Амь',
    description: 'Хэцүү & домогт үгс дээр өндөр хохиролтой. Хялбар үгс бага хохиролтой.',
    icon: '🎯',
    color: '#8b9467',
    passives: [
      'Хэцүү/Домогт: ×2.2 крит цохилт',
      'Хялбар: ×0.7 хохирол',
      '480 HP'
    ],
  },
  demo: {
    id: 'demo',
    name: 'Дэлбэлэгч',
    title: 'Тэсрэлт ба Довтолгооны Мэргэжилтэн',
    description: 'Домогт үгс хор тарина. Хэцүү үгс +30% нэмэлт хохиролтой.',
    icon: '💣',
    color: '#e67e22',
    passives: [
      'Домогт үгс: хор тарина',
      'Хэцүү үгс: +30% нэмэлт хохирол',
      '440 HP'
    ],
  },
  heavy: {
    id: 'heavy',
    name: 'Хамгаалагч',
    title: 'Бүхнийг Хамгаалагч',
    description: 'Хамгийн өндөр HP. Эхний цохилтыг хуяг хамгаална. Дунд үгс ×1.2 хохиролтой.',
    icon: '🛡️',
    color: '#3d85c8',
    passives: [
      '580 HP',
      'Эхний цохилт хуяг тусгаарлагдана',
      'Дунд үгс: ×1.2 хохирол',
    ],
  },
  medic: {
    id: 'medic',
    name: 'Эмч',
    title: 'Хэнийг ч Орхихгүй Эмч',
    description: 'Бүх үгс бичихэд +6 HP эдгэрнэ. Хэцүү үгс +22 HP. Үхлийн цохилтоос 1× амьд үлдэнэ.',
    icon: '🩺',
    color: '#e74c3c',
    passives: [
      'Бүх үгс: +6 HP',
      'Хэцүү үгс: +22 HP',
      'Үхлийн цохилтоос 1× амьд үлдэнэ'
    ],
  },
  scout: {
    id: 'scout',
    name: 'Мэдээллэгч',
    title: 'Хурдан, Ширүүн Урьдчилан Харагч',
    description: 'Хялбар үгс ×1.6 крит хохиролтой. Үг бүрт моментум стак нэмэгдэнэ (+8% стак бүрт, макс 8). Хялбар үгс 2× хурдан стак нэмнэ.',
    icon: '🔪',
    color: '#27ae60',
    passives: [
      'Хялбар үгс: ×1.6 крит хохирол',
      'Үг бүрт: +1 моментум (хялбар = +2, макс 8)',
      'Моментум стак бүрт +8% хохирол',
    ],
  },
  commander: {
    id: 'commander',
    name: 'Коммандер',
    title: 'Стратегич Удирдагч',
    description: '3 үг бүрт бүх хохирол +8% нэмэгдэнэ (макс ×1.8). Дунд үгс ×1.4 хохиролтой.',
    icon: '🎖️',
    color: '#c0392b',
    passives: [
      '3 үг бүрт: +8% хохирол (макс ×1.8)',
      'Дунд үгс: ×1.4 хохирол',
      '500 HP',
    ],
  },
};

export const DIFF_COLORS: Record<Difficulty, string> = {
  easy: '#6ab06a',
  medium: '#c9a227',
  hard: '#e88a30',
  legendary: '#cc3300',
};

export const DIFF_LABELS: Record<Difficulty, string> = {
  easy: 'Хялбар',
  medium: 'Дунд',
  hard: 'Хэцүү',
  legendary: 'Домогт',
};

export const EFFECT_LABELS: Record<EffectType, string> = {
  poison: '☠️ Хор',
  freeze: '❄️ Хөлдсөн',
  shield: '🛡️ Хамгаалалт',
  enrage: '🔥 Уур',
};

export const STATUS_LABELS: Record<GameStatus, { label: string; color: string }> = {
  waiting:    { label: 'Өрсөлдөгч хүлээж байна', color: '#c9a227' },
  perk_select:{ label: 'Анги сонгож байна',       color: '#9b59b6' },
  countdown:  { label: 'Эхэлж байна...',           color: '#e67e22' },
  active:     { label: 'Тулаанд',                  color: '#c0392b' },
  finished:   { label: 'Дууссан',                  color: '#5a4a38' },
};

