import { v4 as uuidv4 } from 'uuid';
import { Room, Player, PerkId } from './types';
import { PERKS } from './perks';
import { generateWordQueue } from './words';
import { getMaxHp } from './gameLogic';

const rooms = new Map<string, Room>();

function makeCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

function makePlayer(id: string, name: string): Player {
  return {
    id, name,
    hp: 100, maxHp: 100,
    perkId: null,
    words: [],
    completedWords: 0,
    damageDealt: 0,
    effects: [],
    ready: false,
    startedAt: undefined,
  };
}

export function createRoom(
  creatorId: string,
  creatorName: string,
  roomName: string,
  isPrivate: boolean,
  winsRequired: number = 1,
  hpMultiplier: number = 1,
): Room {
  const room: Room = {
    id: uuidv4(),
    name: roomName,
    isPrivate,
    code: makeCode(),
    status: 'waiting',
    players: [makePlayer(creatorId, creatorName)],
    spectatorIds: [],
    createdAt: Date.now(),
    winsRequired,
    hpMultiplier: Math.max(0.5, Math.min(5, hpMultiplier)),
    roundScores: {},
    currentRound: 1,
    rematchVotes: [],
  };
  rooms.set(room.id, room);
  return room;
}

export function joinRoom(roomId: string, playerId: string, playerName: string): Room | null {
  const room = rooms.get(roomId);
  if (!room) return null;
  if (room.players.length >= 2) return null;
  if (room.status !== 'waiting') return null;

  room.players.push(makePlayer(playerId, playerName));
  if (room.players.length === 2) room.status = 'perk_select';
  rooms.set(roomId, room);
  return room;
}

export function spectateRoom(roomId: string, spectatorId: string): Room | null {
  const room = rooms.get(roomId);
  if (!room) return null;
  if (!room.spectatorIds.includes(spectatorId)) {
    room.spectatorIds.push(spectatorId);
    rooms.set(roomId, room);
  }
  return room;
}

export function leaveSpectate(roomId: string, spectatorId: string): void {
  const room = rooms.get(roomId);
  if (!room) return;
  room.spectatorIds = room.spectatorIds.filter(id => id !== spectatorId);
  rooms.set(roomId, room);
}

export function selectPerk(roomId: string, playerId: string, perkId: PerkId): Room | null {
  const room = rooms.get(roomId);
  if (!room) return null;
  const player = room.players.find(p => p.id === playerId);
  if (!player) return null;

  const perk = PERKS[perkId];
  player.perkId = perkId;
  player.maxHp = Math.round(getMaxHp(perkId) * (room.hpMultiplier ?? 1));
  player.hp = player.maxHp;

  if (perk.startEffects) {
    player.effects = perk.startEffects.map(type => ({ type }));
  }
  if (perk.startCharges !== undefined) {
    player.perkCharges = perk.startCharges;
  }

  rooms.set(roomId, room);
  return room;
}

export function setPlayerReady(roomId: string, playerId: string): Room | null {
  const room = rooms.get(roomId);
  if (!room) return null;
  const player = room.players.find(p => p.id === playerId);
  if (!player) return null;
  player.ready = true;

  if (room.players.every(p => p.ready) && room.players.length === 2 && room.status === 'perk_select') {
    room.status = 'countdown';
    room.players.forEach(p => { p.words = generateWordQueue(5); });
  }

  rooms.set(roomId, room);
  return room;
}

export function startGame(roomId: string): Room | null {
  const room = rooms.get(roomId);
  if (!room || room.status !== 'countdown') return null;
  room.status = 'active';
  room.startedAt = Date.now();
  room.players.forEach(p => { p.startedAt = Date.now(); });
  rooms.set(roomId, room);
  return room;
}

export function getRoom(roomId: string): Room | undefined {
  return rooms.get(roomId);
}

export function updateRoom(room: Room): void {
  rooms.set(room.id, room);
}

export function endGame(roomId: string, winnerId: string, loserId: string): void {
  const room = rooms.get(roomId);
  if (!room) return;
  room.status = 'finished';
  rooms.set(roomId, room);
}

export function deleteRoom(roomId: string): void {
  rooms.delete(roomId);
}

export function getAllRooms(): Room[] {
  return [...rooms.values()].filter(r => r.status !== 'finished');
}

export function findPlayerRoom(playerId: string): Room | undefined {
  return [...rooms.values()].find(r => r.players.some(p => p.id === playerId));
}

export function voteRematch(roomId: string, playerId: string): { ready: boolean; room: Room } | null {
  const room = rooms.get(roomId);
  if (!room) return null;
  if (!room.rematchVotes.includes(playerId)) {
    room.rematchVotes.push(playerId);
  }
  const ready = room.rematchVotes.length >= 2;
  if (ready) {
    room.status = 'perk_select';
    room.currentRound = 1;
    room.roundScores = {};
    room.rematchVotes = [];
    room.players.forEach(p => {
      // Reset perk-dependent state BEFORE clearing perkId
      if (p.perkId === 'heavy') p.effects = [{ type: 'shield' }]; else p.effects = [];
      if (p.perkId === 'medic') p.perkCharges = 1;
      p.perkId = null;
      p.hp = p.maxHp;
      p.words = [];
      p.completedWords = 0;
      p.damageDealt = 0;
      p.ready = false;
    });
  }
  rooms.set(roomId, room);
  return { ready, room };
}
