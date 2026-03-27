import React from 'react';
import { useGameStore } from './store/gameStore';
import { useSocketEvents } from './hooks/useSocketEvents';
import { Landing } from './pages/Landing';
import { Lobby } from './pages/Lobby';
import { Room } from './pages/Room';
import { PerkSelect } from './pages/PerkSelect';
import { Game } from './pages/Game';
import { PostGame } from './pages/PostGame';
import { Spectate } from './pages/Spectate';
import { Toast } from './components/Toast';

export default function App() {
  useSocketEvents();
  const screen = useGameStore(s => s.screen);
  const errorMsg = useGameStore(s => s.errorMsg);

  const pageMap: Record<string, React.ReactNode> = {
    landing:    <Landing />,
    lobby:      <Lobby />,
    room:       <Room />,
    perk_select:<PerkSelect />,
    game:       <Game />,
    post_game:  <PostGame />,
    spectate:   <Spectate />,
  };

  return (
    <div className="relative min-h-screen">
      {/* Ambient background */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background: `#0d1208`,
        }}
      />

      {/* Page */}
      <div className="relative z-10 page-enter" key={screen}>
        {pageMap[screen] ?? <Landing />}
      </div>

      {/* Global toast */}
      {errorMsg && <Toast message={errorMsg} />}
    </div>
  );
}
