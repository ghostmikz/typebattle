import { create } from 'zustand';
import { Room, DamagePopup } from '../types';
import { v4 as uuidv4 } from 'uuid';

type Screen = 'landing' | 'lobby' | 'room' | 'perk_select' | 'game' | 'post_game' | 'leaderboard' | 'spectate';

interface GameStore {
  // Identity
  playerId: string;
  setPlayerId: (id: string) => void;
  playerName: string;
  setPlayerName: (name: string) => void;

  // Navigation
  screen: Screen;
  setScreen: (screen: Screen) => void;

  // Rooms
  rooms: Room[];
  setRooms: (rooms: Room[]) => void;

  // Current room / game
  currentRoom: Room | null;
  setCurrentRoom: (room: Room | null) => void;

  // UI
  damagePopups: DamagePopup[];
  addDamagePopup: (popup: Omit<DamagePopup, 'id'>) => void;
  clearDamagePopup: (id: string) => void;

  // Shake state
  shakeSide: 'left' | 'right' | null;
  setShakeSide: (side: 'left' | 'right' | null) => void;

  // Countdown
  countdown: number;
  setCountdown: (n: number) => void;

  // Results
  matchResult: { winnerId: string; loserId: string; room: Room | null; wpm?: Record<string,number> } | null;
  setMatchResult: (r: GameStore['matchResult']) => void;

  // Rematch votes
  rematchVoted: boolean;
  setRematchVoted: (v: boolean) => void;

  // Error / toast
  errorMsg: string | null;
  setErrorMsg: (msg: string | null) => void;

  // Combat log
  combatLog: { id: string; text: string; color: string; timestamp: number }[];
  addCombatLog: (text: string, color?: string) => void;

  // Freeze notice
  frozen: boolean;
  setFrozen: (v: boolean) => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  playerId: '', // will be set to socket.id on connect
  setPlayerId: (id) => set({ playerId: id }),
  playerName: '',
  setPlayerName: (name) => set({ playerName: name }),

  screen: 'landing',
  setScreen: (screen) => set({ screen }),

  rooms: [],
  setRooms: (rooms) => set({ rooms }),

  currentRoom: null,
  setCurrentRoom: (room) => set({ currentRoom: room }),

  damagePopups: [],
  addDamagePopup: (popup) => {
    const id = uuidv4();
    set(s => ({ damagePopups: [...s.damagePopups, { ...popup, id }] }));
    setTimeout(() => {
      set(s => ({ damagePopups: s.damagePopups.filter(p => p.id !== id) }));
    }, 1500);
  },
  clearDamagePopup: (id) => set(s => ({ damagePopups: s.damagePopups.filter(p => p.id !== id) })),

  shakeSide: null,
  setShakeSide: (side) => {
    set({ shakeSide: side });
    if (side) setTimeout(() => set({ shakeSide: null }), 400);
  },

  countdown: 0,
  setCountdown: (n) => set({ countdown: n }),

  matchResult: null,
  setMatchResult: (r) => set({ matchResult: r }),

  rematchVoted: false,
  setRematchVoted: (v) => set({ rematchVoted: v }),

  errorMsg: null,
  setErrorMsg: (msg) => {
    set({ errorMsg: msg });
    if (msg) setTimeout(() => set({ errorMsg: null }), 4000);
  },

  combatLog: [],
  addCombatLog: (text, color = '#c4a882') => {
    const entry = { id: uuidv4(), text, color, timestamp: Date.now() };
    set(s => ({ combatLog: [entry, ...s.combatLog].slice(0, 30) }));
  },

  frozen: false,
  setFrozen: (v) => {
    set({ frozen: v });
    if (v) setTimeout(() => set({ frozen: false }), 1500);
  },
}));
