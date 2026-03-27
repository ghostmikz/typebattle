import { Difficulty, Word } from './types';
import { v4 as uuidv4 } from 'uuid';

const DAMAGE: Record<Difficulty, number> = {
  easy: 4,
  medium: 9,
  hard: 18,
  legendary: 32,
};

const wordLists: Record<Difficulty, string[]> = {
  easy: [
    // American slang, food, sports, cities
    'hot', 'dog', 'flag', 'free', 'bold', 'gun', 'fast', 'dunk', 'base', 'kick',
    'slam', 'dime', 'hoop', 'cash', 'coin', 'star', 'road', 'west', 'turf', 'crew',
    'grub', 'flex', 'grit', 'boss', 'rush', 'hype', 'deal', 'goal', 'rank', 'zone',
    'fire', 'chill', 'drop', 'ride', 'deck', 'play', 'game', 'push', 'beat', 'rock',
    'war', 'ace', 'map', 'ops', 'run', 'hit', 'aim', 'cut', 'win', 'top',
    'tank', 'loot', 'buff', 'nuke', 'hunt', 'trap', 'blow', 'camp', 'move', 'raid',
    'frag', 'mark', 'lock', 'safe', 'grip', 'jump', 'turn', 'draw', 'call', 'pull',
  ],
  medium: [
    // American cities, sports terms, culture
    'dallas', 'denver', 'bronx', 'brooklyn', 'harlem', 'boston', 'chicago', 'houston',
    'playoffs', 'halftime', 'endzone', 'pitcher', 'striker', 'forward', 'defense',
    'hotdog', 'yankees', 'cowboy', 'patriot', 'broncos', 'rockets', 'lakers', 'celtics',
    'freedom', 'justice', 'liberty', 'hustle', 'grinder', 'baller', 'shooter', 'blocker',
    'workout', 'protein', 'burrito', 'popcorn', 'sneaker', 'jersey', 'timeout', 'buzzer',
    'captain', 'soldier', 'veteran', 'mission', 'courage', 'loyalty', 'respect', 'honor',
    'phoenix', 'atlanta', 'seattle', 'orlando', 'detroit', 'memphis', 'nashville', 'austin',
    'rebound', 'dribble', 'penalty', 'contest', 'bracket', 'lateral', 'shotgun', 'grenade',
    'support', 'assault', 'flanker', 'tactics', 'stealth', 'ambush', 'combat', 'bunker',
    'warrior', 'fighter', 'striker', 'recruit', 'command', 'platoon', 'airbase', 'sniper',
    'trigger', 'helmet', 'kevlar', 'barrage', 'flanked', 'chokepoint', 'respond', 'signal',
  ],
  hard: [
    // Longer American words, military, sports
    'washington', 'manhattan', 'hollywood', 'sacrifice', 'linebacker', 'touchdown',
    'quarterback', 'championship', 'patriotism', 'discipline', 'perseverance', 'resilience',
    'commander', 'battalion', 'operation', 'formation', 'ammunition', 'strategic',
    'devastating', 'unstoppable', 'competitive', 'basketball', 'skateboard', 'bodyguard',
    'entrepreneur', 'independent', 'superpower', 'constitution', 'declaration', 'revolution',
    'philadelphia', 'minneapolis', 'sacramento', 'jacksonville', 'louisville', 'pittsburgh',
    'ammunition', 'fortification', 'intelligence', 'deployment', 'surveillance', 'infiltrate',
    'bombardment', 'reinforcement', 'coordination', 'elimination', 'suppression', 'detonator',
    'frontlines', 'extraction', 'sabotage', 'defensive', 'offensive', 'commander',
    'battlefield', 'adrenaline', 'combatant', 'maneuvers', 'logistics', 'classified',
  ],
  legendary: [
    // Famous American phrases and long words
    'independence', 'determination', 'undefeatable', 'unprecedented', 'revolutionary',
    'unconditional', 'extraordinary', 'indestructible', 'championship', 'accountability',
    'responsibilities', 'magnificently', 'accomplishment', 'overpowering', 'overwhelming',
    'righteousness', 'breakthrough', 'reinforcements', 'counterattack', 'fortification',
    'uncompromising', 'counteroffensive', 'disorientation', 'insubordination', 'telecommunications',
    'insurmountable', 'invincibility', 'unparalleled', 'characteristically', 'incomprehensible',
    'transcontinental', 'ultracompetitive', 'reconnaissance', 'unquestionable', 'supersoldier',
    'underpressure', 'battlehardened', 'invulnerable', 'overpowering', 'outmaneuvered',
  ],
};

export function generateWord(difficulty: Difficulty): Word {
  const list = wordLists[difficulty];
  const text = list[Math.floor(Math.random() * list.length)];
  return { id: uuidv4(), text, difficulty, baseDamage: DAMAGE[difficulty] };
}

export function generateWordQueue(count: number = 4): Word[] {
  const words: Word[] = [];
  for (let i = 0; i < count; i++) words.push(generateWord(pickDifficulty()));
  return words;
}

function pickDifficulty(): Difficulty {
  const r = Math.random();
  if (r < 0.38) return 'easy';
  if (r < 0.68) return 'medium';
  if (r < 0.90) return 'hard';
  return 'legendary';
}
