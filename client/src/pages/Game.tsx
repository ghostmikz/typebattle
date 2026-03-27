import React, { useEffect, useRef, useState } from 'react';
import { socket } from '../socket';
import { useGameStore } from '../store/gameStore';
import { HPBar } from '../components/HPBar';
import { WordCard } from '../components/WordCard';
import { CombatLog } from '../components/CombatLog';
import { BulletAnimation, BulletShot, createShot } from '../components/BulletAnimation';
import { SoldierAvatar, ClassIcon, CLASS_COLORS } from '../components/SoldierAvatar';
import { PERK_INFO, DamageEvent } from '../types';
import { soundGunshot, soundKeystroke, soundWrongKey, soundCountdown } from '../sounds';

export const Game: React.FC = () => {
  const room         = useGameStore(s => s.currentRoom);
  const playerId     = useGameStore(s => s.playerId);
  const countdown    = useGameStore(s => s.countdown);
  const shakeSide    = useGameStore(s => s.shakeSide);
  const frozen       = useGameStore(s => s.frozen);
  const damagePopups = useGameStore(s => s.damagePopups);

  const [input, setInput]               = useState('');
  const [mistakeShake, setMistakeShake] = useState(false);
  const [shots, setShots]               = useState<BulletShot[]>([]);
  const [myAvatarAnim, setMyAvatarAnim]   = useState('');
  const [oppAvatarAnim, setOppAvatarAnim] = useState('');
  const [showGo, setShowGo]             = useState(false);

  const inputRef       = useRef<HTMLInputElement>(null);
  const prevCountdown  = useRef(countdown);
  const prevPopLen     = useRef(0);

  // Derive me/opponent fresh every render — no stale closure
  const me       = room?.players.find(p => p.id === playerId);
  const opponent = room?.players.find(p => p.id !== playerId);

  // Auto-focus
  useEffect(() => { inputRef.current?.focus(); }, [room?.status]);
  useEffect(() => {
    const h = () => inputRef.current?.focus();
    document.addEventListener('click', h);
    return () => document.removeEventListener('click', h);
  }, []);

  // Countdown sounds + GO
  useEffect(() => {
    if (countdown > 0 && countdown !== prevCountdown.current) soundCountdown(countdown === 1);
    if (prevCountdown.current > 0 && countdown === 0) {
      setShowGo(true);
      setTimeout(() => setShowGo(false), 900);
    }
    prevCountdown.current = countdown;
  }, [countdown]);

  // Bullet from damage popups
  useEffect(() => {
    const curr = damagePopups.length;
    if (curr > prevPopLen.current) {
      const latest = damagePopups[curr - 1];
      if (latest && !latest.isHeal) {
        const fromSide = latest.side === 'right' ? 'left' : 'right';
        setShots(p => [...p, createShot(fromSide, latest.isCrit, latest.value)]);
        soundGunshot(latest.isCrit);
        if (latest.side === 'right') {
          setMyAvatarAnim('avatar-attack');
          setTimeout(() => setMyAvatarAnim(''), 400);
          setOppAvatarAnim('avatar-hit');
          setTimeout(() => setOppAvatarAnim(''), 350);
        } else {
          setOppAvatarAnim('avatar-attack');
          setTimeout(() => setOppAvatarAnim(''), 400);
          setMyAvatarAnim('avatar-hit');
          setTimeout(() => setMyAvatarAnim(''), 350);
        }
      }
    }
    prevPopLen.current = curr;
  }, [damagePopups]);


  // ── INPUT HANDLER — no useCallback to avoid stale closures ──
  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (frozen) return;
    const val = e.target.value;

    // Get fresh words directly from store
    const currentRoom = useGameStore.getState().currentRoom;
    const currentPlayerId = useGameStore.getState().playerId;
    const currentPlayer = currentRoom?.players.find(p => p.id === currentPlayerId);
    const words = currentPlayer?.words ?? [];

    if (!words.length) { setInput(val); return; }

    // Exact match → fire
    const exact = words.find(w => w.text === val);
    if (exact) {
      socket.emit('word_completed', exact.id);
      soundGunshot(false);
      setInput('');
      return;
    }

    // Prefix match check for sound/shake
    const anyMatch = words.some(w => w.text.startsWith(val));
    if (val.length > 0 && !anyMatch) {
      setMistakeShake(true);
      soundWrongKey();
      setTimeout(() => setMistakeShake(false), 250);
    } else if (val.length > 0 && anyMatch) {
      soundKeystroke();
    }
    setInput(val);
  };

  if (!room || !me || !opponent) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#0d1208' }}>
      <p className="text-sm" style={{ color: '#4a6030' }}>&gt; ТУЛААН АЧААЛЛАЖ БАЙНА...</p>
    </div>
  );

  const mePerk  = me.perkId ? PERK_INFO[me.perkId] : null;
  const oppPerk = opponent.perkId ? PERK_INFO[opponent.perkId] : null;

  return (
    <div className="min-h-screen flex flex-col select-none"
      style={{ background: '#0d1208' }}
      onClick={() => inputRef.current?.focus()}>

      <BulletAnimation shots={shots} onDone={id => setShots(p => p.filter(s => s.id !== id))} />

      {/* ── Countdown ── */}
      {countdown > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center grid-bg"
          style={{ background: 'rgba(10,14,6,0.97)' }}>
          <div className="text-center">
            {room.currentRound > 1 && (
              <div className="text-sm mb-4" style={{ color: '#4a6030', letterSpacing: '0.3em' }}>
                РАУНД {room.currentRound}
              </div>
            )}
            <div key={countdown}
              style={{
                fontFamily: 'VT323, monospace',
                fontSize: 'clamp(10rem, 28vw, 18rem)',
                lineHeight: 1,
                color: countdown === 1 ? '#cc3300' : '#c9a227',
                textShadow: `0 0 60px ${countdown === 1 ? 'rgba(204,51,0,0.7)' : 'rgba(201,162,39,0.6)'}`,
                animation: 'countBoom 0.55s cubic-bezier(0.175,0.885,0.32,1.275) forwards',
              }}>
              {countdown}
            </div>
            <div className="flex items-center justify-center gap-6 mt-4">
              {room.players.map((p, i) => (
                <React.Fragment key={p.id}>
                  {i > 0 && <span style={{ color: '#243a14', fontFamily: 'VT323', fontSize: '1.5rem' }}>VS</span>}
                  <span className="text-sm" style={{ color: '#6a7a50' }}>{p.name}</span>
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* GO flash */}
      {showGo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
          style={{ animation: 'goFlash 0.9s ease-out forwards' }}>
          <div style={{
            fontFamily: 'VT323, monospace',
            fontSize: 'clamp(6rem, 20vw, 12rem)',
            color: '#c9a227',
            textShadow: '0 0 60px rgba(201,162,39,0.9)',
            animation: 'countBoom 0.4s cubic-bezier(0.175,0.885,0.32,1.275) forwards',
          }}>
            ТУЛААН!
          </div>
        </div>
      )}

      {/* ── Top bar ── */}
      <div className="flex items-center justify-between px-4 py-2 border-b"
        style={{ background: '#0d1208', borderColor: '#1c2c0e' }}>
        <span className="text-xs" style={{ color: '#3a5020' }}>SOFTTECH TYPEBATTLE</span>
        <span className="text-xs" style={{ color: '#5a6a40' }}>РАУНД {room.currentRound} · ЭХЭЛЖ {room.winsRequired}</span>
        <span className="text-xs" style={{ color: '#3a5020', animation: 'pulse 2s infinite' }}>● LIVE</span>
      </div>

      {/* ── HP + Avatar row ── */}
      <div className="grid grid-cols-2 gap-3 px-4 pt-3 pb-2">
        <div className={`flex items-start gap-2 ${shakeSide === 'left' ? 'animate-shake' : ''}`}>
          {me.perkId && (
            <div className="shrink-0 rounded p-1"
              style={{ background: `${CLASS_COLORS[me.perkId]}12`, border: `1px solid ${CLASS_COLORS[me.perkId]}40` }}>
              <SoldierAvatar perkId={me.perkId} size={64} className={myAvatarAnim} />
            </div>
          )}
          <div className="flex-1"><HPBar player={me} isMe /></div>
        </div>
        <div className={`flex items-start gap-2 flex-row-reverse ${shakeSide === 'right' ? 'animate-shake' : ''}`}>
          {opponent.perkId && (
            <div className="shrink-0 rounded p-1"
              style={{ background: `${CLASS_COLORS[opponent.perkId]}12`, border: `1px solid ${CLASS_COLORS[opponent.perkId]}40` }}>
              <SoldierAvatar perkId={opponent.perkId} size={64} flipped className={oppAvatarAnim} />
            </div>
          )}
          <div className="flex-1"><HPBar player={opponent} isMe={false} flipped /></div>
        </div>
      </div>

      {/* ── Round score dots ── */}
      <div className="flex items-center justify-center gap-4 py-1 border-y"
        style={{ borderColor: '#1c2c0e' }}>
        <div className="flex gap-1.5">
          {Array.from({ length: room.winsRequired }).map((_,i) => (
            <div key={i} className="w-2.5 h-2.5 rounded-full"
              style={{
                background: i < (room.roundScores?.[me.id] ?? 0) ? '#c9a227' : 'transparent',
                border: `1px solid ${i < (room.roundScores?.[me.id] ?? 0) ? '#c9a227' : '#3a5020'}`,
              }} />
          ))}
        </div>
        <span className="text-xs" style={{ color: '#243a14' }}>── VS ──</span>
        <div className="flex gap-1.5">
          {Array.from({ length: room.winsRequired }).map((_,i) => (
            <div key={i} className="w-2.5 h-2.5 rounded-full"
              style={{
                background: i < (room.roundScores?.[opponent.id] ?? 0) ? '#cc3300' : 'transparent',
                border: `1px solid ${i < (room.roundScores?.[opponent.id] ?? 0) ? '#cc3300' : '#3a5020'}`,
              }} />
          ))}
        </div>
      </div>

      {/* ── Combo banner ── */}

      {/* ── Battle area ── */}
      <div className="flex-1 grid grid-cols-[1fr_220px] gap-3 px-4 pb-4 pt-2">

        {/* Left: words */}
        <div className="flex flex-col gap-3">

          {/* Opponent words */}
          <div className="panel rounded p-3 hud-corner">
            <div className="flex items-center gap-2 mb-2">
              {opponent.perkId && <ClassIcon perkId={opponent.perkId} size={12} color={CLASS_COLORS[opponent.perkId]} />}
              <span className="text-xs" style={{ color: '#4a6030' }}>{opponent.name}-ИЙН ҮГС</span>

            </div>
            <div className="flex gap-2 flex-wrap">
              {opponent.words.slice(0,5).map(w => (
                <WordCard key={w.id} word={w} isActive={false} isOpponent />
              ))}
            </div>
          </div>

          {/* My words */}
          <div className="panel rounded p-3 flex-1 relative hud-corner"
            style={{ borderColor: frozen ? '#9999bb' : '#243a14' }}>
            {frozen && <div className="freeze-overlay rounded" />}

            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                {me.perkId && <ClassIcon perkId={me.perkId} size={12} color={CLASS_COLORS[me.perkId]} />}
                <span className="text-xs" style={{ color: '#6a7a50' }}>ТАНЫ ҮГНҮҮД</span>
              </div>
              {frozen && <span className="text-xs animate-pulse" style={{ color: '#9999bb' }}>❄ ХӨЛДСӨН</span>}
            </div>

            {/* Word cards */}
            <div className="flex gap-2 flex-wrap mb-3">
              {me.words.slice(0,5).map(w => {
                const isMatch = input.length > 0 && w.text.startsWith(input);
                return (
                  <WordCard key={w.id} word={w} isActive={isMatch} typedSoFar={isMatch ? input : ''} />
                );
              })}
            </div>

            {/* Typing input */}
            <div className={`relative rounded px-3 py-3 ${mistakeShake ? 'animate-shake' : ''}`}
              style={{
                background: '#0f1406',
                border: `1px solid ${mistakeShake ? '#cc3300' : '#243a14'}`,
                boxShadow: mistakeShake ? '0 0 10px rgba(204,51,0,0.35)' : 'none',
              }}>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={handleInput}
                onKeyDown={e => e.key === 'Escape' && setInput('')}
                disabled={frozen}
                placeholder={frozen ? '❄ Хөлдсөн...' : 'Дээрхийн аль нэгийг бич...'}
                className="typing-input text-lg"
                autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs" style={{ color: '#3a5020' }}>
                {input.length > 0 && (() => {
                  const currentRoom = useGameStore.getState().currentRoom;
                  const pid = useGameStore.getState().playerId;
                  const p = currentRoom?.players.find(pl => pl.id === pid);
                  const m = p?.words.find(w => w.text.startsWith(input));
                  return m ? `${input.length}/${m.text.length}` : '✗';
                })()}
              </span>
            </div>

            {/* Perk charges */}
            {me.perkId === 'medic' && (
              <div className="flex items-center gap-1.5 mt-2">
                <span className="text-xs" style={{ color: '#3a5020' }}>ХАМГААЛАЛТ:</span>
                <div className="w-2 h-2 rounded-full"
                  style={{ background: (me.perkCharges ?? 0) > 0 ? '#cc3300' : '#1c2c0e', border: '1px solid #3a5020' }} />
              </div>
            )}
          </div>
        </div>

        {/* Right: log + stats + surrender */}
        <div className="flex flex-col gap-2">
          <CombatLog />

          <div className="panel rounded p-3 hud-corner">
            <div className="text-xs mb-2" style={{ color: '#3a5020' }}>ТАНЫ СТАТУС</div>
            <div className="space-y-1 text-xs" style={{ color: '#6a7a50' }}>
              <div className="flex justify-between">
                <span>HP</span>
                <span style={{ color: '#d4c89a' }}>{me.hp}/{me.maxHp}</span>
              </div>
              <div className="flex justify-between">
                <span>ХОХИРОЛ</span>
                <span style={{ color: '#cc3300' }}>{me.damageDealt}</span>
              </div>
              <div className="flex justify-between">
                <span>ҮГ</span>
                <span style={{ color: '#c9a227' }}>{me.completedWords}</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => { if (window.confirm('Бууж өгөх үү?')) socket.emit('surrender'); }}
            className="w-full py-2 text-xs rounded btn-ghost">
            [ БУУЖ ӨГ ]
          </button>
        </div>
      </div>
    </div>
  );
};
