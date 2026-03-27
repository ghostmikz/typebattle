import React from 'react';
import { PerkId, PerkInfo } from '../types';
import { SoldierAvatar, ClassIcon, CLASS_COLORS } from './SoldierAvatar';

interface Props { perk: PerkInfo; selected: boolean; locked?: boolean; onSelect: (id: PerkId) => void; }

export const PerkCard: React.FC<Props> = ({ perk, selected, locked, onSelect }) => {
  const clr = CLASS_COLORS[perk.id] ?? '#c9a227';

  return (
    <button
      onClick={() => !locked && onSelect(perk.id)}
      disabled={locked}
      style={{
        display: 'block', width: '100%', textAlign: 'left',
        padding: '16px', borderRadius: '4px', outline: 'none',
        cursor: locked ? 'not-allowed' : 'pointer',
        background: selected ? `${clr}10` : 'var(--surface)',
        border: `1px solid ${selected ? clr : 'var(--border)'}`,
        boxShadow: selected ? `0 0 16px ${clr}35` : 'none',
        transform: selected ? 'translateY(-1px)' : 'none',
        transition: 'all 0.12s ease',
        opacity: locked && !selected ? 0.55 : 1,
        position: 'relative',
      }}>

      {/* Avatar + name row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '12px' }}>
        <div style={{
          flexShrink: 0, padding: '6px', borderRadius: '4px',
          background: `${clr}0e`, border: `1px solid ${clr}35`,
        }}>
          <SoldierAvatar perkId={perk.id} size={56} />
        </div>
        <div style={{ flex: 1, minWidth: 0, paddingTop: '2px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px' }}>
            <ClassIcon perkId={perk.id} size={13} color={clr} />
            <span style={{ color: clr, fontSize: '15px', letterSpacing: '0.06em' }}>
              {perk.name.toUpperCase()}
            </span>
            {selected && (
              <span className="badge badge-gold" style={{ marginLeft: 'auto', fontSize: '10px' }}>
                СОНГОСОН
              </span>
            )}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text3)', fontStyle: 'italic' }}>
            {perk.title}
          </div>
        </div>
      </div>

      {/* Divider */}
      <div style={{ height: '1px', background: `linear-gradient(90deg,${clr}60,transparent)`, marginBottom: '10px' }} />

      {/* Description */}
      <p style={{ fontSize: '12px', color: 'var(--tan)', lineHeight: 1.5, marginBottom: '10px' }}>
        {perk.description}
      </p>

      {/* Passives */}
      <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 10px 0' }}>
        {perk.passives.map((p, i) => (
          <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', fontSize: '11px', color: 'var(--text2)', marginBottom: '3px' }}>
            <span style={{ color: clr, flexShrink: 0 }}>▶</span>
            <span>{p}</span>
          </li>
        ))}
      </ul>
    </button>
  );
};
