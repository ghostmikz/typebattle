import React, { useState } from 'react';
import { socket } from '../socket';
import { useGameStore } from '../store/gameStore';
import { PerkCard } from '../components/PerkCard';
import { ClassIcon } from '../components/SoldierAvatar';
import { PerkId, PERK_INFO } from '../types';

const ALL_PERKS = Object.values(PERK_INFO);

export const PerkSelect: React.FC = () => {
  const room     = useGameStore(s => s.currentRoom);
  const playerId = useGameStore(s => s.playerId);
  const [selected,  setSelected]  = useState<PerkId | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  if (!room) return null;

  const opponent      = room.players.find(p => p.id !== playerId);
  const opponentReady = opponent?.ready ?? false;

  const handleSelect = (id: PerkId) => {
    if (confirmed) return;
    setSelected(id);
    socket.emit('select_perk', id);
  };

  const handleReady = () => {
    if (!selected) return;
    setConfirmed(true);
    socket.emit('player_ready');
  };

  return (
    <div className="grid-bg" style={{ minHeight: '100vh', background: 'var(--bg)', padding: '24px 20px' }}>
      <div style={{ maxWidth: '960px', margin: '0 auto' }}>

        {/* Gold top line */}
        <div className="divider-gold" style={{ marginBottom: '24px' }} />

        {/* Header — tight, consistent */}
        <div style={{ marginBottom: '20px' }}>
          <div className="t-muted" style={{ marginBottom: '4px' }}>
            SOFTTECH TYPEBATTLE — {room.name}
          </div>
          <div className="vt" style={{ fontSize: '2.4rem', color: 'var(--gold)', lineHeight: 1 }}>
            АНГИ СОНГО
          </div>
        </div>

        <div className="divider" style={{ marginBottom: '16px' }} />

        {/* Opponent status — single line */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          padding: '10px 16px', marginBottom: '20px',
          background: 'var(--surface)', border: `1px solid ${opponentReady ? '#3a7a3a' : 'var(--border)'}`,
          borderRadius: '3px',
        }}>
          <span style={{
            width: '7px', height: '7px', borderRadius: '50%', flexShrink: 0,
            background: opponentReady ? 'var(--green)' : 'var(--text3)',
            animation: opponentReady ? 'none' : 'pulse 2s infinite',
          }} />
          <span className="t-small" style={{ color: opponentReady ? 'var(--green)' : 'var(--text2)' }}>
            {opponent?.name ?? 'Өрсөлдөгч'}
            {opponentReady ? ' — ТУЛААНД БЭЛЭН' : ' — АНГИ СОНГОЖ БАЙНА...'}
          </span>
          {opponent?.perkId && opponentReady && (
            <span className="t-small" style={{ marginLeft: 'auto', color: 'var(--tan-dim)' }}>
              {PERK_INFO[opponent.perkId].name.toUpperCase()}
            </span>
          )}
        </div>

        {/* Perk grid — consistent gap */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '12px',
          marginBottom: '24px',
        }}>
          {ALL_PERKS.map(perk => (
            <PerkCard key={perk.id} perk={perk}
              selected={selected === perk.id} locked={confirmed}
              onSelect={handleSelect} />
          ))}
        </div>

        {/* Ready button */}
        <div style={{ display: 'flex', justifyContent: 'center', paddingBottom: '24px' }}>
          {!confirmed ? (
            <button onClick={handleReady} disabled={!selected}
              className={`btn btn-lg ${selected ? 'btn-primary' : ''}`}
              style={!selected ? {
                background: 'var(--surface)', border: '1px solid var(--border)',
                color: 'var(--text3)', cursor: 'not-allowed',
                padding: '12px 28px', borderRadius: '3px', fontSize: '14px',
              } : {}}>
              {selected ? `${PERK_INFO[selected].name.toUpperCase()} БОЛЖ ТУЛААНД ОРОХ` : 'АНГИ СОНГОНО УУ'}
            </button>
          ) : (
            <div style={{ textAlign: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--gold)' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--gold)', animation: 'pulse 1s infinite', flexShrink: 0 }} />
                <span className="t-label">
                  БЭЛЭН — {opponentReady ? 'ТООЛЖ БАЙНА...' : `${opponent?.name ?? 'ӨРСӨЛДӨГЧ'}-ИЙГ ХҮЛЭЭЖ БАЙНА...`}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
