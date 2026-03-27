import React from 'react';
import { socket } from '../socket';
import { useGameStore } from '../store/gameStore';
import { SoldierAvatar, CLASS_COLORS } from '../components/SoldierAvatar';
import { PERK_INFO } from '../types';

export const Room: React.FC = () => {
  const room     = useGameStore(s => s.currentRoom);
  const playerId = useGameStore(s => s.playerId);
  const setScreen = useGameStore(s => s.setScreen);

  if (!room) return null;

  const me       = room.players.find(p => p.id === playerId);
  const opponent = room.players.find(p => p.id !== playerId);

  const PlayerSlot = ({ player, flipped, isMe }: { player?: typeof me; flipped?: boolean; isMe?: boolean }) => (
    <div style={{ textAlign: 'center', flex: 1 }}>
      {player?.perkId ? (
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '10px' }}>
          <SoldierAvatar perkId={player.perkId} size={72} flipped={flipped} />
        </div>
      ) : (
        <div style={{
          width: '72px', height: '72px', margin: '0 auto 10px', borderRadius: '4px',
          background: 'var(--surface2)', border: '2px dashed var(--border2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.5rem', color: 'var(--text3)',
          animation: !player ? 'pulse 2s infinite' : 'none',
        }}>
          {player ? '?' : '···'}
        </div>
      )}
      <div className="t-name" style={{ marginBottom: '3px' }}>
        {player?.name ?? (isMe ? 'ТА' : '???')}
      </div>
      {player?.perkId ? (
        <div className="badge badge-gold" style={{ display: 'inline-flex' }}>
          {PERK_INFO[player.perkId].name}
        </div>
      ) : (
        <div className="t-muted">{player ? 'АНГИ СОНГООГҮЙ' : 'ХҮЛЭЭЖ БАЙНА'}</div>
      )}
      <div className="t-small" style={{ marginTop: '6px', color: player && !opponent || isMe ? 'var(--green)' : 'var(--text3)' }}>
        {isMe ? '● БЭЛЭН' : player ? '● НЭГДЛЭЭ' : '○ ХООСОН'}
      </div>
    </div>
  );

  return (
    <div className="page-center grid-bg">
      <div className="card hud-corner" style={{ width: '100%', maxWidth: '480px' }}>

        {/* Header */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
          <div className="t-muted" style={{ marginBottom: '3px' }}>SOFTTECH TYPEBATTLE</div>
          <div className="vt" style={{ fontSize: '1.6rem', color: 'var(--gold)' }}>{room.name}</div>
        </div>

        {/* Players */}
        <div style={{ padding: '24px 20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <PlayerSlot player={me} isMe />
          <div className="vt" style={{ fontSize: '1.8rem', color: 'var(--border2)', flexShrink: 0 }}>VS</div>
          <PlayerSlot player={opponent} flipped />
        </div>

        {/* Status */}
        <div style={{ padding: '0 20px 16px', textAlign: 'center' }}>
          <div className="t-small" style={{
            color: opponent ? 'var(--green)' : 'var(--text2)',
            animation: 'pulse 2s infinite',
          }}>
            {opponent
              ? '> ӨРСӨЛДӨГЧ ОЛДЛОО — АНГИ СОНГОЛТ РУУ ШИЛЖИЖ БАЙНА...'
              : '> ӨРСӨЛДӨГЧ ХҮЛЭЭЖ БАЙНА...'
            }
          </div>
        </div>

        {/* Footer */}
        <div style={{ padding: '12px 20px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn btn-secondary btn-sm"
            onClick={() => { socket.emit('leave_room'); setScreen('lobby'); }}>
            [ ОРХИХ ]
          </button>
        </div>
      </div>
    </div>
  );
};
