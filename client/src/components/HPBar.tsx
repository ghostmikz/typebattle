import React, { useEffect, useRef, useState } from 'react';
import { Player, PERK_INFO } from '../types';
import { ClassIcon, CLASS_COLORS } from './SoldierAvatar';
import { soundImpact } from '../sounds';

interface FloatNum { id: number; value: number; isHeal: boolean; x: number; }
interface Props { player: Player; isMe: boolean; flipped?: boolean; shaking?: boolean; }

let fid = 0;
function hpColor(pct: number) {
  if (pct > 0.6) return 'var(--green)';
  if (pct > 0.3) return 'var(--gold)';
  return 'var(--red)';
}

export const HPBar: React.FC<Props> = ({ player, isMe, flipped, shaking }) => {
  const pct     = Math.max(0, player.hp / player.maxHp);
  const color   = hpColor(pct);
  const perkInfo = player.perkId ? PERK_INFO[player.perkId] : null;
  const perkColor = player.perkId ? CLASS_COLORS[player.perkId] : 'var(--gold)';

  const [displayPct, setDisplayPct] = useState(pct);
  const [flash,  setFlash]  = useState(false);
  const [floats, setFloats] = useState<FloatNum[]>([]);
  const prevHp = useRef(player.hp);
  const isLow  = pct <= 0.25 && pct > 0;

  useEffect(() => {
    if (player.hp === prevHp.current) return;
    const diff = player.hp - prevHp.current;
    prevHp.current = player.hp;
    const id = fid++;
    setFloats(p => [...p, { id, value: Math.abs(diff), isHeal: diff > 0, x: 15 + Math.random() * 70 }]);
    setTimeout(() => setFloats(p => p.filter(f => f.id !== id)), 1400);
    if (diff < 0) {
      setFlash(true);
      if (isMe) soundImpact(Math.abs(diff));
      setTimeout(() => setFlash(false), 300);
    }
    setTimeout(() => setDisplayPct(player.hp / player.maxHp), 30);
  }, [player.hp]);

  useEffect(() => { setDisplayPct(pct); }, []);

  const effects = player.effects.filter(e => !e.expiresAt || Date.now() < e.expiresAt);

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:'4px', alignItems: flipped ? 'flex-end' : 'flex-start' }}
      className={shaking ? 'animate-shake' : ''}>

      {/* Name row */}
      <div style={{ display:'flex', alignItems:'center', gap:'6px', flexDirection: flipped ? 'row-reverse' : 'row' }}>
        {player.perkId && <ClassIcon perkId={player.perkId} size={13} color={perkColor} />}
        <span className="t-name">{player.name}</span>
        {perkInfo && (
          <span className="badge badge-gold" style={{ fontSize:'10px' }}>{perkInfo.name}</span>
        )}
        {isMe && <span className="t-muted">[ТА]</span>}
      </div>

      {/* HP bar */}
      <div style={{ position:'relative', width:'100%' }}>
        {floats.map(f => (
          <div key={f.id} style={{
            position:'absolute', left:`${f.x}%`, top:'-2px',
            transform:'translateX(-50%)',
            fontSize: f.value >= 30 ? '1.1rem' : '0.85rem',
            color: f.isHeal ? 'var(--green)' : f.value >= 30 ? '#ff4400' : 'var(--orange)',
            textShadow: `0 0 8px ${f.isHeal ? 'var(--green)' : 'var(--red)'}`,
            pointerEvents:'none', zIndex:20,
            animation:'floatNum 1.4s ease-out forwards',
            fontFamily:'VT323,monospace',
          }}>
            {f.isHeal ? '+' : '-'}{f.value}
          </div>
        ))}

        <div className="hp-bar-track" style={{
          height:'18px', width:'100%',
          boxShadow: flash ? `0 0 0 1px var(--red), 0 0 12px rgba(204,51,0,0.6)` : 'none',
        }}>
          {flash && <div style={{ position:'absolute', inset:0, background:'rgba(204,51,0,0.3)', zIndex:10, animation:'flashFade 0.3s ease-out forwards', borderRadius:'2px' }} />}
          <div className="hp-bar-fill" style={{
            width:`${Math.max(0,displayPct*100)}%`,
            background: color,
            animation: isLow ? 'pulseRed 1s ease-in-out infinite' : 'none',
          }} />
          <div style={{ position:'absolute', inset:0, display:'flex', pointerEvents:'none' }}>
            {Array.from({length:9}).map((_,i) => (
              <div key={i} style={{ flex:1, borderRight:'1px solid rgba(0,0,0,0.2)' }} />
            ))}
          </div>
          <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center', pointerEvents:'none', zIndex:10 }}>
            <span style={{ fontSize:'11px', color:'rgba(255,255,255,0.85)', textShadow:'0 1px 3px rgba(0,0,0,0.9)' }}>
              {player.hp}/{player.maxHp}
            </span>
          </div>
        </div>
      </div>

      {/* Effects */}
      {effects.length > 0 && (
        <div style={{ display:'flex', gap:'4px', flexWrap:'wrap', flexDirection: flipped ? 'row-reverse' : 'row' }}>
          {effects.map((eff, i) => {
            const labels: Record<string,string> = { poison:'ХОР', freeze:'ХӨЛДСӨН', shield:'ХУЯГ', enrage:`CMB×${eff.value??1}` };
            const cls: Record<string,string> = { poison:'effect-poison', freeze:'effect-freeze', shield:'effect-shield', enrage:'effect-enrage' };
            return <span key={i} className={`badge ${cls[eff.type]??''}`} style={{ fontSize:'10px' }}>{labels[eff.type]??eff.type}</span>;
          })}
        </div>
      )}

      {/* Stats */}
      <div style={{ display:'flex', gap:'12px', flexDirection: flipped ? 'row-reverse' : 'row' }}>
        <span className="t-muted">{player.damageDealt} DMG</span>
        <span className="t-muted">{player.completedWords} ҮГ</span>
      </div>
    </div>
  );
};
