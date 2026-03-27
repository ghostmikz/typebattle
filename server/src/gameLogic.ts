import { Player, Word, EffectType } from './types';
import { PERKS } from './perks';
import { generateWord } from './words';

// Base HP at 1× multiplier. Actual HP = base × room.hpMultiplier (applied in selectPerk).
const MAX_PLAYER_HP: Record<string, number> = {
  scout:     140,
  demo:      150,
  sniper:    160,
  commander: 165,
  medic:     170,
  heavy:     195,
};

export function getMaxHp(perkId: string): number {
  return MAX_PLAYER_HP[perkId] ?? 480;
}

export interface DamageResult {
  damage: number;
  effectTriggered?: EffectType;
  isCrit?: boolean;
  selfHeal?: number;
  blockedByShield?: boolean;
  enrageGain?: number; // momentum stacks gained this word (scout)
}

export function calculateDamage(
  word: Word,
  attacker: Player,
  defender: Player
): DamageResult {
  const perk = attacker.perkId ? PERKS[attacker.perkId] : null;

  let damage = word.baseDamage;
  let isCrit = false;
  let effectTriggered: EffectType | undefined;
  let selfHeal: number | undefined;
  let enrageGain: number | undefined;
  // Base perk multipliers
  if (perk?.damageMultiplier) {
    const mult = perk.damageMultiplier[word.difficulty];
    if (mult) damage = Math.round(damage * mult);
  }

  // ─── CLASS ABILITIES ───
  const isHardOrLeg = word.difficulty === 'hard' || word.difficulty === 'legendary';
  if (attacker.perkId === 'sniper') {
    if (isHardOrLeg) isCrit = true;
  }

  if (attacker.perkId === 'demo') {
    if (word.difficulty === 'legendary') { effectTriggered = 'poison'; isCrit = true; }
    if (word.difficulty === 'hard') isCrit = true;
  }

  if (attacker.perkId === 'scout') {
    // Apply existing momentum stacks (+8% each, max 8)
    const momentum = attacker.effects.find(e => e.type === 'enrage');
    if (momentum?.value) damage = Math.round(damage * (1 + momentum.value * 0.08));
    // Easy words always crit; every word earns momentum (easy = 2 stacks)
    if (word.difficulty === 'easy') { isCrit = true; enrageGain = 2; }
    else enrageGain = 1;
  }

  if (attacker.perkId === 'commander') {
    // +8% per stack, max 10 stacks = ×1.8 max
    const enrage = attacker.effects.find(e => e.type === 'enrage');
    if (enrage?.value) damage = Math.round(damage * (1 + enrage.value * 0.08));
  }

  if (attacker.perkId === 'medic') {
    selfHeal = (isHardOrLeg) ? 22 : 6;
  }

  const blockedByShield = defender.effects.some(e => e.type === 'shield');
  if (blockedByShield) damage = 0;

  return { damage, effectTriggered, isCrit, selfHeal, blockedByShield, enrageGain };
}

export function applyDamage(
  attacker: Player,
  defender: Player,
  result: DamageResult
): { attackerAfter: Player; defenderAfter: Player } {
  let { damage, effectTriggered, selfHeal } = result;

  let atk: Player = { ...attacker, effects: [...attacker.effects] };
  let def: Player = { ...defender, effects: [...defender.effects] };

  // Remove shield (it was already checked in calculateDamage — always consume it on hit)
  if (result.blockedByShield) {
    def.effects = def.effects.filter(e => e.type !== 'shield');
    damage = 0;
  }

  // Apply base damage
  def.hp = Math.max(0, def.hp - damage);


  // Medic divine protection
  if (def.hp === 0 && def.perkId === 'medic' && (def.perkCharges ?? 0) > 0) {
    def.hp = 1;
    def.perkCharges = 0;
  }

  // Status effects
  if (effectTriggered === 'poison' && !def.effects.find(e => e.type === 'poison')) {
    def.effects = [...def.effects, { type: 'poison', expiresAt: Date.now() + 10000, value: 6 }];
  }

  // Self-heal
  if (selfHeal) atk.hp = Math.min(atk.maxHp, atk.hp + selfHeal);

  // Scout momentum: builds stacks every word (easy = +2, others = +1, max 8)
  if (atk.perkId === 'scout' && (result.enrageGain ?? 0) > 0) {
    const gain = result.enrageGain!;
    const existing = atk.effects.find(e => e.type === 'enrage');
    if (existing) existing.value = Math.min((existing.value ?? 0) + gain, 8);
    else atk.effects = [...atk.effects, { type: 'enrage', value: gain }];
  }

  // Commander enrage stacks: +1 every 3 words (max 10), fires after words 3, 6, 9...
  if (atk.perkId === 'commander' && ((atk.completedWords + 1) % 3 === 0)) {
    const existing = atk.effects.find(e => e.type === 'enrage');
    if (existing) existing.value = Math.min((existing.value ?? 0) + 1, 10);
    else atk.effects = [...atk.effects, { type: 'enrage', value: 1 }];
  }

  atk.completedWords += 1;
  atk.damageDealt += damage;
  atk.words = [...atk.words.slice(1), generateWord(randomDiff())];

  return { attackerAfter: atk, defenderAfter: def };
}

export function tickPoison(player: Player): Player {
  const now = Date.now();
  let hp = player.hp;
  const effects = player.effects
    .map(e => {
      if (e.type === 'poison' && e.expiresAt && now < e.expiresAt) {
        hp = Math.max(0, hp - (e.value ?? 6));
        return e;
      }
      return e;
    })
    .filter(e => !e.expiresAt || now < e.expiresAt);
  return { ...player, hp, effects };
}

export function isFrozen(player: Player): boolean {
  return player.effects.some(e => e.type === 'freeze' && e.expiresAt && Date.now() < e.expiresAt);
}

function randomDiff(): 'easy' | 'medium' | 'hard' | 'legendary' {
  const r = Math.random();
  if (r < 0.38) return 'easy';
  if (r < 0.68) return 'medium';
  if (r < 0.90) return 'hard';
  return 'legendary';
}
