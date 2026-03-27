import { PerkId, EffectType } from './types';

export interface PerkDefinition {
  id: PerkId;
  name: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  passives: string[];
  damageMultiplier?: Partial<Record<'easy' | 'medium' | 'hard' | 'legendary', number>>;
  startEffects?: EffectType[];
  startCharges?: number;
}

export const PERKS: Record<PerkId, PerkDefinition> = {
  sniper: {
    id: 'sniper',
    name: 'Снайпер',
    title: 'One Shot, One Kill',
    description: 'Hard & legendary words always crit for ×2.2 damage. Easy words deal less.',
    icon: '🎯',
    color: '#8b9467',
    passives: ['Hard/Legendary: ×2.2 крит', 'Easy words: ×0.7 (нарийн тэнцвэр)', '480 HP'],
    damageMultiplier: { easy: 0.7, hard: 2.2, legendary: 2.2 },
    startCharges: 0,
  },
  demo: {
    id: 'demo',
    name: 'Демо',
    title: 'Boom. Done.',
    description: 'Legendary words poison the enemy. Hard words deal splash (+30% bonus damage).',
    icon: '💣',
    color: '#e67e22',
    passives: ['Legendary үгс: Хор тарина', 'Hard үгс: +30% нэмэлт хохирол', '440 HP'],
    damageMultiplier: { hard: 1.3 },
    startCharges: 0,
  },
  heavy: {
    id: 'heavy',
    name: 'Хэви',
    title: 'Built Different',
    description: 'Highest HP in the game. Starts with armor absorbing the first hit. Medium words deal bonus damage.',
    icon: '🛡️',
    color: '#3d85c8',
    passives: ['Тоглоомын хамгийн өндөр HP (580)', 'Эхний цохилтыг тусгаарлах хуяг', 'Medium үгс: ×1.2 хохирол'],
    damageMultiplier: { medium: 1.2 },
    startEffects: ['shield'],
    startCharges: 0,
  },
  medic: {
    id: 'medic',
    name: 'Медик',
    title: 'Leave No One Behind',
    description: 'Every word typed heals 6 HP. Hard words heal 22 HP. Can survive one fatal blow.',
    icon: '🩺',
    color: '#e74c3c',
    passives: ['Бүх үгс: +6 HP эдгэрэлт', 'Hard үгс: +22 HP эдгэрэлт', 'Үхлийн цохилтоос 1× амьд үлдэнэ'],
    startCharges: 1,
  },
  scout: {
    id: 'scout',
    name: 'Скаут',
    title: 'Fast and Furious',
    description: 'Easy words deal 1.6× damage and always crit. Every word builds momentum (+8% per stack, max 8). Easy words build 2× faster.',
    icon: '🔪',
    color: '#27ae60',
    passives: ['Easy үгс: ×1.6 крит хохирол', 'Үг бүрт: +1 моментум (easy = +2, макс 8)', 'Моментум стак бүрт +8% хохирол'],
    damageMultiplier: { easy: 1.6 },
    startCharges: 0,
  },
  commander: {
    id: 'commander',
    name: 'Командир',
    title: 'Stars & Stripes',
    description: 'All damage increases 8% every 3 words typed (stacks up to ×1.8). Medium words deal bonus damage.',
    icon: '🎖️',
    color: '#c0392b',
    passives: ['3 үг бүрт: +8% хохирол (макс ×1.8)', 'Medium үгс: ×1.4 хохирол', '500 HP'],
    damageMultiplier: { medium: 1.4 },
    startCharges: 0,
  },
};
