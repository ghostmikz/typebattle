import React, { useEffect, useRef, useState } from 'react';

export interface BulletShot {
  id: number;
  fromSide: 'left' | 'right'; // attacker's side
  isCrit: boolean;
  damage: number;
}

interface Props {
  shots: BulletShot[];
  onDone: (id: number) => void;
}

let shotId = 0;
export function createShot(fromSide: 'left' | 'right', isCrit: boolean, damage: number): BulletShot {
  return { id: shotId++, fromSide, isCrit, damage };
}

export const BulletAnimation: React.FC<Props> = ({ shots, onDone }) => {
  return (
    <>
      {shots.map(shot => (
        <SingleBullet key={shot.id} shot={shot} onDone={onDone} />
      ))}
    </>
  );
};

const SingleBullet: React.FC<{ shot: BulletShot; onDone: (id: number) => void }> = ({ shot, onDone }) => {
  const [phase, setPhase] = useState<'flash' | 'travel' | 'impact' | 'done'>('flash');
  const [pos, setPos] = useState({ x: shot.fromSide === 'left' ? 8 : 92, y: 18 });

  useEffect(() => {
    // Phase 1: muzzle flash (80ms)
    const t1 = setTimeout(() => {
      setPhase('travel');
      // Phase 2: bullet travels (220ms)
      const t2 = setTimeout(() => {
        setPhase('impact');
        setPos({ x: shot.fromSide === 'left' ? 88 : 12, y: 18 });
        // Phase 3: impact (300ms)
        const t3 = setTimeout(() => {
          setPhase('done');
          onDone(shot.id);
        }, 300);
        return () => clearTimeout(t3);
      }, 220);
      return () => clearTimeout(t2);
    }, 80);
    return () => clearTimeout(t1);
  }, []);

  if (phase === 'done') return null;

  const startX = shot.fromSide === 'left' ? '6%'  : '88%';
  const endX   = shot.fromSide === 'left' ? '88%' : '6%';
  const bulletColor = shot.isCrit ? '#ff4444' : '#f2d97a';
  const isFlipped   = shot.fromSide === 'right';

  return (
    <>
      {/* Muzzle flash */}
      {phase === 'flash' && (
        <div
          className="muzzle-flash"
          style={{
            left: startX,
            top: '14%',
            transform: 'translate(-50%, -50%)',
          }}
        />
      )}

      {/* Traveling bullet */}
      {phase === 'travel' && (
        <div
          style={{
            position: 'fixed',
            top: '17%',
            left: startX,
            zIndex: 9999,
            pointerEvents: 'none',
            width: shot.isCrit ? '20px' : '14px',
            height: shot.isCrit ? '5px' : '3px',
            background: `linear-gradient(${isFlipped ? '270deg' : '90deg'}, transparent, ${bulletColor})`,
            borderRadius: '2px',
            boxShadow: `0 0 10px ${bulletColor}, 0 0 20px ${bulletColor}80`,
            animation: 'bulletFly 220ms linear forwards',
            '--from': startX,
            '--to': endX,
          } as React.CSSProperties}
        />
      )}

      {/* Impact explosion */}
      {phase === 'impact' && (
        <div
          className="impact-explosion"
          style={{
            position: 'fixed',
            left: endX,
            top: '14%',
            width: shot.isCrit ? '60px' : '40px',
            height: shot.isCrit ? '60px' : '40px',
            transform: 'translate(-50%, -50%)',
            background: shot.isCrit
              ? 'radial-gradient(circle, #ffffff 0%, #ff4444 40%, rgba(178,34,52,0) 70%)'
              : 'radial-gradient(circle, #ffffff 0%, #e67e22 40%, rgba(178,34,52,0) 70%)',
          }}
        />
      )}

      <style>{`
        @keyframes bulletFly {
          from { left: var(--from, 6%); }
          to   { left: var(--to, 88%); }
        }
      `}</style>
    </>
  );
};
