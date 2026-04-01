# Data Model: Minesweeper Browser Game

**Branch**: `001-minesweeper` | **Date**: 2026-03-29

## Entities

### Cell

Represents a single square on the 9×9 grid.

| Field | Type | Description |
|-------|------|-------------|
| `row` | integer (0–8) | Row index |
| `col` | integer (0–8) | Column index |
| `isMine` | boolean | Whether this cell contains a mine |
| `state` | CellState enum | Current display state |
| `adjacentMineCount` | integer (0–8) | Number of mines in the 8 surrounding cells |

**CellState enum**:

| Value | Meaning |
|-------|---------|
| `HIDDEN` | Default; not yet interacted with |
| `REVEALED` | Player left-clicked and it was safe |
| `FLAGGED` | Player right-clicked to mark as suspected mine |
| `EXPLODED` | This mine cell was the one the player clicked (loss trigger) |

**State transitions**:

```
HIDDEN → REVEALED   (left-click, not flagged, not a mine)
HIDDEN → EXPLODED   (left-click, is a mine)
HIDDEN → FLAGGED    (right-click)
FLAGGED → HIDDEN    (right-click again)
REVEALED → (terminal, no further transitions)
EXPLODED → (terminal)
```

**Validation rules**:
- `adjacentMineCount` is 0 if `isMine` is true (irrelevant for mines)
- `state` can only be set to `REVEALED` or `EXPLODED` if current state is `HIDDEN`
- `state` can only toggle between `HIDDEN` ↔ `FLAGGED`

---

### Board

The 9×9 collection of cells plus all game logic operations.

| Field | Type | Description |
|-------|------|-------------|
| `cells` | Cell[9][9] | Two-dimensional array of all cells |
| `mineCount` | integer | Total mines on board (always 10) |
| `revealedCount` | integer | Number of currently revealed (safe) cells |
| `flagCount` | integer | Number of currently placed flags |

**Computed properties**:
- `safeCellCount` = `9 × 9 − mineCount` = 71
- `isWon` = `revealedCount === safeCellCount`

**Operations**:
- `placeMines(excludeRow, excludeCol)` — randomly place `mineCount` mines, avoiding the excluded cell and its neighbors; then compute `adjacentMineCount` for all cells
- `reveal(row, col)` → `RevealResult` — reveal a cell; if `adjacentMineCount === 0`, flood-fill via BFS
- `toggleFlag(row, col)` — toggle flag state on a hidden cell; enforce flag cap (≤ mineCount)
- `revealAllMines()` — called on loss; sets all mine cells to REVEALED (or EXPLODED for the trigger cell)

**RevealResult**:
```
{ hit: boolean, won: boolean, cellsRevealed: Cell[] }
```

---

### GameSession

The current play session — owns the state machine and timer.

| Field | Type | Description |
|-------|------|-------------|
| `status` | GameStatus enum | Current lifecycle state |
| `elapsedSeconds` | integer | Seconds since first click |
| `board` | Board | The active board instance |

**GameStatus enum**:

| Value | Meaning |
|-------|---------|
| `IDLE` | Page just loaded or game just reset; timer not started |
| `IN_PROGRESS` | First click made; timer running |
| `WON` | All safe cells revealed; timer stopped |
| `LOST` | Mine triggered; timer stopped |

**State transitions**:
```
IDLE → IN_PROGRESS  (first cell click → mine placement → reveal)
IN_PROGRESS → WON   (reveal returns won: true)
IN_PROGRESS → LOST  (reveal returns hit: true)
WON → IDLE          (restart)
LOST → IDLE         (restart)
```

**Operations**:
- `start(row, col)` — transition IDLE → IN_PROGRESS; place mines; start timer; reveal first cell
- `reveal(row, col)` — delegate to Board; check win/loss; update status
- `toggleFlag(row, col)` — delegate to Board (only valid in IN_PROGRESS)
- `reset()` — create new Board; reset timer; transition to IDLE

---

## Relationships

```
GameSession
  └── owns 1 Board
        └── owns 81 Cells (9×9)
```

No persistent storage. All state lives in memory for the duration of a browser session.
