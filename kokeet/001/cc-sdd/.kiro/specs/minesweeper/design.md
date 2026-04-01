# Technical Design Document

## Overview

**Purpose**: Deliver a fully client-side, browser-based Minesweeper game that is immediately playable without installation, authentication, or a backend service.

**Users**: Casual and experienced Minesweeper players on desktop and mobile browsers who want a clean, fast implementation with personal best-time tracking.

**Impact**: Establishes a self-contained frontend application demonstrating pure game-logic architecture in React + TypeScript, serving as a reference implementation for the thesis automation experiment.

### Goals
- Implement all classic Minesweeper mechanics faithfully (reveal, flag, chord, flood-fill)
- Guarantee first-click safety on every game
- Persist personal best times in localStorage with no backend
- Deliver a responsive UI playable on 320 px mobile screens up to 4 K desktop

### Non-Goals
- Multiplayer or online leaderboards
- Custom board dimensions beyond the three standard difficulties
- Animated tile sprites or sound effects
- Server-side logic or user accounts

---

## Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph Browser
        UI[React UI Layer]
        GH[useGame Hook]
        ENG[Game Engine - pure functions]
        LS[localStorage]
    end

    UI -->|dispatch actions| GH
    GH -->|calls| ENG
    GH -->|reads/writes| LS
    ENG -->|returns new state| GH
    GH -->|provides state| UI
```

The application is entirely client-side. There is no API layer. All state lives in a single React custom hook (`useGame`) which delegates computation to a stateless Game Engine module of pure TypeScript functions. The hook also manages localStorage reads and writes for best times.

### Technology Stack and Design Decisions

**Framework**:
- **Selection**: React 18 + TypeScript (Vite)
- **Rationale**: Component model maps naturally to a cell grid; TypeScript enforces game-state invariants at compile time; Vite gives fast HMR during development
- **Alternatives considered**: Vanilla JS (no component reuse), Vue 3 (smaller ecosystem for this team)

**State Management**:
- **Selection**: `useReducer` inside a custom `useGame` hook (no external library)
- **Rationale**: Game state transitions are well-defined and enumerable — a reducer is the ideal fit without the overhead of Zustand/Redux
- **Alternatives considered**: Zustand (unnecessary for a single-component state tree), useState (too many separate pieces of state)

**Styling**:
- **Selection**: CSS Modules + CSS custom properties
- **Rationale**: Zero runtime cost, scoped class names prevent leakage, variables enable theming (light/dark)
- **Alternatives considered**: Tailwind CSS (utility classes clutter JSX for a game grid), styled-components (runtime overhead)

**Persistence**:
- **Selection**: `localStorage` (raw JSON)
- **Rationale**: No external dependency, sufficient for a single-player record; survives page refreshes
- **Alternatives considered**: IndexedDB (overkill for five scalar values), cookies (not needed here)

**Key Design Decisions**:

1. **Decision**: Mines placed lazily on first click rather than eagerly at board creation
   - **Context**: First-click safety requirement means we cannot place mines until we know the safe cell
   - **Alternatives**: Place mines eagerly and swap if first click hits a mine; generate mine-free first-click zone
   - **Selected Approach**: Create the board with empty cells; on first click, run `placeMines(board, firstCellIndex)` which excludes that index (and optionally its neighbours)
   - **Rationale**: Single code path for mine placement; avoids two-phase board initialisation
   - **Trade-offs**: Board is not "fully initialised" until first click, but the UI hides this detail

2. **Decision**: Immutable state snapshots returned by pure engine functions
   - **Context**: Minesweeper state transitions are frequent (flood-fill can touch hundreds of cells at once)
   - **Alternatives**: Mutable board array mutated in place
   - **Selected Approach**: Engine functions accept and return plain objects/arrays; React's reconciler batches DOM updates
   - **Rationale**: Easier to test, debug, and reason about; no accidental shared-reference bugs
   - **Trade-offs**: Slight GC pressure on large boards vs correctness and testability

3. **Decision**: Chord reveal triggered by left-click on a revealed numbered cell
   - **Context**: Classic Minesweeper chord mechanic; some implementations use middle-click or double-click
   - **Alternatives**: Middle-click chord, separate chord button, no chord support
   - **Selected Approach**: Left-click on already-revealed numbered cell checks flag count and chords if matched
   - **Rationale**: Works on touch devices (no middle button); familiar to most players
   - **Trade-offs**: Slight overlap with "click to reveal" gesture — mitigated by checking `cell.revealed` first

---

## System Flows

### Game Initialisation Flow

```mermaid
sequenceDiagram
    participant Player
    participant UI
    participant useGame
    participant Engine

    Player->>UI: Select difficulty
    UI->>useGame: dispatch(INIT, difficulty)
    useGame->>Engine: createEmptyBoard(rows, cols)
    Engine-->>useGame: board (no mines yet)
    useGame-->>UI: state { phase: WAITING, board }
    UI-->>Player: Render blank board
```

### First Click and Mine Placement Flow

```mermaid
sequenceDiagram
    participant Player
    participant UI
    participant useGame
    participant Engine
    participant localStorage

    Player->>UI: Left-click cell (r, c)
    UI->>useGame: dispatch(REVEAL, {r, c})
    useGame->>Engine: placeMines(board, safeIndex, mineCount)
    Engine-->>useGame: board with mines placed
    useGame->>Engine: revealCell(board, r, c)
    Engine-->>useGame: updated board (flood-fill applied)
    useGame->>useGame: start timer
    useGame-->>UI: state { phase: PLAYING, board }
    UI-->>Player: Render revealed cells
```

### Win Condition Flow

```mermaid
sequenceDiagram
    participant Player
    participant UI
    participant useGame
    participant Engine
    participant localStorage

    Player->>UI: Left-click last safe cell
    UI->>useGame: dispatch(REVEAL, {r, c})
    useGame->>Engine: revealCell(board, r, c)
    Engine-->>useGame: board
    useGame->>Engine: checkWin(board)
    Engine-->>useGame: true
    useGame->>useGame: stop timer
    useGame->>Engine: flagAllMines(board)
    Engine-->>useGame: board with all mines flagged
    useGame->>localStorage: updateBestTime(difficulty, elapsed)
    useGame-->>UI: state { phase: WON, elapsed }
    UI-->>Player: Show win overlay
```

---

## Components and Interfaces

### React Component Tree

```
App
├── Header
│   ├── MineCounter
│   └── Timer
├── DifficultySelector
├── Board
│   └── Cell (×n)
└── GameOverlay (conditional — WIN or LOSE)
```

### App Component

**Responsibility**: Top-level shell; renders `useGame` state into child components; holds no game logic.

### useGame Hook

**Responsibility**: Single source of truth for all game state. Wraps `useReducer`, manages the interval for the timer, and calls localStorage helpers.

**State Shape**:
```typescript
type CellState = 'hidden' | 'revealed' | 'flagged' | 'question';
type GamePhase = 'idle' | 'waiting' | 'playing' | 'won' | 'lost';

interface Cell {
  row: number;
  col: number;
  isMine: boolean;
  adjacentMines: number;
  state: CellState;
}

interface GameState {
  phase: GamePhase;
  difficulty: Difficulty;
  board: Cell[][];
  elapsed: number;       // seconds
  minesRemaining: number;
}
```

**Actions**:
```typescript
type Action =
  | { type: 'INIT'; difficulty: Difficulty }
  | { type: 'REVEAL'; row: number; col: number }
  | { type: 'TOGGLE_FLAG'; row: number; col: number }
  | { type: 'TICK' }
  | { type: 'RESTART' };
```

**Hook Interface**:
```typescript
interface UseGameReturn {
  state: GameState;
  bestTimes: Record<Difficulty, number | null>;
  reveal: (row: number, col: number) => void;
  toggleFlag: (row: number, col: number) => void;
  restart: () => void;
  setDifficulty: (d: Difficulty) => void;
  resetBestTimes: () => void;
}
```

### Game Engine (pure functions)

**File**: `src/engine/gameEngine.ts`

```typescript
export function createEmptyBoard(rows: number, cols: number): Cell[][];

export function placeMines(
  board: Cell[][],
  safeIndex: number,
  mineCount: number
): Cell[][];

export function computeAdjacentCounts(board: Cell[][]): Cell[][];

export function revealCell(board: Cell[][], row: number, col: number): Cell[][];

export function toggleFlag(board: Cell[][], row: number, col: number): Cell[][];

export function chordReveal(board: Cell[][], row: number, col: number): Cell[][];

export function checkWin(board: Cell[][]): boolean;

export function flagAllMines(board: Cell[][]): Cell[][];

export function revealAllMines(board: Cell[][], triggeredRow: number, triggeredCol: number): Cell[][];
```

### Difficulty Configuration

```typescript
export type Difficulty = 'easy' | 'medium' | 'expert';

export const DIFFICULTY_CONFIG: Record<Difficulty, { rows: number; cols: number; mines: number }> = {
  easy:   { rows: 9,  cols: 9,  mines: 10 },
  medium: { rows: 16, cols: 16, mines: 40 },
  expert: { rows: 16, cols: 30, mines: 99 },
};
```

### localStorage Helper

**File**: `src/storage/bestTimes.ts`

```typescript
const STORAGE_KEY = 'minesweeper_best_times';

export function loadBestTimes(): Record<Difficulty, number | null>;
export function saveBestTime(difficulty: Difficulty, seconds: number): void;
export function clearBestTimes(): void;
```

---

## Data Models

### Cell

| Field | Type | Description |
|---|---|---|
| `row` | `number` | Zero-based row index |
| `col` | `number` | Zero-based column index |
| `isMine` | `boolean` | True when cell contains a mine |
| `adjacentMines` | `number` | Count of mines in the 8 neighbours (0–8) |
| `state` | `CellState` | Current visibility/marker state |

### Stored Best Times (localStorage)

```json
{
  "easy": 42,
  "medium": 187,
  "expert": null
}
```

---

## Error Handling

### Strategy
No network calls → no async errors. Handle only programmer errors (invalid indices) with guard clauses that silently no-op, keeping the game stable.

| Scenario | Response |
|---|---|
| Click outside board bounds | Ignore (guard clause in `reveal`) |
| Flag placed when `minesRemaining` already at 0 | Still allow (counter goes negative — classic behaviour) |
| localStorage unavailable (private mode) | Catch `SecurityError`; best times silently disabled |
| Corrupted localStorage data | `JSON.parse` inside try/catch; return `null` values |

---

## Testing Strategy

### Unit Tests (Vitest)
- `createEmptyBoard` — correct dimensions, all cells hidden
- `placeMines` — correct mine count, safe index excluded, uniform distribution smoke test
- `computeAdjacentCounts` — spot-checks for corner, edge, and centre cells
- `revealCell` flood-fill — confirm all zeros expand correctly, numbered cells stop expansion
- `checkWin` — true only when every non-mine cell is revealed
- `toggleFlag` — cycles none → flag → question → none, increments/decrements counter
- `chordReveal` — reveals neighbours when flag count matches, no-op otherwise

### Integration Tests (Vitest + React Testing Library)
- Full game flow: init → first click → reveal to win
- Lose path: reveal a mine
- Flag cycle via right-click
- Best time saved and displayed after win
- Timer starts on first click, stops on game end

### E2E Tests (Playwright)
- Easy difficulty: complete a game from start to win overlay
- Expert difficulty: verify 16×30 board renders without horizontal scroll on 1280 px viewport
- Mobile (375 px): full game playable via touch events
- Best time persists across page reload
