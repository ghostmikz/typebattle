import { useEffect } from 'react';
import { socket } from '../socket';
import { useGameStore } from '../store/gameStore';
import { Room, DamageEvent } from '../types';
import { DIFF_COLORS } from '../types';

export function useSocketEvents() {
  const store = useGameStore();

  useEffect(() => {
    // Sync socket.id → store so player comparisons work
    if (socket.id) store.setPlayerId(socket.id);
    socket.on('connect', () => store.setPlayerId(socket.id!));

    socket.emit('set_name', store.playerName || `Warrior`);

    socket.on('name_set', (name: string) => {
      store.setPlayerName(name);
    });

    socket.on('rooms_update', (rooms: Room[]) => {
      store.setRooms(rooms);
    });

    socket.on('room_joined', (room: Room) => {
      store.setCurrentRoom(room);
      if (room.status === 'waiting') store.setScreen('room');
      else if (room.status === 'perk_select') store.setScreen('perk_select');
    });

    socket.on('spectate_joined', (room: Room) => {
      store.setCurrentRoom(room);
      store.setScreen('spectate');
    });

    socket.on('room_updated', (room: Room) => {
      store.setCurrentRoom(room);
      const currentScreen = useGameStore.getState().screen;
      if (room.status === 'perk_select' && currentScreen === 'room') {
        store.setScreen('perk_select');
      }
    });

    socket.on('countdown_start', (n: number) => {
      store.setCountdown(n);
    });

    socket.on('countdown_tick', (n: number) => {
      store.setCountdown(n);
    });

    socket.on('game_started', (room: Room) => {
      store.setCurrentRoom(room);
      store.setCountdown(0);
      store.setScreen('game');
      store.addCombatLog('🦅 Дайн эхэллээ!', '#c9a227');
    });

    socket.on('damage_event', (event: DamageEvent) => {
      const myId = useGameStore.getState().playerId;
      const isAttacker = event.attackerId === myId;
      const isDefender = event.targetId === myId;

      if (event.damage > 0) {
        const side = isAttacker ? 'right' : 'left';
        store.addDamagePopup({
          value: event.damage,
          isCrit: event.isCrit ?? false,
          x: 50 + (Math.random() * 30 - 15),
          y: 50 + (Math.random() * 20 - 10),
          side,
        });

        if (isDefender) {
          store.setShakeSide('left');
        }
      }

      if (event.selfHeal && isAttacker) {
        store.addDamagePopup({
          value: event.selfHeal,
          isCrit: false,
          x: 50,
          y: 40,
          side: 'left',
          isHeal: true,
        });
      }

      // Combat log entry
      const room = useGameStore.getState().currentRoom;
      if (room) {
        const attacker = room.players.find(p => p.id === event.attackerId);
        const target = room.players.find(p => p.id === event.targetId);
        const attackerName = attacker?.name ?? 'Unknown';
        const targetName = target?.name ?? 'Unknown';
        const diffColor = DIFF_COLORS[event.difficulty];

        let logText = `${attackerName} → "${event.wordText}" — ${event.damage} хохирол`;
        if (event.isCrit) logText += ' 💥 КРИТ!';
        if (event.effectTriggered === 'poison') logText += ' ☠️ ХОР!';
        store.addCombatLog(logText, diffColor);
      }
    });

    socket.on('frozen_block', () => {
      store.setFrozen(true);
      store.addCombatLog('❄️ Чи хөлдсөн байна!', '#3498db');
    });

    socket.on('match_over', (data: { winnerId: string; loserId: string; roundScores: Record<string,number>; winsRequired: number; room: Room | null; wpm?: Record<string,number> }) => {
      store.setMatchResult({ winnerId: data.winnerId, loserId: data.loserId, room: data.room, wpm: data.wpm });
      store.setScreen('post_game');
    });

    socket.on('round_over', (data: { winnerId: string; loserId: string; roundScores: Record<string,number>; winsRequired: number; nextRound: number; room: Room | null }) => {
      if (data.room) store.setCurrentRoom(data.room);
      store.setScreen('perk_select');
    });

    socket.on('rematch_start', (room: Room) => {
      store.setCurrentRoom(room);
      store.setRematchVoted(false);
      store.setScreen('perk_select');
    });

    socket.on('rematch_voted', (data: { playerId: string; room: Room }) => {
      store.setCurrentRoom(data.room);
    });

    socket.on('error', (msg: string) => {
      store.setErrorMsg(msg);
    });

    return () => {
      socket.off('name_set');
      socket.off('rooms_update');
      socket.off('room_joined');
      socket.off('spectate_joined');
      socket.off('room_updated');
      socket.off('countdown_start');
      socket.off('countdown_tick');
      socket.off('game_started');
      socket.off('damage_event');
      socket.off('frozen_block');
      socket.off('match_over');
      socket.off('round_over');
      socket.off('rematch_start');
      socket.off('rematch_voted');;
      socket.off('error');
      socket.off('connect');
    };
  }, []);
}
