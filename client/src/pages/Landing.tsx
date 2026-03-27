import React, { useState, useEffect } from 'react';
import { socket } from '../socket';
import { useGameStore } from '../store/gameStore';

const TAGLINES = [
  '> БИЧ. ТУЛАЛД. ДИЙЛ.',
  '> ҮГ БОЛ ЧИНИЙ ЗЭВСЭГ.',
  '> ХУРД БОЛ ДАВУУ ТАЛ.',
  '> ГАРАА АШИГЛА. ТАРХИА ДАГА.',
  '> СЕКУНД БҮР ЧУХАЛ.',
  '> ЧИ ХЭР ХУРДАН БЭ?',
  '> ХЯНАЛТАА БҮҮ АЛД.',
  '> АЛДААГҮЙ БИЧ.',
  '> ХУРД ЧИНЬ ЧАМАЙГ ТОДОРХОЙЛНО.',
  '> ХАМГИЙН ХУРДАН НЬ ЯЛНА.',
];

export const Landing: React.FC = () => {
  const [name, setName] = useState('');
  const [tagIdx, setTagIdx] = useState(0);
  const [fade, setFade] = useState(true);
  const setPlayerName = useGameStore(s => s.setPlayerName);
  const setScreen = useGameStore(s => s.setScreen);

  useEffect(() => {
    const t = setInterval(() => {
      setFade(false);
      setTimeout(() => { setTagIdx(i => (i + 1) % TAGLINES.length); setFade(true); }, 350);
    }, 3000);
    return () => clearInterval(t);
  }, []);

  const enter = () => {
    const n = name.trim() || 'НЭРГҮЙ_ЦЭРЭГ';
    setPlayerName(n);
    socket.emit('set_name', n);
    setScreen('lobby');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 relative grid-bg"
      style={{ background: '#0d1208' }}>

      {/* Top gold line */}
      <div className="absolute top-0 left-0 right-0 h-0.5"
        style={{ background: 'linear-gradient(90deg, transparent, #c9a227 20%, #f0c040 50%, #c9a227 80%, transparent)' }} />

      <div className="relative z-10 flex flex-col items-center w-full max-w-sm">

        {/* Title */}
        <div className="text-center mb-8">
          <div className="text-xs mb-3 tracking-widest" style={{ color: '#3a5020' }}>
            ═══════ SOFTTECH CODING CLUB ═══════
          </div>
          <div className="leading-none mb-2"
            style={{ fontFamily: 'VT323, monospace', fontSize: '5rem', color: '#c9a227', textShadow: '0 0 30px rgba(201,162,39,0.4)' }}>
            TYPEBATTLE
          </div>
          <div className="text-xs tracking-widest" style={{ color: '#243a14' }}>
            ────────────────────────────────
          </div>
          <div className="h-6 flex items-center justify-center mt-2">
            <span className="text-sm transition-opacity duration-300"
              style={{ color: '#8a7a50', opacity: fade ? 1 : 0 }}>
              {TAGLINES[tagIdx]}
            </span>
          </div>
        </div>

        {/* Input card */}
        <div className="panel rounded w-full p-5 hud-corner"
          style={{ border: '1px solid #243a14' }}>

          <div className="text-xs mb-3 tracking-widest" style={{ color: '#3a5020' }}>
            НЭВТРЭХ
          </div>

          <label className="text-xs block mb-1.5 tracking-widest" style={{ color: '#6a5010' }}>
            &gt; БАЙЛДАГЧИЙН НЭР:
          </label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value.toUpperCase())}
            onKeyDown={e => e.key === 'Enter' && enter()}
            placeholder="НЭРЭЭ ОРУУЛ..."
            maxLength={20}
            className="input-field uppercase mb-4"
          />

          <button onClick={enter} className="btn-gold w-full py-3 text-sm tracking-widest rounded">
            [ ТАЛБАЙД НЭВТРЭХ ]
          </button>
        </div>
      </div>

      {/* Bottom gold line */}
      <div className="absolute bottom-0 left-0 right-0 h-0.5"
        style={{ background: 'linear-gradient(90deg, transparent, #c9a227 20%, #f0c040 50%, #c9a227 80%, transparent)' }} />
    </div>
  );
};
