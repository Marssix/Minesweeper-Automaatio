# Contract: Game Engine (JavaScript Module)

**Branch**: `001-minesweeper-game` | **Date**: 2026-03-29
**Type**: Internal JavaScript module interface (no HTTP API — single-page app)

The game engine is the pure logic layer. It knows nothing about the DOM. The UI layer calls these functions and uses the returned state to render.

---

## `createGame(difficulty)`

Creates a new, idle game session.

**Input**:

| Parameter    | Type     | Valid values                                  |
|--------------|----------|-----------------------------------------------|
| `difficulty` | `string` | `'beginner'`, `'intermediate'`, `'expert'`    |

**Output**: `GameSession` object in `'idle'` status with a Grid of all-covered cells and no mines placed yet.

**Side effects**: None. Pure function.

---

## `revealCell(game, row, col)`

Reveals the cell at `(row, col)`. If this is the first click, mines are placed first (guaranteeing the clicked cell is safe).

**Input**:

| Parameter | Type          | Description              |
|-----------|---------------|--------------------------|
| `game`    | `GameSession` | Current game state       |
| `row`     | `number`      | Zero-based row index     |
| `col`     | `number`      | Zero-based column index  |

**Output**: Updated `GameSession` (immutable — returns new object).

**Behaviour rules**:
- If `game.status !== 'active'` and `game.status !== 'idle'`: returns game unchanged.
- If cell is `'flagged'` or `'revealed'`: returns game unchanged.
- If first click (`firstClickDone === false`): places mines randomly, excluding `(row, col)`, then sets `firstClickDone = true` and `status = 'active'`.
- If cell is a mine: sets `status = 'lost'`, reveals all mines, stops timer.
- If cell is blank (adjacentMines === 0): performs BFS flood-fill, revealing all connected blank cells and their numbered borders.
- After reveal: checks win condition; if met, sets `status = 'won'`.

**Error cases**:
- `row` or `col` out of grid bounds → throws `RangeError`

---

## `toggleFlag(game, row, col)`

Places or removes a flag on the cell at `(row, col)`.

**Input**: same as `revealCell`.

**Output**: Updated `GameSession`.

**Behaviour rules**:
- If `game.status !== 'active'`: returns game unchanged.
- If cell is `'revealed'`: returns game unchanged.
- If cell is `'covered'` → sets to `'flagged'`, increments `flagsPlaced`.
- If cell is `'flagged'` → sets to `'covered'`, decrements `flagsPlaced`.

---

## `restartGame(game)`

Resets the game to a fresh idle state using the same difficulty.

**Input**: `GameSession`

**Output**: New `GameSession` equivalent to `createGame(game.difficulty)`.

---

## `tickTimer(game)`

Increments `elapsedSeconds` by 1. Called by the UI's `setInterval`.

**Input**: `GameSession`

**Output**: Updated `GameSession` with `elapsedSeconds + 1`, capped at 999.

**Behaviour rules**:
- Only increments when `status === 'active'`.

---

## Event/Render Contract (UI ↔ Engine)

The UI is responsible for:
1. Calling engine functions on user interaction.
2. Re-rendering the full grid from the returned `GameSession` state after each call.
3. Starting/stopping `setInterval` based on `status` transitions.

The engine is responsible for:
1. Returning correct, complete state after every call.
2. Never mutating the input `game` object (immutability).
