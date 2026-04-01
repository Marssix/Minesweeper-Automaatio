# Quickstart: Minesweeper Game

**Branch**: `001-minesweeper` | **Date**: 2026-03-27

## Prerequisites

- Node.js 20+ (for build tools and tests)
- npm 10+

## Setup

```bash
npm install
```

## Development

```bash
# Compile TypeScript and watch for changes
npm run dev

# Then open public/index.html in a browser
# (or: npx serve public/ for a local HTTP server)
```

## Running Tests

```bash
npm test           # run all tests once
npm run test:watch # watch mode
npm run coverage   # with coverage report
```

All tests must pass before committing.

## Build for Production

```bash
npm run build
# Output: public/ (index.html + style.css + compiled JS)
```

Open `public/index.html` directly in a browser — no server required.

## Linting

```bash
npm run lint       # ESLint + TypeScript type-check
```

## Project Structure

```
public/
├── index.html          # Entry point
└── style.css           # All game styles

src/
├── models/
│   ├── cell.ts         # Cell type and helpers
│   ├── board.ts        # Board type
│   ├── game.ts         # Game type + GameState enum
│   ├── preset.ts       # DifficultyPreset constants
│   └── best-time.ts    # BestTime type
├── services/
│   ├── board-service.ts   # Pure game logic (mine placement, flood-fill)
│   ├── game-service.ts    # Session lifecycle
│   └── storage-service.ts # localStorage persistence
├── ui/
│   ├── renderer.ts     # DOM rendering (board, header, overlays)
│   └── events.ts       # Event binding (click, right-click, chord)
└── main.ts             # Entry point — wires services + UI

tests/
├── unit/
│   ├── board-service.test.ts
│   ├── game-service.test.ts
│   └── storage-service.test.ts
└── integration/
    └── game-flow.test.ts   # Full game journey tests
```

## Validation Checklist

After implementation, verify the following manually before marking the feature done:

- [ ] Open `public/index.html` — board renders for Beginner preset
- [ ] First click is never a mine — click a cell 20 times across fresh games
- [ ] Flood-fill opens a region on a zero-count first click
- [ ] Flag placement decrements the mine counter; removal increments it
- [ ] Win overlay appears when all safe cells are revealed
- [ ] Loss overlay appears when a mine is clicked; all mines are shown
- [ ] Changing difficulty resets the board immediately
- [ ] Custom 5×5 board with 10 mines shows error; 5×5 with 5 mines works
- [ ] Chord-click on a "2" cell with 2 adjacent flags reveals all unflagged neighbours
- [ ] Win a Beginner game; reload the page; best time is shown in the panel
