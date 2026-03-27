import React, { useState, useEffect } from 'react';
import { socket } from '../socket';
import { useGameStore } from '../store/gameStore';
import { RoomCard } from '../components/RoomCard';

const WIN_OPTIONS = [
  { n: 1, label: 'ЭХЭЛЖ 1'},
  { n: 2, label: 'ЭХЭЛЖ 2'},
  { n: 3, label: 'ЭХЭЛЖ 3'},
  { n: 5, label: 'ЭХЭЛЖ 5'},
];

const HP_OPTIONS = [
  { v: 0.5, label: '×0.5', sub: 'ХУРДАН' },
  { v: 1,   label: '×1',   sub: 'СТАНДАРТ' },
  { v: 2,   label: '×2',   sub: 'ДУНД' },
  { v: 3,   label: '×3',   sub: 'УДААН' },
  { v: 5,   label: '×5',   sub: 'ЭПИК' },
];

const BG   = '#0d1208';
const PANEL = '#111608';
const BORDER = '#243a14';
const GOLD  = '#c9a227';

export const Lobby: React.FC = () => {
  const rooms      = useGameStore(s => s.rooms);
  const playerName = useGameStore(s => s.playerName);
  const setScreen  = useGameStore(s => s.setScreen);

  const [showCreate,   setShowCreate]   = useState(false);
  const [roomName,     setRoomName]     = useState('');
  const [winsRequired, setWinsRequired] = useState(1);
  const [hpMultiplier, setHpMultiplier] = useState(1);

  useEffect(() => {
    socket.emit('get_rooms');
    const t = setInterval(() => socket.emit('get_rooms'), 3000);
    return () => clearInterval(t);
  }, []);

  const handleCreate = () => {
    socket.emit('create_room', {
      roomName: roomName.trim() || `${playerName}-ИЙН ТУЛААН`,
      isPrivate: false,
      winsRequired,
      hpMultiplier,
    });
    setShowCreate(false);
    setRoomName('');
    setWinsRequired(1);
    setHpMultiplier(1);
  };

  const active     = rooms.filter(r => r.status !== 'finished');
  const waiting    = active.filter(r => r.status === 'waiting');
  const inProgress = active.filter(r => r.status !== 'waiting');

  return (
    <div className="min-h-screen flex flex-col max-w-2xl mx-auto px-5 py-6"
      style={{ background: BG }}>

      {/* Gold top line */}
      <div className="h-px mb-6" style={{ background: `linear-gradient(90deg,transparent,${GOLD},transparent)` }} />

      {/* Header */}
      <div className="flex items-end justify-between mb-5">
        <div>
          <div className="text-xs mb-1" style={{ color: '#3a5020', letterSpacing: '0.15em' }}>
            SOFTTECH CODING CLUB
          </div>
          <div className="text-3xl" style={{ fontFamily: 'VT323, monospace', color: GOLD, lineHeight: 1 }}>
            ТАЛБАРЫН ЖАГСААЛТ
          </div>
          <div className="text-xs mt-1" style={{ color: '#5a6a40' }}>
            &gt; БАЙЛДАГЧ <span style={{ color: '#d4c89a' }}>{playerName}</span> — НЭВТЭРЛЭЭ
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-xs flex items-center gap-1.5" style={{ color: '#3a5020' }}>
            <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: '#6aaa6a' }} />
            {active.length} НЭЭЛТТЭЙ
          </div>
          <button onClick={() => setScreen('landing')} className="btn-ghost px-3 py-1.5 text-xs rounded">
            [ БУЦАХ ]
          </button>
        </div>
      </div>

      <div className="divider-gold mb-5" />

      {/* Create button — only one, always visible in header area */}
      <div className="mb-5">
        <button onClick={() => setShowCreate(true)} className="btn-gold px-6 py-2.5 text-sm rounded tracking-wider">
          + ШИНЭ ТАЛБАР ҮҮСГЭХ
        </button>
      </div>

      {/* Room list */}
      <div className="flex-1 space-y-3">
        {waiting.length > 0 && (
          <>
            <div className="text-xs tracking-widest mb-2" style={{ color: '#4a5a28' }}>
              ── НЭГДЭХЭД БЭЛЭН ({waiting.length})
            </div>
            {waiting.map(r => (
              <RoomCard key={r.id} room={r}
                onJoin={id => socket.emit('join_room', id)}
                onSpectate={id => socket.emit('spectate_room', id)} />
            ))}
          </>
        )}

        {inProgress.length > 0 && (
          <>
            <div className="text-xs tracking-widest mt-4 mb-2" style={{ color: '#3a4a20' }}>
              ── ЯВАГДАЖ БАЙНА ({inProgress.length})
            </div>
            {inProgress.map(r => (
              <RoomCard key={r.id} room={r}
                onJoin={id => socket.emit('join_room', id)}
                onSpectate={id => socket.emit('spectate_room', id)} />
            ))}
          </>
        )}

        {active.length === 0 && (
          <div className="rounded p-12 text-center hud-corner"
            style={{ background: PANEL, border: `1px solid ${BORDER}` }}>
            <div className="text-4xl mb-3" style={{ fontFamily: 'VT323, monospace', color: '#2a3d18' }}>
              [ ХООСОН ]
            </div>
            <div className="text-sm mb-1" style={{ color: '#4a6030' }}>&gt; Нээлттэй талбар олдсонгүй</div>
            <div className="text-xs" style={{ color: '#3a5020' }}>&gt; Дээрх товчийг дарж шинэ талбар үүсгэнэ үү</div>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreate && (
        <div className="fixed inset-0 flex items-center justify-center z-50 px-4"
          style={{ background: 'rgba(5,8,3,0.88)' }}
          onClick={e => e.target === e.currentTarget && setShowCreate(false)}>
          <div className="rounded w-full max-w-md p-6 hud-corner"
            style={{ background: PANEL, border: `1px solid ${BORDER}` }}>

            <div className="flex items-center justify-between mb-5">
              <div style={{ fontFamily: 'VT323, monospace', fontSize: '1.6rem', color: GOLD }}>
                ТАЛБАР ҮҮСГЭХ
              </div>
              <button onClick={() => setShowCreate(false)} className="btn-ghost px-2 py-1 text-xs rounded">
                [ X ]
              </button>
            </div>

            <div className="text-xs mb-1.5 tracking-wider" style={{ color: '#5a6a40' }}>
              &gt; ТАЛБАРЫН НЭР:
            </div>
            <input
              type="text" value={roomName}
              onChange={e => setRoomName(e.target.value.toUpperCase())}
              onKeyDown={e => e.key === 'Enter' && handleCreate()}
              placeholder={`${playerName}-ИЙН ТУЛААН`}
              maxLength={30} autoFocus
              className="input-field uppercase mb-5"
            />

            <div className="text-xs mb-3 tracking-wider" style={{ color: '#5a6a40' }}>
              &gt; ГОРИМ:
            </div>
            <div className="grid grid-cols-4 gap-2 mb-5">
              {WIN_OPTIONS.map(opt => (
                <button key={opt.n} onClick={() => setWinsRequired(opt.n)}
                  className="py-3 rounded text-center transition-all"
                  style={{
                    background: winsRequired === opt.n ? 'rgba(201,162,39,0.12)' : '#0d1208',
                    border: `1px solid ${winsRequired === opt.n ? GOLD : BORDER}`,
                  }}>
                  <div className="text-sm" style={{ color: winsRequired === opt.n ? GOLD : '#6a7a50' }}>
                    {opt.label}
                  </div>
                </button>
              ))}
            </div>

            <div className="text-xs mb-3 tracking-wider" style={{ color: '#5a6a40' }}>
              &gt; HP ҮРЖҮҮЛЭГЧ:
            </div>
            <div className="grid grid-cols-5 gap-2 mb-6">
              {HP_OPTIONS.map(opt => (
                <button key={opt.v} onClick={() => setHpMultiplier(opt.v)}
                  className="py-2.5 rounded text-center transition-all"
                  style={{
                    background: hpMultiplier === opt.v ? 'rgba(201,162,39,0.12)' : '#0d1208',
                    border: `1px solid ${hpMultiplier === opt.v ? GOLD : BORDER}`,
                  }}>
                  <div className="text-sm font-bold" style={{ color: hpMultiplier === opt.v ? GOLD : '#6a7a50' }}>
                    {opt.label}
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: hpMultiplier === opt.v ? '#a08820' : '#3a4a20' }}>
                    {opt.sub}
                  </div>
                </button>
              ))}
            </div>

            <div className="flex gap-3">
              <button onClick={handleCreate} className="btn-gold flex-1 py-2.5 text-sm rounded tracking-wider">
                [ ҮҮСГЭХ ]
              </button>
              <button onClick={() => setShowCreate(false)} className="btn-ghost px-5 py-2.5 text-sm rounded">
                [ ЦУЦЛАХ ]
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
