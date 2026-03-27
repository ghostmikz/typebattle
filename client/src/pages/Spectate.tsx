import React from 'react';
import { socket } from '../socket';
import { useGameStore } from '../store/gameStore';
import { HPBar } from '../components/HPBar';
import { WordCard } from '../components/WordCard';
import { CombatLog } from '../components/CombatLog';
import { SoldierAvatar, ClassIcon, CLASS_COLORS } from '../components/SoldierAvatar';
import { PERK_INFO, PerkId } from '../types';

export const Spectate: React.FC = () => {
  const room      = useGameStore(s => s.currentRoom);
  const setScreen = useGameStore(s => s.setScreen);
  const setCurrentRoom = useGameStore(s => s.setCurrentRoom);

  const handleLeave = () => {
    socket.emit('leave_room');
    setCurrentRoom(null);
    setScreen('lobby');
  };

  if (!room || room.players.length < 2) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 grid-bg"
      style={{ background: '#0d1208' }}>
      <div className="text-army-400 text-sm">&gt; Ажиглах тулаан байхгүй.</div>
      <button onClick={handleLeave}
        className="text-xs text-army-500 hover:text-gold-pale transition-colors"
        style={{ border: '1px solid #243a14', padding: '6px 16px', borderRadius: '4px' }}>
        [ ЛОББИ РУУ БУЦАХ ]
      </button>
    </div>
  );

  const [p1, p2] = room.players;

  return (
    <div className="min-h-screen flex flex-col grid-bg" style={{ background: '#0d1208' }}>

      {/* Spectator header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-army-700"
        style={{ background: '#111608' }}>
        <div className="flex items-center gap-3">
          <span className="text-xs text-danger-pale animate-pulse">● ШУУД</span>
          <span className="text-xs text-army-400 tracking-wider">АЖИГЛАЖ БАЙНА: {room.name}</span>
          <span className="text-xs text-army-600">РАУНД {room.currentRound} · ЭХН {room.winsRequired}</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs text-army-600">{room.spectatorIds.length} ажиглагч</span>
          <button onClick={handleLeave}
            className="text-xs text-army-500 hover:text-danger-pale transition-colors">
            [ ГАРАХ ]
          </button>
        </div>
      </div>

      {room.status === 'active' ? (
        <>
          {/* HP bars */}
          <div className="grid grid-cols-2 gap-4 px-4 pt-3 pb-2">
            <HPBar player={p1} isMe={false} />
            <div className="flex justify-end"><HPBar player={p2} isMe={false} flipped /></div>
          </div>

          {/* Round dots */}
          <div className="flex items-center justify-center gap-4 py-1.5 border-y border-army-800">
            <div className="flex gap-1.5">
              {Array.from({ length: room.winsRequired }).map((_,i) => (
                <div key={i} className="w-2.5 h-2.5 rounded-full border border-gold-dim"
                  style={{ background: i < (room.roundScores?.[p1.id] ?? 0) ? '#c9a227' : 'transparent' }} />
              ))}
            </div>
            <span className="text-xs text-army-700">── VS ──</span>
            <div className="flex gap-1.5">
              {Array.from({ length: room.winsRequired }).map((_,i) => (
                <div key={i} className="w-2.5 h-2.5 rounded-full border border-army-500"
                  style={{ background: i < (room.roundScores?.[p2.id] ?? 0) ? '#cc3300' : 'transparent' }} />
              ))}
            </div>
          </div>

          {/* Word queues — BOTH VISIBLE for spectators */}
          <div className="grid grid-cols-2 gap-3 px-4 pt-2 flex-1">
            {[p1, p2].map((player, idx) => {
              const perkInfo = player.perkId ? PERK_INFO[player.perkId] : null;
              const perkColor = player.perkId ? CLASS_COLORS[player.perkId] : '#c9a227';
              return (
                <div key={player.id} className="panel rounded p-3 hud-corner">
                  {/* Player label */}
                  <div className="flex items-center gap-2 mb-3">
                    {player.perkId && <SoldierAvatar perkId={player.perkId} size={32} flipped={idx === 1} />}
                    <div>
                      <div className="text-sm text-tan-light tracking-wider leading-tight">{player.name}</div>
                      {perkInfo && (
                        <div className="flex items-center gap-1">
                          <ClassIcon perkId={player.perkId as PerkId} size={11} color={perkColor} />
                          <span className="text-xs" style={{ color: perkColor }}>{perkInfo.name}</span>
                        </div>
                      )}
                    </div>
                    <div className="ml-auto text-xs text-army-500">
                      {player.completedWords} ҮГ
                    </div>
                  </div>

                  {/* Words fully visible — no blur for spectators */}
                  <div className="flex gap-2 flex-wrap">
                    {player.words.slice(0, 5).map((word, i) => (
                      <WordCard key={word.id} word={word} isActive={i === 0} typedSoFar="" />
                    ))}
                  </div>

                  {/* Effects */}
                  {player.effects.length > 0 && (
                    <div className="flex gap-1 mt-2 flex-wrap">
                      {player.effects.filter(e => !e.expiresAt || Date.now() < e.expiresAt).map((eff, ei) => {
                        const labels: Record<string,string> = {
                          poison: 'ХОР', freeze: 'ХӨЛДСӨН', shield: 'ХУЯГ', enrage: `CMB×${eff.value??1}`,
                        };
                        const cls: Record<string,string> = {
                          poison: 'effect-poison', freeze: 'effect-freeze', shield: 'effect-shield', enrage: 'effect-enrage',
                        };
                        return (
                          <span key={ei} className={`text-xs px-1.5 py-0.5 rounded ${cls[eff.type]??''}`}>
                            {labels[eff.type]??eff.type}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Combat log */}
          <div className="px-4 pb-4 mt-2">
            <CombatLog />
          </div>
        </>
      ) : room.status === 'perk_select' ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-6">
          <div className="text-3xl text-gold-bright" style={{ fontFamily: 'VT323, monospace' }}>
            АНГИ СОНГОЖ БАЙНА
          </div>
          <div className="flex gap-8">
            {room.players.map(p => (
              <div key={p.id} className="panel rounded p-4 hud-corner text-center min-w-32">
                {p.perkId
                  ? <SoldierAvatar perkId={p.perkId} size={64} className="mx-auto mb-2" />
                  : <div className="w-16 h-20 mx-auto mb-2 border border-army-600 rounded flex items-center justify-center">
                      <span className="text-army-500">?</span>
                    </div>
                }
                <div className="text-sm text-tan-light">{p.name}</div>
                <div className={`text-xs mt-1 ${p.ready ? 'text-ops-bright' : 'text-army-500'}`}>
                  {p.ready ? '● БЭЛЭН' : '● СОНГОЖ БАЙНА...'}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          <div className="text-2xl text-army-500 animate-pulse" style={{ fontFamily: 'VT323, monospace' }}>
            ТУЛААНЫ ЭХЛЭХИЙГ ХҮЛЭЭЖ БАЙНА...
          </div>
          <button onClick={handleLeave}
            className="text-xs text-army-500 hover:text-gold-pale transition-colors"
            style={{ border: '1px solid #243a14', padding: '6px 16px', borderRadius: '4px' }}>
            [ ЛОББИ РУУ БУЦАХ ]
          </button>
        </div>
      )}
    </div>
  );
};
