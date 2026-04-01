# Technical Design Document

## Overview

**Purpose**: This feature delivers a fully playable browser-based Minesweeper game with multiple difficulty levels, a flagging mechanic, a timer, and a mine counter.

**Users**: Anyone visiting the page who wants to play the classic Minesweeper game; no authentication required.

**Impact**: A self-contained frontend-only application; no backend or database needed.

### Goals
- Implement the complete classic Minesweeper rule set (cascade reveal, chord click, safe first click)
- Support three preset difficulty levels plus a custom mode
- Show real-time timer and mine counter
- Deliver a responsive, keyboard-accessible UI

### Non-Goals
- User accounts, high-score persistence, or leaderboards
- Multiplayer or networked play
- Mobile-native apps (web only)
- Undo/hint mechanics

## Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph Browser
        UI[React UI Layer]
        GH[useGame Hook]
        GL[Game Logic]
        ST[Zustand Store]
    end

    UI --> GH
    GH --> ST
    ST --> GL
    GL --> ST
```

**Architecture rationale**: Pure frontend — all state lives in a single Zustand store. Game logic is isolated in pure functions (no side effects) so it is trivially testable. The React layer only reads state and dispatches actions via the `useGame` hook.

### Technology Stack and Design Decisions

**Frontend**:
- **Selection**: React 18 + TypeScript
- **Rationale**: Component composition suits the cell-grid structure; TypeScript ensures correct cell-state handling
- **Alternatives considered**: Vanilla JS (no component reuse), Vue (less familiar tooling)

**Build Tool**:
- **Selection**: Vite
- **Rationale**: Fast dev-server HMR, minimal config, native ESM
- **Alternatives considered**: CRA (deprecated), Next.js (unnecessary SSR overhead)

**State Management**:
- **Selection**: Zustand
- **Rationale**: Minimal boilerplate, works well with immutable state updates, no context provider wrapping
- **Alternatives considered**: useState (prop-drilling across grid), Redux Toolkit (overkill)

**Styling**:
- **Selection**: CSS Modules
- **Rationale**: Scoped styles, no runtime overhead, compatible with all bundlers
- **Alternatives considered**: Tailwind (verbose for game-specific styles), styled-components (runtime overhead)

**Testing**:
- **Selection**: Vitest + React Testing Library
- **Rationale**: Vitest shares Vite config; RTL tests user behaviour rather than implementation

**Key Design Decisions**:

1. **Decision**: Safe-first-click mine placement (deferred mine placement)
   - **Context**: Classic Minesweeper places mines before the first click, which can cause immediate losses
   - **Selected Approach**: Place mines on the first `leftClick` action, excluding the clicked cell and its 8 neighbours
   - **Rationale**: Matches modern Minesweeper convention; far better first-time user experience
   - **Trade-offs**: Slightly more complex state machine (IDLE → PLAYING) vs guaranteed safe first reveal

2. **Decision**: Flat `Cell[]` array vs `Cell[][]` 2-D array
   - **Context**: Grid can be up to 30×50 = 1500 cells
   - **Selected Approach**: Flat `Cell[]` indexed by `row * cols + col`; helper `getIndex(row, col)` converts coordinates
   - **Rationale**: Single array is easier to map over in React, simpler serialisation, and avoids nested-map patterns
   - **Trade-offs**: Slightly less intuitive coordinate access vs row-indexed 2-D array

3. **Decision**: Chord-click on numbered revealed cells
   - **Context**: Power-users expect chord-click (left-click on a revealed number whose flag count matches its number to bulk-reveal neighbours)
   - **Selected Approach**: Implement chord-click as part of the `leftClick` action handler
   - **Rationale**: Standard Minesweeper feature; significantly speeds up late-game play

## System Flows

### First Click and Mine Placement Flow

```mermaid
sequenceDiagram
    participant Player
    participant UI
    participant Store
    participant Logic

    Player->>UI: Left-click cell (r, c)
    UI->>Store: leftClick(r, c)
    Store->>Logic: placeMines(rows, cols, mineCount, safeCell)
    Logic-->>Store: cells[] with mines + adjacency counts
    Store->>Logic: revealCell(cells, r, c)
    Logic-->>Store: updated cells[]
    Store->>UI: Re-render board
    Store->>Store: start timer
```

### Cascade Reveal Flow

```mermaid
sequenceDiagram
    participant Logic
    Logic->>Logic: revealCell(cells, r, c)
    alt cell is mine
        Logic-->>Store: triggerLoss(cells)
    else cell adjacentMines > 0
        Logic-->>Store: reveal single cell
    else cell adjacentMines == 0
        Logic->>Logic: BFS/flood-fill over neighbours
        Logic-->>Store: reveal all connected empty cells
    end
```

## Components and Interfaces

### Frontend Layer

#### `<App />` Component

**Responsibility**: Root component; renders `<Header>`, `<Board>`, and `<DifficultySelector>`.

#### `<Header />` Component

**Responsibility**: Displays mine counter, reset button (emoji face), and timer.

```typescript
interface HeaderProps {
  mineCount: number;       // remaining unflagged mines
  elapsedSeconds: number;
  gameStatus: GameStatus;
  onReset: () => void;
}
```

#### `<Board />` Component

**Responsibility**: Renders the grid of `<Cell>` components.

```typescript
interface BoardProps {
  cells: Cell[];
  rows: number;
  cols: number;
  onLeftClick: (row: number, col: number) => void;
  onRightClick: (row: number, col: number) => void;
}
```

#### `<Cell />` Component

**Responsibility**: Renders a single cell with correct visual state and event handlers.

```typescript
interface CellProps {
  cell: Cell;
  onLeftClick: () => void;
  onRightClick: () => void;
}
```

Visual states: `unrevealed` | `flagged` | `revealed-empty` | `revealed-number-N` (1–8) | `revealed-mine` | `revealed-wrong-flag`

#### `<DifficultySelector />` Component

**Responsibility**: Radio buttons for Beginner / Intermediate / Expert / Custom; inputs for custom rows, cols, mines.

```typescript
interface DifficultySelectorProps {
  current: DifficultyConfig;
  onChange: (config: DifficultyConfig) => void;
}
```

### State and Data Models

#### Cell

```typescript
type CellState = 'unrevealed' | 'flagged' | 'revealed';

interface Cell {
  row: number;
  col: number;
  isMine: boolean;
  adjacentMines: number;   // 0–8; meaningful only when not mine
  state: CellState;
  isDetonated: boolean;    // true for the mine that ended the game
  isWrongFlag: boolean;    // true for flagged non-mine cells shown on loss
}
```

#### GameStatus

```typescript
type GameStatus = 'idle' | 'playing' | 'won' | 'lost';
```

#### DifficultyConfig

```typescript
interface DifficultyConfig {
  preset: 'beginner' | 'intermediate' | 'expert' | 'custom';
  rows: number;
  cols: number;
  mineCount: number;
}

const PRESETS: Record<string, DifficultyConfig> = {
  beginner:     { preset: 'beginner',     rows: 9,  cols: 9,  mineCount: 10 },
  intermediate: { preset: 'intermediate', rows: 16, cols: 16, mineCount: 40 },
  expert:       { preset: 'expert',       rows: 16, cols: 30, mineCount: 99 },
};
```

#### Zustand Store Shape

```typescript
interface GameStore {
  // State
  cells: Cell[];
  rows: number;
  cols: number;
  mineCount: number;
  status: GameStatus;
  elapsedSeconds: number;
  difficulty: DifficultyConfig;

  // Actions
  newGame: (config?: DifficultyConfig) => void;
  leftClick: (row: number, col: number) => void;
  rightClick: (row: number, col: number) => void;
  setDifficulty: (config: DifficultyConfig) => void;

  // Internal (called by actions)
  _tick: () => void;
}
```

### Pure Game Logic Functions

All functions are stateless and operate on immutable `Cell[]` copies.

```typescript
// Place mines randomly, avoiding safeRow/safeCol and their neighbours
function placeMines(
  rows: number, cols: number, mineCount: number,
  safeRow: number, safeCol: number
): Cell[]

// Compute adjacentMines for every non-mine cell
function computeAdjacency(cells: Cell[], rows: number, cols: number): Cell[]

// BFS flood-fill reveal; returns new cells array
function revealFrom(cells: Cell[], rows: number, cols: number,
                    row: number, col: number): Cell[]

// Chord-click: reveal all non-flagged neighbours of a numbered cell
function chordReveal(cells: Cell[], rows: number, cols: number,
                     row: number, col: number): Cell[]

// Check win condition: all non-mine cells revealed
function checkWin(cells: Cell[]): boolean

// Reveal all mines and mark wrong flags for loss display
function revealAllMines(cells: Cell[], detonatedIndex: number): Cell[]
```

## Data Models

### Domain Model

**Core Concepts**:
- **Board**: immutable configuration (rows × cols, mineCount)
- **Cell**: the fundamental game entity with position, mine status, adjacency, and UI state
- **GameSession**: tracks status, timer, and the current cell array

**Business Rules & Invariants**:
- Mine count < rows × cols
- Mines placed only after the first left-click
- A flagged cell cannot be directly revealed (only chord or unflag first)
- Timer starts on first left-click; stops on win or loss
- Mine counter = mineCount − flaggedCellCount (can be negative)

## Error Handling

### Error Categories

**User Input Errors (Custom Mode)**:
- rows or cols outside 1–50 range → inline validation message, disable Start button
- mineCount ≥ rows × cols → "Mine count must be less than total cells"

**Runtime Errors**:
- Random mine placement loop guard: maximum iterations = rows × cols × 10 before fallback to sequential fill (should never be reached in practice)

## Testing Strategy

### Unit Tests (Vitest)
- `placeMines`: correct count, no mine at safe cell or its 8 neighbours, all positions within bounds
- `computeAdjacency`: correct counts for corner / edge / interior cells
- `revealFrom`: flood-fill stops at numbered cells; does not cross mines
- `chordReveal`: only triggers when flagged-neighbour count matches cell number
- `checkWin`: returns true only when every non-mine cell is revealed
- `revealAllMines`: marks detonated cell, marks wrong flags, reveals all mines

### Component Tests (React Testing Library)
- `<Cell />`: correct ARIA labels and CSS classes for each visual state
- `<Header />`: mine counter and timer render with correct values; reset button click fires `onReset`
- `<Board />`: right-click dispatches `onRightClick`, not `onLeftClick`

### Integration Tests
- Full game: first click → board initialised → cells reveal → win state reached
- Loss scenario: clicking a mine → all mines revealed, interactions disabled
- Flag toggle: right-click → flagged; right-click again → unrevealed; mine counter decrements/increments

### Accessibility
- Each cell has an `aria-label` describing its state (e.g., "Row 3 Column 5: flagged")
- Board is navigable via keyboard (arrow keys + Enter/Space to interact)
- Color is never the sole indicator (numbers also differ by font weight/icon)
