# Implementation Plan: Minesweeper Game

**Branch**: `001-minesweeper` | **Date**: 2026-03-27 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-minesweeper/spec.md`

## Summary

Build a browser-based classic Minesweeper game using pure TypeScript (no UI framework),
compiled with `tsc` and served as static HTML/CSS/JS. All game logic is implemented
client-side with no backend. Testing uses Vitest with jsdom. Persistent best times use
the native `localStorage` API.

## Technical Context

**Language/Version**: TypeScript 5.x
**Primary Dependencies**: Vitest (test runner), @vitest/coverage-v8 (coverage) — no runtime dependencies
**Storage**: Browser `localStorage` (with try/catch fallback per FR-013)
**Testing**: Vitest + jsdom
**Target Platform**: Modern desktop browser (Chrome 120+, Firefox 120+, Safari 17+, Edge 120+)
**Project Type**: Single web project (static HTML + compiled TypeScript)
**Performance Goals**: Board renders in <1 second; flood-fill on Expert board completes in <100ms
**Constraints**: No external UI frameworks; no network requests; fully offline-capable
**Scale/Scope**: Single-player local game; one active game session at a time

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Status |
|-----------|-------|--------|
| I. Simplicity ⚑ | No UI framework; one build tool (`tsc`); one test runner (Vitest); no helpers for one-time use | ✅ Pass |
| II. Correctness ⚑ | Seeded mulberry32 PRNG for tests; TDD (tests written before impl); flood-fill deterministic | ✅ Pass |
| III. Playability | All cell states visually distinct; timer + counter always visible; hover/focus states on all interactive elements | ✅ Pass |

**Post-design re-check**: All three principles remain satisfied after Phase 1 design.
No complexity budget violations. No elevated constraint relaxations required.

## Project Structure

### Documentation (this feature)

```text
specs/001-minesweeper/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/
│   └── interfaces.ts    # TypeScript interface contracts
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (repository root)

```text
public/
├── index.html           # Game entry point
└── style.css            # All styles (grid, cells, overlays, header)

src/
├── models/
│   ├── cell.ts          # Cell interface + CellState helper
│   ├── board.ts         # Board interface
│   ├── game.ts          # Game interface + GameState type
│   ├── preset.ts        # DifficultyPreset constants (Beginner/Intermediate/Expert)
│   └── best-time.ts     # BestTime interface
├── services/
│   ├── board-service.ts    # Mine placement, flood-fill, chord, win detection
│   ├── game-service.ts     # Game lifecycle (newGame, handleReveal, etc.)
│   └── storage-service.ts  # localStorage read/write with fallback
├── ui/
│   ├── renderer.ts      # DOM rendering: board grid, header, win/loss overlays
│   └── events.ts        # Click/right-click/middle-click event binding
└── main.ts              # Entry point: wires everything together

tests/
├── unit/
│   ├── board-service.test.ts   # Mine placement, flood-fill, chord, win logic
│   ├── game-service.test.ts    # Lifecycle transitions, first-click safety
│   └── storage-service.test.ts # Read/write/fallback behaviour
└── integration/
    └── game-flow.test.ts       # Full user journeys (US1–US4)

tsconfig.json
package.json
.eslintrc.json
vitest.config.ts
```

**Structure Decision**: Single web project (Option 1 variant). No backend. The `public/`
directory holds the static assets served to the browser; `src/` holds all TypeScript
source compiled to `public/js/`. Tests run in Node via Vitest.

## Architecture Decisions

### Layer Separation

```
UI (renderer + events)
      │  calls
      ▼
GameService  ──uses──►  BoardService
      │
      └──uses──► StorageService
```

- **BoardService**: Pure functions with no DOM or browser API access. Fully unit-testable.
- **GameService**: Orchestrates BoardService + StorageService; owns `Game` state mutations.
- **StorageService**: Thin localStorage wrapper; accepts a storage mock in tests.
- **UI layer**: Reads `Game` state and renders; delegates all user actions to `GameService`.

### First-Click Safety

`GameService.handleFirstClick` calls `BoardService.placeMines(board, [firstCell])`,
passing the clicked cell as a safe cell. Mine placement uses Fisher-Yates shuffle on
all cells except safe cells, then picks the first `mineCount` elements.

### Flood-Fill Algorithm

Iterative BFS (queue-based) to avoid call-stack overflow on large boards. Starting
from the revealed zero-count cell, enqueue all 8 neighbours; dequeue and reveal each
unrevealed, unflagged neighbour; if its `adjacentMines` is also 0, enqueue its
neighbours. Stop when queue is empty.

### Seeded PRNG

Inline `mulberry32` function in `board-service.ts`. Tests pass a fixed seed; production
code passes `Date.now()`. The function signature is `prng(seed?: number): () => number`.

### Timer

A `setInterval` (100ms tick) is started by the UI layer when the game transitions to
`active`. On each tick, `gameService.tick(game)` updates `game.elapsedMs`. The interval
is cleared when state transitions to `won` or `lost`.

## Complexity Tracking

> No constitution violations — this section is intentionally empty.
