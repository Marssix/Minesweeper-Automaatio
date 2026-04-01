# Design Document — Minesweeper

---

## Overview

This feature delivers a fully playable, browser-based Minesweeper game to end-users. It requires no installation, no build tooling, and no external dependencies — the deliverable is three plain files (`index.html`, `style.css`, `game.js`).

Players interact with a grid of cells, revealing safe tiles and flagging suspected mines. A mine counter and elapsed timer are displayed throughout gameplay. Three preset difficulty levels control grid size and mine density.

**Users**: Any web browser user who wants to play Minesweeper.
**Impact**: Greenfield feature; no existing system is modified.

### Goals
- Implement all seven requirement groups (board init, reveal, lose condition, flagging, win condition, timer, restart).
- Keep the codebase dependency-free and runnable by opening `index.html` in any modern browser.
- Maintain clear MVC separation so game logic can be unit-tested independently of the DOM.

### Non-Goals
- High-score persistence or server-side storage.
- Multiplayer or real-time features.
- Mobile-specific touch optimisation (basic pointer events are sufficient).
- Keyboard-only accessibility (out of scope for v1).

---

## Architecture

### Architecture Pattern & Boundary Map

MVC pattern with three modules in `game.js`: `GameState` (Model), `GameController` (Controller), `BoardRenderer` / `UIController` (View layer). All modules live in one file to avoid a module bundler; they communicate through direct method calls.

```mermaid
graph TB
    User[Browser User]
    HTML[index.html]
    CSS[style.css]
    JS[game.js]

    subgraph View
        BoardRenderer[BoardRenderer]
        UIController[UIController]
    end

    subgraph Controller
        GameController[GameController]
    end

    subgraph Model
        GameState[GameState]
    end

    User -->|click / right-click| HTML
    HTML --> JS
    CSS --> HTML
    JS --> BoardRenderer
    JS --> UIController
    BoardRenderer -->|DOM events| GameController
    UIController -->|DOM events| GameController
    GameController --> GameState
    GameState --> GameController
    GameController --> BoardRenderer
    GameController --> UIController
```

**Key decisions**:
- Mines are placed lazily on the first reveal (see `research.md` — Deferred mine placement).
- Flood-fill uses iterative BFS to avoid stack overflow (see `research.md` — Iterative BFS).
- File structure: three separate files (`index.html`, `style.css`, `game.js`).

### Technology Stack

| Layer | Choice / Version | Role in Feature | Notes |
|-------|-----------------|-----------------|-------|
| Frontend | HTML5 / CSS3 / ES2020 JS | Entire application | No transpilation needed |
| Runtime | Any modern browser (Chrome 90+, Firefox 88+, Safari 14+) | Execution environment | No polyfills required |
| Data / Storage | In-memory JS objects | Game state | No persistence in v1 |
| Build / Tooling | None | — | Files served directly from filesystem or static host |

---

## System Flows

### Game Lifecycle State Machine

```mermaid
stateDiagram-v2
    [*] --> Idle : page load
    Idle --> Ready : difficulty selected or reset
    Ready --> Playing : first cell clicked
    Playing --> Playing : cell revealed or flagged
    Playing --> Lost : mine revealed
    Playing --> Won : all safe cells revealed
    Lost --> Ready : reset clicked
    Won --> Ready : reset clicked
```

### First-Click Mine Placement Sequence

```mermaid
sequenceDiagram
    participant U as User
    participant GC as GameController
    participant GS as GameState
    participant BR as BoardRenderer

    U->>GC: leftClick(row, col)
    GC->>GS: isMinesPlaced()
    GS-->>GC: false
    GC->>GS: placeMines(row, col)
    GS-->>GC: board updated
    GC->>GS: startTimer()
    GC->>GS: revealCell(row, col)
    GS-->>GC: updatedCells[]
    GC->>BR: renderCells(updatedCells)
```

---

## Requirements Traceability

| Requirement | Summary | Components | Interfaces | Flows |
|-------------|---------|------------|------------|-------|
| 1.1–1.3 | Difficulty levels & grid init | GameState, UIController | `setDifficulty`, `initBoard` | Game Lifecycle |
| 1.4 | First-click safety | GameController, GameState | `placeMines(excludeRow, excludeCol)` | First-Click Sequence |
| 1.5 | Hide mine positions | GameState | `CellView` excludes `isMine` flag | — |
| 2.1–2.5 | Cell reveal mechanic | GameController, GameState, BoardRenderer | `revealCell`, `renderCells` | — |
| 3.1–3.5 | Mine detonation / loss | GameController, GameState, BoardRenderer | `triggerLoss`, `revealAllMines` | Game Lifecycle |
| 4.1–4.5 | Flagging mechanic | GameController, GameState, UIController | `toggleFlag`, `updateMineCounter` | — |
| 5.1–5.5 | Win condition | GameController, GameState, UIController | `checkWin`, `triggerWin` | Game Lifecycle |
| 6.1–6.5 | Timer | GameState, UIController | `startTimer`, `stopTimer`, `resetTimer` | — |
| 7.1–7.5 | New game / restart | GameController, GameState, BoardRenderer, UIController | `resetGame` | Game Lifecycle |

---

## Components and Interfaces

### Component Summary

| Component | Domain/Layer | Intent | Req Coverage | Key Dependencies (P0/P1) | Contracts |
|-----------|-------------|--------|-------------|--------------------------|-----------|
| GameState | Model | Holds all mutable game data | 1–7 | — | State |
| GameController | Controller | Orchestrates logic and wires events | 1–7 | GameState (P0) | Service |
| BoardRenderer | View | Renders grid cells to DOM | 1.3, 2, 3 | GameController (P0) | Service |
| UIController | View | Renders HUD (counter, timer, controls) | 1.1, 4.5, 5, 6, 7 | GameController (P0) | Service |

---

### Model Layer

#### GameState

| Field | Detail |
|-------|--------|
| Intent | Owns all game data: board grid, mine positions, cell states, game phase, timer value |
| Requirements | 1.1, 1.2, 1.3, 1.4, 1.5, 2.1–2.5, 3.1–3.5, 4.1–4.5, 5.1–5.5, 6.1–6.5, 7.1–7.5 |

**Responsibilities & Constraints**
- Single source of truth for all game data; no DOM interaction.
- Mines are not placed until `placeMines()` is called (first-click safety invariant).
- `CellView` returned to callers omits `isMine` during active play; includes it after game end.

**Dependencies**
- None (pure data module).

**Contracts**: State [x]

##### State Management

```javascript
// Cell state (internal)
{
  isMine: boolean,
  isRevealed: boolean,
  isFlagged: boolean,
  adjacentMines: number   // 0–8
}

// CellView (public read — isMine hidden during play)
{
  row: number,
  col: number,
  isRevealed: boolean,
  isFlagged: boolean,
  adjacentMines: number,  // meaningful only when isRevealed === true
  isDetonated: boolean    // true for the mine that triggered loss
}

// GamePhase enum
'idle' | 'ready' | 'playing' | 'won' | 'lost'

// Difficulty config
{ rows: number, cols: number, mines: number }

DIFFICULTIES = {
  beginner:     { rows: 9,  cols: 9,  mines: 10 },
  intermediate: { rows: 16, cols: 16, mines: 40 },
  expert:       { rows: 16, cols: 30, mines: 99 }
}
```

- Persistence: in-memory only.
- Concurrency: single-threaded JS; no locking needed.
- Timer state: `intervalId`, `elapsedSeconds` stored here; actual `setInterval` managed via `startTimer`/`stopTimer` methods.

**Implementation Notes**
- Risks: `intervalId` leak if `stopTimer` not called before `resetGame`; guard with `if (this.intervalId) clearInterval(this.intervalId)`.

---

### Controller Layer

#### GameController

| Field | Detail |
|-------|--------|
| Intent | Handles DOM events, enforces game rules, coordinates Model ↔ View |
| Requirements | 1.2, 1.4, 2.1–2.5, 3.1–3.5, 4.1–4.5, 5.1–5.5, 6.1–6.5, 7.1–7.5 |

**Responsibilities & Constraints**
- Translates raw DOM events (click, contextmenu, button click) into game actions.
- Enforces guards: no action on revealed cells, no action in `won`/`lost` phase.
- Triggers mine placement on first reveal (delegates to `GameState.placeMines`).
- Runs flood-fill BFS for zero-count cells.

**Dependencies**
- Outbound: `GameState` — all state reads/writes (P0)
- Outbound: `BoardRenderer` — cell re-renders after state changes (P0)
- Outbound: `UIController` — HUD updates (P1)

**Contracts**: Service [x]

##### Service Interface

```javascript
class GameController {
  constructor(gameState, boardRenderer, uiController) {}

  // Called by UIController when difficulty dropdown changes
  setDifficulty(level: 'beginner' | 'intermediate' | 'expert'): void

  // Called by UIController reset button
  resetGame(): void

  // Called by BoardRenderer on left-click
  handleCellClick(row: number, col: number): void

  // Called by BoardRenderer on right-click (contextmenu)
  handleCellRightClick(row: number, col: number): void
}
```

- `handleCellClick` guards: phase must be `ready` or `playing`; cell must not be flagged or already revealed.
- `handleCellRightClick` guards: phase must be `ready` or `playing`; cell must not be revealed.
- Flood-fill: iterative BFS — see `research.md`.

**Implementation Notes**
- Integration: attach event listeners in `BoardRenderer.renderBoard`; pass controller callbacks.
- Risks: right-click default menu — `event.preventDefault()` required in `contextmenu` listener.

---

### View Layer

#### BoardRenderer

| Field | Detail |
|-------|--------|
| Intent | Renders the cell grid into a `<table>` and wires cell-level DOM events |
| Requirements | 1.3, 2.1–2.5, 3.2, 3.3 |

**Responsibilities & Constraints**
- Produces the grid DOM on `renderBoard`; updates individual cells on `renderCells`.
- Applies CSS classes based on `CellView` state (`revealed`, `flagged`, `mine`, `detonated`, `count-N`).
- Delegates all interaction handling to `GameController` callbacks.

**Dependencies**
- Inbound: `GameController` — provides callbacks and calls render methods (P0)
- Outbound: DOM — writes to `#board` element

**Contracts**: Service [x]

##### Service Interface

```javascript
class BoardRenderer {
  constructor(boardElement, onCellClick, onCellRightClick) {}

  // Full re-render of the grid (called on reset/init)
  renderBoard(cellViews: CellView[][]): void

  // Partial update — re-render only the listed cells
  renderCells(cells: CellView[]): void
}
```

**Implementation Notes**
- Use CSS classes for cell state; avoid inline styles.
- Risks: full `renderBoard` on every click is O(rows × cols); use `renderCells` for incremental updates.

---

#### UIController

| Field | Detail |
|-------|--------|
| Intent | Renders HUD: mine counter, timer display, difficulty selector, reset button |
| Requirements | 1.1, 1.2, 4.5, 5.3, 6.1–6.5, 7.1–7.5 |

**Responsibilities & Constraints**
- Reads difficulty selection and passes to `GameController.setDifficulty`.
- Subscribes to `GameState` timer ticks (via callback) to update the timer display.
- Updates mine counter on flagging events.

**Dependencies**
- Inbound: `GameController` — wired via constructor callbacks
- Outbound: DOM — writes to `#mine-counter`, `#timer`, `#reset-btn`, `#difficulty-select`

**Contracts**: Service [x]

##### Service Interface

```javascript
class UIController {
  constructor(elements, onReset, onDifficultyChange) {}

  updateMineCounter(count: number): void
  updateTimer(seconds: number): void
  showWinMessage(): void
  showLossMessage(): void
  hideMessage(): void
}
```

**Implementation Notes**
- Mine counter may go negative if the player places more flags than there are mines — this is standard Minesweeper behaviour; display the raw value without clamping.

---

## Data Models

### Domain Model

Core entities and their relationships:

```mermaid
erDiagram
    GAME_STATE {
        string phase
        int elapsedSeconds
        int flagCount
        Difficulty difficulty
    }
    CELL {
        int row
        int col
        bool isMine
        bool isRevealed
        bool isFlagged
        int adjacentMines
    }
    DIFFICULTY {
        string level
        int rows
        int cols
        int mines
    }
    GAME_STATE ||--o{ CELL : contains
    GAME_STATE ||--|| DIFFICULTY : uses
```

**Invariants**:
- `mines.length === difficulty.mines` after `placeMines` is called.
- A cell cannot be both `isRevealed` and `isFlagged`.
- `flagCount` equals the number of cells where `isFlagged === true`.
- Phase transitions are one-way: `idle → ready → playing → (won | lost) → ready`.

### Logical Data Model

All data lives in JavaScript objects in memory:
- `GameState._board`: 2D array `Cell[rows][cols]`
- `GameState._phase`: string enum
- `GameState._difficulty`: `Difficulty` object
- No serialisation or persistence in v1.

---

## Error Handling

### Error Strategy

All errors are predictable game-state violations. No network calls exist; no async errors are possible.

### Error Categories and Responses

**User Errors (guard violations)**:
- Click on revealed cell → `handleCellClick` returns early; no error thrown.
- Click during `won`/`lost` phase → guard check at top of handlers; silent no-op.
- Flag when `isFlagged` and cell is revealed → unreachable by design.

**Implementation Errors**:
- `placeMines` called twice → guard: `if (this._minesPlaced) return;`
- `startTimer` called while timer already running → guard: `if (this.intervalId) clearInterval(this.intervalId);`

### Monitoring
No production monitoring for v1. Browser `console.error` is acceptable for unexpected states during development.

---

## Testing Strategy

### Unit Tests (game.js logic, no DOM)
1. `GameState.placeMines` — mines not placed in excluded zone (centre and 8 neighbours).
2. `GameState.placeMines` — correct total mine count after placement.
3. `GameState.revealCell` — cascade stops at numbered cells; does not reveal flagged cells.
4. `GameController.handleCellClick` — no-op when phase is `won` or `lost`.
5. `GameController.handleCellRightClick` — counter decrements on flag, increments on unflag.

### Integration Tests (DOM interactions)
1. Clicking a mine ends game and reveals all mines in the DOM.
2. Revealing all non-mine cells transitions to win state and stops timer.
3. Reset button restores board, counter, and timer to initial values.

### Manual E2E Tests
1. Play a full Beginner game to win.
2. Play a full Expert game to loss; verify all mine cells shown.
3. Verify first click never detonates a mine across 50 rapid games (automation-friendly with `Math.random` seed override).

---

## Performance & Scalability

The largest supported board is 30×16 = 480 cells. All operations are O(cells) or better. No performance concerns for v1.

- Timer: `setInterval` at 1 000 ms — negligible CPU cost.
- BFS flood-fill: worst case visits all cells once — O(480).
- DOM: `renderCells` updates only changed cells; full `renderBoard` only on reset.
