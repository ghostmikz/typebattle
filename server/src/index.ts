import express from 'express';
import { createServer } from 'http';
import { Server, Socket } from 'socket.io';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import os from 'os';
import { PerkId } from './types';
import {
  createRoom, joinRoom, spectateRoom, leaveSpectate,
  selectPerk, setPlayerReady, startGame, getRoom, updateRoom,
  endGame, deleteRoom, getAllRooms, findPlayerRoom, voteRematch,
} from './roomManager';
import { calculateDamage, applyDamage, tickPoison, isFrozen } from './gameLogic';

const app = express();
app.use(cors());
app.use(express.json());

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
});

const playerNames = new Map<string, string>();
const poisonIntervals = new Map<string, NodeJS.Timeout>();

function broadcastRooms() { io.emit('rooms_update', getAllRooms()); }
function broadcastRoom(roomId: string) {
  const room = getRoom(roomId);
  if (room) io.to(roomId).emit('room_updated', room);
}

function stopPoisonTick(roomId: string) {
  const t = poisonIntervals.get(roomId);
  if (t) { clearInterval(t); poisonIntervals.delete(roomId); }
}

function startPoisonTick(roomId: string) {
  const interval = setInterval(() => {
    const room = getRoom(roomId);
    if (!room || room.status !== 'active') { clearInterval(interval); return; }
    let changed = false;
    room.players = room.players.map(p => {
      const before = p.hp;
      const after = tickPoison(p);
      if (after.hp !== before) changed = true;
      return after;
    });
    if (changed) {
      updateRoom(room);
      io.to(roomId).emit('room_updated', room);
      const dead = room.players.find(p => p.hp <= 0);
      if (dead) {
        const alive = room.players.find(p => p.id !== dead.id);
        if (alive) handleRoundOver(roomId, alive.id, dead.id);
      }
    }
  }, 2000);
  poisonIntervals.set(roomId, interval);
}

function startCountdown(roomId: string) {
  io.to(roomId).emit('countdown_start', 3);
  let count = 3;
  const t = setInterval(() => {
    count--;
    if (count > 0) {
      io.to(roomId).emit('countdown_tick', count);
    } else {
      clearInterval(t);
      const started = startGame(roomId);
      if (started) {
        // Record start time for WPM
        started.players.forEach(p => { p.startedAt = Date.now(); });
        updateRoom(started);
        io.to(roomId).emit('game_started', started);
        startPoisonTick(roomId);
      }
    }
  }, 1000);
}

function handlePlayerLeave(playerId: string, socket: any) {
  const room = findPlayerRoom(playerId);
  if (!room) return;
  if (room.status === 'active') {
    const other = room.players.find(p => p.id !== playerId);
    if (other) handleRoundOver(room.id, other.id, playerId);
  } else {
    socket.leave(room.id);
    leaveSpectate(room.id, playerId);
    broadcastRoom(room.id);
    if (room.players.filter(p => p.id !== playerId).length === 0 &&
        (room.status === 'waiting' || room.status === 'finished')) {
      deleteRoom(room.id);
    }
    broadcastRooms();
  }
}

function calcWPM(player: { completedWords: number; startedAt?: number }): number {
  if (!player.startedAt) return 0;
  const mins = (Date.now() - player.startedAt) / 60000;
  return mins > 0 ? Math.round(player.completedWords / mins) : 0;
}

function handleRoundOver(roomId: string, winnerId: string, loserId: string) {
  stopPoisonTick(roomId);
  const room = getRoom(roomId);
  if (!room) return;

  room.roundScores[winnerId] = (room.roundScores[winnerId] ?? 0) + 1;
  const winnerScore = room.roundScores[winnerId];

  const winner = room.players.find(p => p.id === winnerId);
  const loser  = room.players.find(p => p.id === loserId);
  const wpm = {
    [winnerId]: calcWPM(winner ?? { completedWords: 0 }),
    [loserId]:  calcWPM(loser  ?? { completedWords: 0 }),
  };

  if (winnerScore >= room.winsRequired) {
    endGame(roomId, winnerId, loserId);
    io.to(roomId).emit('match_over', {
      winnerId, loserId, roundScores: room.roundScores,
      winsRequired: room.winsRequired, room, wpm,
    });
    broadcastRooms();
  } else {
    room.currentRound += 1;
    room.status = 'perk_select';
    room.players.forEach(p => {
      p.hp = p.maxHp; p.words = []; p.completedWords = 0;
      p.damageDealt = 0; p.effects = []; p.ready = false;
      if (p.perkId === 'heavy') p.effects = [{ type: 'shield' }];
      if (p.perkId === 'medic')   p.perkCharges = 1;
    });
    updateRoom(room);
    io.to(roomId).emit('round_over', {
      winnerId, loserId, roundScores: room.roundScores,
      winsRequired: room.winsRequired, nextRound: room.currentRound, room, wpm,
    });
    broadcastRooms();
  }
}


io.on('connection', (socket: Socket) => {
  console.log(`[+] ${socket.id}`);

  // ── SETUP ──
  socket.on('set_name', (name: string) => {
    const clean = name.trim().slice(0, 20) || `ЦЭРЭГ_${socket.id.slice(0, 4)}`;
    playerNames.set(socket.id, clean);
    socket.emit('name_set', clean);
  });

  socket.on('get_rooms', () => { socket.emit('rooms_update', getAllRooms()); });

  // ── ROOM MANAGEMENT ──
  socket.on('create_room', ({ roomName, isPrivate, winsRequired, hpMultiplier }: { roomName: string; isPrivate: boolean; winsRequired?: number; hpMultiplier?: number }) => {
    const name = playerNames.get(socket.id) ?? `ЦЭРЭГ_${socket.id.slice(0, 4)}`;
    const room = createRoom(socket.id, name, roomName || `${name}-ИЙН ТУЛААН`, isPrivate ?? false, winsRequired ?? 1, hpMultiplier ?? 1);
    socket.join(room.id);
    socket.emit('room_joined', room);
    broadcastRooms();
  });

  socket.on('join_room', (roomId: string) => {
    const name = playerNames.get(socket.id) ?? `ЦЭРЭГ_${socket.id.slice(0, 4)}`;
    const room = joinRoom(roomId, socket.id, name);
    if (!room) { socket.emit('error', 'Өрөө дүүрэн эсвэл боломжгүй.'); return; }
    socket.join(room.id);
    socket.emit('room_joined', room);
    broadcastRoom(room.id);
    broadcastRooms();
  });

  socket.on('spectate_room', (roomId: string) => {
    const room = spectateRoom(roomId, socket.id);
    if (!room) { socket.emit('error', 'Өрөө олдсонгүй.'); return; }
    socket.join(roomId);
    socket.emit('spectate_joined', room);
    broadcastRoom(roomId);
  });

  socket.on('leave_room', () => { handlePlayerLeave(socket.id, socket); });

  // ── PERK SELECT ──
  socket.on('select_perk', (perkId: PerkId) => {
    const room = findPlayerRoom(socket.id);
    if (!room) return;
    selectPerk(room.id, socket.id, perkId);
    broadcastRoom(room.id);
  });

  socket.on('player_ready', () => {
    const room = findPlayerRoom(socket.id);
    if (!room) return;
    const updated = setPlayerReady(room.id, socket.id);
    if (!updated) return;
    broadcastRoom(room.id);
    if (updated.status === 'countdown') startCountdown(room.id);
  });

  // ── GAME ──
  socket.on('word_completed', (wordId: string) => {
    const room = findPlayerRoom(socket.id);
    if (!room || room.status !== 'active') return;

    const attacker = room.players.find(p => p.id === socket.id);
    const defender = room.players.find(p => p.id !== socket.id);
    if (!attacker || !defender) return;

    if (isFrozen(attacker)) { socket.emit('frozen_block'); return; }

    const wordIdx = attacker.words.findIndex(w => w.id === wordId);
    if (wordIdx === -1) return;
    const word = attacker.words[wordIdx];

    if (wordIdx !== 0) {
      attacker.words = [attacker.words[wordIdx], ...attacker.words.filter((_, i) => i !== wordIdx)];
    }

    const result = calculateDamage(word, attacker, defender);
    const { attackerAfter, defenderAfter } = applyDamage(attacker, defender, result);

    room.players = room.players.map(p =>
      p.id === socket.id ? attackerAfter : p.id === defender.id ? defenderAfter : p
    );
    updateRoom(room);

    const dmgEvent = {
      attackerId: socket.id,
      targetId: defender.id,
      damage: result.damage,
      wordText: word.text,
      difficulty: word.difficulty,
      effectTriggered: result.effectTriggered,
      isCrit: result.isCrit,
      selfHeal: result.selfHeal,
      blockedByShield: result.blockedByShield,
      enrageGain: result.enrageGain,
    };
    io.to(room.id).emit('damage_event', dmgEvent);
    io.to(room.id).emit('room_updated', room);

    if (defenderAfter.hp <= 0) handleRoundOver(room.id, socket.id, defender.id);
  });

  // ── SURRENDER ──
  socket.on('surrender', () => {
    const room = findPlayerRoom(socket.id);
    if (!room || room.status !== 'active') return;
    const opponent = room.players.find(p => p.id !== socket.id);
    if (opponent) handleRoundOver(room.id, opponent.id, socket.id);
  });

  // ── REMATCH ──
  socket.on('vote_rematch', () => {
    const room = findPlayerRoom(socket.id);
    if (!room) return;
    const result = voteRematch(room.id, socket.id);
    if (!result) return;
    if (result.ready) {
      io.to(room.id).emit('rematch_start', result.room);
      broadcastRooms();
    } else {
      io.to(room.id).emit('rematch_voted', { playerId: socket.id, room: result.room });
    }
  });

  // ── DISCONNECT ──
  socket.on('disconnect', () => {
    console.log(`[-] ${socket.id}`);
    playerNames.delete(socket.id);
    handlePlayerLeave(socket.id, socket);
  });

});

app.get('/health', (_, res) => res.json({ ok: true, rooms: getAllRooms().length }));

const PORT = Number(process.env.PORT) || 3001;

function getLanIp(): string {
  for (const ifaces of Object.values(os.networkInterfaces())) {
    for (const iface of ifaces ?? []) {
      if (iface.family === 'IPv4' && !iface.internal) return iface.address;
    }
  }
  return 'localhost';
}

httpServer.listen(PORT, '0.0.0.0', () => {
  const lan = getLanIp();
  console.log(`\n⚔  TypeBattle Server running`);
  console.log(`   Local  → http://localhost:${PORT}`);
  console.log(`   LAN    → http://${lan}:${PORT}`);
  console.log(`\n   Share http://${lan}:5173 with players on your network\n`);
});
