# Contract: Game API (Core Logic Module)

**Branch**: `001-minesweeper-game` | **Date**: 2026-03-29
**Module**: `src/game/engine.ts`
**Type**: TypeScript public API / module contract

---

## Overview

The game engine is a pure-function module with no DOM dependencies. It exposes factory functions and pure updaters. All state is immutable — each operation returns a new `Game` object rather than mutating in place.

---

## Types (public)

```ts
type CellState = 'covered' | 'flagged' | 'revealed';
type GameStatus = 'notStarted' | 'inProgress' | 'won' | 'lost';

interface GameConfig {
  cols: number;   // 5–30
  rows: number;   // 5–24
  mineCount: number; // 1 – (cols*rows – 1)
}

interface Cell {
  readonly row: number;
  readonly col: number;
  readonly isMine: boolean;        // hidden from UI until game ends
  readonly adjacentMineCount: number; // 0–8
  readonly state: CellState;
}

interface Game {
  readonly config: GameConfig;
  readonly grid: ReadonlyArray<ReadonlyArray<Cell>>;
  readonly status: GameStatus;
  readonly startTime: number | null;
  readonly endTime: number | null;
  readonly flagCount: number;
}
```

---

## Functions

### `createGame(config: GameConfig): Game`

Creates a new game in `notStarted` state. Grid cells are all `covered`. No mines are placed yet.

**Preconditions**: `config` passes `validateConfig` (throws otherwise).
**Postconditions**: Returns a `Game` with `status = 'notStarted'`, empty grid skeleton (rows×cols cells, `isMine = false`, `adjacentMineCount = 0`), `startTime = null`, `endTime = null`, `flagCount = 0`.

---

### `validateConfig(config: GameConfig): ValidationResult`

```ts
interface ValidationResult {
  valid: boolean;
  errors: string[]; // human-readable error messages
}
```

Checks:
- `cols` in [5, 30]
- `rows` in [5, 24]
- `mineCount` in [1, cols*rows − 1]

---

### `revealCell(game: Game, row: number, col: number): Game`

Reveals the cell at `(row, col)`.

**Preconditions**:
- `game.status` is `notStarted` or `inProgress`
- Cell at `(row, col)` is in state `covered` (not `flagged`, not `revealed`)

**Behaviour**:
1. If `status === 'notStarted'`: place mines (excluding `(row, col)`), compute `adjacentMineCount` for all cells, set `status = 'inProgress'`, set `startTime = Date.now()`.
2. If cell `isMine`: set all mine cells to `revealed`, set `status = 'lost'`, set `endTime = Date.now()`.
3. If cell `adjacentMineCount > 0`: reveal only this cell.
4. If cell `adjacentMineCount === 0`: run iterative BFS flood-fill revealing all connected zero-count cells and their numbered neighbours.
5. After reveal: check win condition (`revealedSafeCells === totalSafeCells`); if true, set `status = 'won'`, `endTime = Date.now()`.

**Postconditions**: Returns new `Game` with updated grid and status.

**Error cases**: If called on a `flagged` cell, returns game unchanged (no-op). If `status` is `won` or `lost`, returns game unchanged.

---

### `toggleFlag(game: Game, row: number, col: number): Game`

Toggles the flag on a covered cell.

**Preconditions**: `game.status` is `notStarted` or `inProgress`.

**Behaviour**:
- If cell is `covered` → set to `flagged`; increment `flagCount`.
- If cell is `flagged` → set to `covered`; decrement `flagCount`.
- If cell is `revealed` → no-op, return game unchanged.

**Postconditions**: Returns new `Game` with updated cell state and `flagCount`.

---

### `restartGame(game: Game): Game`

Returns a fresh game with the same `config`.

Equivalent to `createGame(game.config)`. Does not preserve any prior state.

---

## Derived Helpers (exported utilities)

```ts
function remainingMines(game: Game): number;
// Returns game.config.mineCount - game.flagCount (can be negative)

function elapsedSeconds(game: Game, now?: number): number;
// Returns Math.floor((now - game.startTime) / 1000), or 0 if not started

function getCell(game: Game, row: number, col: number): Cell;
// Bounds-checked cell accessor; throws RangeError if out of bounds
```

---

## Error Handling

- `createGame` / `revealCell` / `toggleFlag` throw `Error` only for programming errors (out-of-bounds coordinates, invalid config). Normal game operations (clicking revealed cell, clicking in ended game) are silent no-ops that return the unchanged game.
- `validateConfig` never throws — it returns a `ValidationResult` for user-facing validation.
