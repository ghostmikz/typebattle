import React from 'react';
import { Word, DIFF_COLORS } from '../types';

const DIFF_BG: Record<string, string> = {
  easy:      'rgba(106,170,106,0.07)',
  medium:    'rgba(201,162,39,0.07)',
  hard:      'rgba(208,120,32,0.08)',
  legendary: 'rgba(204,51,0,0.1)',
};

interface Props {
  word: Word;
  isActive: boolean;
  typedSoFar?: string;
  isOpponent?: boolean;
}

export const WordCard: React.FC<Props> = ({ word, isActive, typedSoFar = '', isOpponent = false }) => {
  const color = DIFF_COLORS[word.difficulty];

  const letters = () => {
    if (isOpponent) {
      return <span style={{ color: '#1e2d10', letterSpacing: '0.2em' }}>{'▪'.repeat(word.text.length)}</span>;
    }
    if (!isActive || !typedSoFar.length) {
      return <span style={{ color: '#a8987a' }}>{word.text}</span>;
    }
    return (
      <span>
        {word.text.split('').map((ch, i) => {
          if (i < typedSoFar.length) {
            return <span key={i} style={
              typedSoFar[i] === ch
                ? { color: '#f0c040', textShadow: '0 0 8px rgba(240,192,64,0.5)' }
                : { color: '#ff4400', textDecoration: 'underline' }
            }>{ch}</span>;
          }
          if (i === typedSoFar.length) {
            return <span key={i} style={{ color: '#e8dcc8', borderBottom: `2px solid ${color}` }}>{ch}</span>;
          }
          return <span key={i} style={{ color: '#4a5a28' }}>{ch}</span>;
        })}
      </span>
    );
  };

  return (
    <div style={{
      background: isActive ? DIFF_BG[word.difficulty] : 'var(--surface)',  // surface not bg so border shows
      borderTop: `1px solid ${isActive ? color : '#1c2c0e'}`,
      borderLeft: `1px solid ${isActive ? color : '#1c2c0e'}`,
      borderRight: `1px solid ${isActive ? color : '#1c2c0e'}`,
      borderBottom: `2px solid ${color}`,
      boxShadow: isActive ? `0 0 10px ${color}25` : 'none',
      transform: isActive ? 'translateY(-3px)' : 'none',
      transition: 'all 0.1s ease',
      borderRadius: '3px',
      padding: '10px 14px 8px',
      minWidth: 'fit-content',
      position: 'relative',
    }}>
      {/* Damage — small, top right */}
      <div style={{
        position: 'absolute', top: '3px', right: '6px',
        fontSize: '9px', color, opacity: 0.6,
        fontFamily: 'Share Tech Mono, monospace',
      }}>
        -{word.baseDamage}
      </div>

      {/* Word */}
      <div style={{ fontFamily: 'Share Tech Mono, monospace', fontSize: '1rem', letterSpacing: '0.08em', marginTop: '2px' }}>
        {letters()}
      </div>
    </div>
  );
};