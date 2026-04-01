# Data Model: Minesweeper Game

**Branch**: `001-minesweeper` | **Date**: 2026-03-27

## Entities

### Cell

Represents a single square on the game grid.

| Field | Type | Description |
|-------|------|-------------|
| `col` | `number` | Zero-based column index |
| `row` | `number` | Zero-based row index |
| `isMine` | `boolean` | True if this cell contains a mine |
| `isRevealed` | `boolean` | True if the cell has been uncovered |
| `isFlagged` | `boolean` | True if the player has placed a flag |
| `adjacentMines` | `number` | Count of mines in the 8 neighbouring cells (0–8) |

**Invariants**:
- `isFlagged` and `isRevealed` are mutually exclusive (a revealed cell cannot be flagged).
- `adjacentMines` is 0 when `isMine` is true (not displayed for mine cells).
- `adjacentMines` is calculated once after mine placement and never changes.

**Cell states (derived)**:

| State | Condition |
|-------|-----------|
| `unrevealed` | `!isRevealed && !isFlagged` |
| `flagged` | `!isRevealed && isFlagged` |
| `revealed-number` | `isRevealed && !isMine` |
| `revealed-mine` | `isRevealed && isMine` (loss state only) |

---

### Board

The complete game grid, created fresh for each new game.

| Field | Type | Description |
|-------|------|-------------|
| `width` | `number` | Number of columns (2–50) |
| `height` | `number` | Number of rows (2–30) |
| `mineCount` | `number` | Total mines placed (1 ≤ mineCount < width×height) |
| `cells` | `Cell[][]` | 2-D array indexed as `cells[row][col]` |

**Invariants**:
- `cells.length === height`
- `cells[r].length === width` for all rows `r`
- Exactly `mineCount` cells have `isMine === true` after placement

---

### DifficultyPreset

A named, immutable configuration for a standard difficulty level.

| Field | Type | Description |
|-------|------|-------------|
| `name` | `string` | One of `"Beginner"`, `"Intermediate"`, `"Expert"` |
| `width` | `number` | Grid columns |
| `height` | `number` | Grid rows |
| `mineCount` | `number` | Number of mines |

**Preset values**:

| Name | Width | Height | Mines |
|------|-------|--------|-------|
| Beginner | 9 | 9 | 10 |
| Intermediate | 16 | 16 | 40 |
| Expert | 30 | 16 | 99 |

---

### GameState

Enumeration of the game lifecycle.

| Value | Meaning |
|-------|---------|
| `idle` | Board exists but no click has occurred yet; timer not running |
| `active` | Game in progress; timer running |
| `won` | All safe cells revealed; timer stopped |
| `lost` | A mine was revealed; timer stopped |

---

### Game

The active play session. One `Game` exists at a time.

| Field | Type | Description |
|-------|------|-------------|
| `board` | `Board` | Current board |
| `state` | `GameState` | Current lifecycle state |
| `flagCount` | `number` | Number of flags currently placed |
| `startTime` | `number \| null` | `Date.now()` value recorded on first click; null when idle |
| `elapsedMs` | `number` | Elapsed milliseconds (updated while active, frozen on end) |
| `presetName` | `string \| null` | Name of active preset, or null for custom games |

**Derived values**:
- `mineCounter = board.mineCount - flagCount` (displayed in UI; may be negative)
- `revealedSafeCount = revealed non-mine cells` (used to detect win)
- `totalSafeCount = board.width × board.height − board.mineCount`

**Transitions**:

```
idle ──(first click)──► active ──(mine revealed)──► lost
                              └──(all safe revealed)──► won
```

---

### BestTime

A persistent record of the fastest win for a named preset.

| Field | Type | Description |
|-------|------|-------------|
| `presetName` | `string` | `"Beginner"`, `"Intermediate"`, or `"Expert"` |
| `elapsedMs` | `number` | Fastest recorded win time in milliseconds |

**Storage key**: `minesweeper_best_<presetName>` in localStorage (e.g.
`minesweeper_best_Beginner`).

**Not stored for custom games** (per spec US4 acceptance scenario 5).

## Relationships

```
Game 1──1 Board
Board 1──* Cell (width × height cells)
Game *──1 DifficultyPreset (optional; null for custom)
BestTime *──1 DifficultyPreset (one record per named preset, stored in localStorage)
```
