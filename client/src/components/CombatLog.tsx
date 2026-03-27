import React, { useEffect, useRef } from 'react';
import { useGameStore } from '../store/gameStore';

export const CombatLog: React.FC = () => {
  const log = useGameStore(s => s.combatLog);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) ref.current.scrollTop = 0;
  }, [log.length]);

  return (
    <div className="card" style={{ display:'flex', flexDirection:'column', overflow:'hidden' }}>
      <div style={{ padding:'8px 12px', borderBottom:'1px solid var(--border)', fontSize:'10px', color:'var(--text3)', letterSpacing:'0.1em' }}>
        ТУЛААНЫ БҮРТГЭЛ
      </div>
      <div ref={ref} style={{ padding:'8px 12px', overflowY:'auto', maxHeight:'160px', display:'flex', flexDirection:'column', gap:'2px' }}>
        {log.length === 0 && <div className="t-muted">&gt; хүлээж байна...</div>}
        {log.map(e => (
          <div key={e.id} style={{ fontSize:'11px', lineHeight:1.4, color:e.color }}>
            {e.text}
          </div>
        ))}
      </div>
    </div>
  );
};
