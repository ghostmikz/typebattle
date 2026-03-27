# TypeBattle

A real-time multiplayer typing battle game where players compete by typing words as fast and accurately as possible.

## Tech Stack

**Client**
- React 18 + TypeScript
- Vite
- Tailwind CSS
- Framer Motion
- Zustand (state management)
- Socket.IO Client

**Server**
- Node.js + TypeScript
- Express
- Socket.IO

## Project Structure

```
typebattle/
├── client/               # React frontend
│   └── src/
│       ├── components/   # UI components
│       ├── pages/        # Route pages
│       ├── hooks/        # Custom React hooks
│       ├── store/        # Zustand state
│       ├── socket.ts     # Socket.IO client setup
│       └── sounds.ts     # Sound effects
├── server/               # Express backend
│   └── src/
│       ├── index.ts      # Entry point
│       ├── gameLogic.ts  # Core game logic
│       ├── roomManager.ts# Room management
│       ├── perks.ts      # Perks system
│       └── words.ts      # Word bank
├── package.json          # Root scripts
└── README.md
```

## Getting Started

### Prerequisites
- Node.js v18+
- npm

### Install dependencies

```bash
npm run install:all
```

### Run in development

```bash
npm run dev
```

This starts both the client and server concurrently.

- Client: `http://localhost:5173`
- Server: `http://localhost:3000`

### Build for production

```bash
npm run build
```
