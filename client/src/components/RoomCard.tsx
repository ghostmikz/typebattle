import React from 'react';
import { Room, PerkId } from '../types';
import { ClassIcon, CLASS_COLORS } from './SoldierAvatar';

interface Props { room: Room; onJoin: (id: string) => void; onSpectate: (id: string) => void; }

const STATUS: Record<string, { label: string; color: string }> = {
  waiting:    { label: 'ХҮЛЭЭЖ БАЙНА',  color: '#c9a227' },
  perk_select:{ label: 'АНГИ СОНГОЛТ',  color: '#c9a040' },
  countdown:  { label: 'ЭХЭЛЖ БАЙНА',   color: '#d07820' },
  active:     { label: 'ТУЛААНД',       color: '#cc3300' },
  finished:   { label: 'ДУУССАН',       color: '#3a5020' },
};

const PANEL  = '#111608';
const BORDER = '#243a14';
const GOLD   = '#c9a227';

export const RoomCard: React.FC<Props> = ({ room, onJoin, onSpectate }) => {
  const s = STATUS[room.status] ?? STATUS.waiting;
  const canJoin     = room.status === 'waiting' && room.players.length < 2;
  const canSpectate = room.status === 'active' || room.status === 'perk_select';
  const age = Math.floor((Date.now() - room.createdAt) / 1000 / 60);

  return (
    <div className="rounded hud-corner"
      style={{
        background: PANEL,
        border: `1px solid ${BORDER}`,
        borderLeft: `3px solid ${s.color}`,
      }}>

      <div className="flex items-start gap-4 p-4">
        {/* Main info */}
        <div className="flex-1 min-w-0">
          {/* Room name */}
          <div className="text-base mb-2 tracking-wider truncate" style={{ color: '#e8dcc8' }}>
            {room.name}
          </div>

          {/* Players row */}
          <div className="flex items-center gap-3 mb-3">
            {room.players.map((p, i) => (
              <React.Fragment key={p.id}>
                {i > 0 && <span className="text-xs" style={{ color: '#2a3d18' }}>VS</span>}
                <div className="flex items-center gap-1.5">
                  {p.perkId && <ClassIcon perkId={p.perkId as PerkId} size={14} color={CLASS_COLORS[p.perkId as PerkId]} />}
                  <span className="text-sm" style={{ color: '#c8b890' }}>{p.name}</span>
                </div>
              </React.Fragment>
            ))}
            {room.players.length < 2 && (
              <span className="text-xs" style={{ color: '#2a3d18' }}>VS [???]</span>
            )}
          </div>

          {/* Meta row */}
          <div className="flex items-center gap-4 text-xs" style={{ color: '#4a5a28' }}>
            <span style={{ color: s.color }}>● {s.label}</span>
            <span>{room.winsRequired === 1 ? '1 РАУНД' : `ЭХН ${room.winsRequired}`}</span>
            <span>{age}М ӨМНӨ</span>
            {room.spectatorIds.length > 0 && (
              <span>{room.spectatorIds.length} АЖИГЛАГЧ</span>
            )}
          </div>
        </div>

        {/* Action */}
        <div className="flex flex-col gap-2 shrink-0 pt-0.5">
          {canJoin && (
            <button onClick={() => onJoin(room.id)} className="btn-gold px-5 py-2 text-sm rounded tracking-wider">
              НЭГДЭХ
            </button>
          )}
          {canSpectate && (
            <button onClick={() => onSpectate(room.id)} className="btn-ghost px-5 py-2 text-xs rounded">
              АЖИГЛАХ
            </button>
          )}
          {!canJoin && !canSpectate && (
            <span className="text-xs px-2" style={{ color: '#2a3d18' }}>[ХААЛТТАЙ]</span>
          )}
        </div>
      </div>
    </div>
  );
};
