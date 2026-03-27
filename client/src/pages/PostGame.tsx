import React, { useEffect, useState } from 'react';
import { socket } from '../socket';
import { useGameStore } from '../store/gameStore';
import { PERK_INFO } from '../types';
import { SoldierAvatar, ClassIcon, CLASS_COLORS } from '../components/SoldierAvatar';
import { soundVictory, soundDefeat } from '../sounds';

export const PostGame: React.FC = () => {
  const matchResult    = useGameStore(s => s.matchResult);
  const playerId       = useGameStore(s => s.playerId);
  const setScreen      = useGameStore(s => s.setScreen);
  const setCurrentRoom = useGameStore(s => s.setCurrentRoom);
  const rematchVoted   = useGameStore(s => s.rematchVoted);
  const setRematchVoted = useGameStore(s => s.setRematchVoted);
  const currentRoom    = useGameStore(s => s.currentRoom);

  const [show, setShow] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      setShow(true);
      if (matchResult?.winnerId === playerId) soundVictory(); else soundDefeat();
    }, 350);
    return () => clearTimeout(t);
  }, []);

  if (!matchResult) return (
    <div className="page-center" style={{ background: 'var(--bg)' }}>
      <div className="t-muted">&gt; АЧААЛЛАЖ БАЙНА...</div>
    </div>
  );

  const { winnerId, room, wpm } = matchResult;
  const iWon   = winnerId === playerId;
  const winner = room?.players.find(p => p.id === winnerId);
  const loser  = room?.players.find(p => p.id !== winnerId);
  const me     = iWon ? winner : loser;
  const them   = iWon ? loser  : winner;
  const myWpm  = wpm?.[playerId] ?? 0;
  const rematchCount = currentRoom?.rematchVotes?.length ?? 0;

  const Stat = ({ label, mine, theirs, suffix = '' }: { label: string; mine: number; theirs: number; suffix?: string }) => (
    <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: '3px', padding: '12px 14px' }}>
      <div className="t-muted" style={{ marginBottom: '6px' }}>{label}</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
        <span style={{ color: iWon ? 'var(--gold)' : 'var(--text2)' }}>ТА: {mine}{suffix}</span>
        <span style={{ color: !iWon ? 'var(--gold)' : 'var(--text2)' }}>{them?.name}: {theirs}{suffix}</span>
      </div>
      <div style={{ height: '2px', background: 'var(--border)', borderRadius: '1px', overflow: 'hidden' }}>
        <div style={{
          height: '100%', borderRadius: '1px',
          width: `${(mine / Math.max(mine + theirs, 1)) * 100}%`,
          background: iWon ? 'var(--gold)' : 'var(--red)',
          transition: 'width 1s ease 0.5s',
        }} />
      </div>
    </div>
  );

  return (
    <div className="page-center grid-bg" style={{ background: 'var(--bg)', padding: '24px' }}>
      <div style={{ width: '100%', maxWidth: '560px' }}>

        {/* Result headline */}
        <div style={{
          textAlign: 'center', marginBottom: '24px',
          opacity: show ? 1 : 0, transform: show ? 'translateY(0)' : 'translateY(-10px)',
          transition: 'all 0.5s ease',
        }}>
          <div className="vt" style={{
            fontSize: '4rem',
            color: iWon ? 'var(--gold)' : 'var(--red)',
            textShadow: `0 0 30px ${iWon ? 'rgba(201,162,39,0.5)' : 'rgba(204,51,0,0.5)'}`,
            lineHeight: 1,
          }}>
            {iWon ? '★ ЯЛАЛТ' : '✕ ЯЛАГДАЛ'}
          </div>
          <div className="t-small" style={{ marginTop: '6px' }}>
            {iWon ? 'МИССИОН АМЖИЛТТАЙ — ТА ЯЛСАН' : 'МИССИОН БҮТЭЛГҮЙТЛЭЭ — ДАХИН ТУЛАЛ'}
          </div>
        </div>

        {/* Players comparison */}
        <div className="card hud-corner" style={{
          padding: '20px',
          opacity: show ? 1 : 0, transform: show ? 'translateY(0)' : 'translateY(10px)',
          transition: 'all 0.5s ease 0.2s',
        }}>

          {/* Winner / Loser row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '16px', alignItems: 'center', marginBottom: '20px' }}>
            {[winner, loser].map((p, idx) => p && (
              <div key={idx} style={{ textAlign: 'center', opacity: idx === 0 ? 1 : 0.6 }}>
                {p.perkId && <div style={{ display:'flex', justifyContent:'center', marginBottom:'8px' }}>
                  <SoldierAvatar perkId={p.perkId} size={56} flipped={idx === 1} />
                </div>}
                <div className="t-name" style={{ marginBottom: '3px' }}>{p.name}</div>
                {p.perkId && (
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'4px' }}>
                    <ClassIcon perkId={p.perkId} size={11} color={CLASS_COLORS[p.perkId]} />
                    <span className="t-small" style={{ color: CLASS_COLORS[p.perkId] }}>{PERK_INFO[p.perkId].name}</span>
                  </div>
                )}
                <div className={`badge ${idx === 0 ? 'badge-gold' : 'badge-muted'}`} style={{ display:'inline-flex', marginTop:'6px' }}>
                  {idx === 0 ? '★ ЯЛАГЧ' : '✕ ЯЛАГДСАН'}
                </div>
              </div>
            ))}
            <div style={{ textAlign:'center' }}>
              <div className="vt" style={{ fontSize:'1.8rem', color:'var(--border2)' }}>VS</div>
            </div>
          </div>

          <div className="divider" />

          {/* Stats grid */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'8px', marginBottom:'20px' }}>
            <Stat label="ХОХИРОЛ"  mine={me?.damageDealt ?? 0}    theirs={them?.damageDealt ?? 0}    suffix=" DMG" />
            <Stat label="WPM"      mine={myWpm}                    theirs={wpm?.[them?.id ?? ''] ?? 0} />
            <Stat label="БИЧСЭН ҮГ" mine={me?.completedWords ?? 0} theirs={them?.completedWords ?? 0} />
            <Stat label="ҮЛДСЭН HP" mine={me?.hp ?? 0}             theirs={them?.hp ?? 0}             suffix=" HP" />
          </div>

          {/* Actions */}
          <div style={{ display:'flex', gap:'10px', justifyContent:'center' }}>
            <button onClick={() => { setRematchVoted(true); socket.emit('vote_rematch'); }}
              disabled={rematchVoted}
              className="btn btn-primary"
              style={{ opacity: rematchVoted ? 0.6 : 1 }}>
              {rematchVoted ? `ХҮЛЭЭЖ БАЙНА (${rematchCount}/2)` : 'ДАХИН ТУЛААН'}
            </button>
            <button onClick={() => { setCurrentRoom(null); setScreen('lobby'); }}
              className="btn btn-secondary">
              ЛОББИ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
