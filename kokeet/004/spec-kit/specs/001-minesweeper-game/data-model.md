# Data Model: Minesweeper Game

**Branch**: `001-minesweeper-game` | **Date**: 2026-03-29

## Entities

### Cell

Represents a single cell on the grid.

| Field         | Type      | Description                                                      |
|---------------|-----------|------------------------------------------------------------------|
| `row`         | `number`  | Zero-based row index                                             |
| `col`         | `number`  | Zero-based column index                                          |
| `isMine`      | `boolean` | Whether the cell contains a mine                                 |
| `adjacentMines` | `number` (0–8) | Count of neighbouring cells that contain mines         |
| `state`       | `'covered' \| 'revealed' \| 'flagged'` | Current visibility state       |

**Validation rules**:
- `adjacentMines` is 0 when `isMine` is `true` (irrelevant, but consistent)
- A cell in state `'revealed'` cannot transition back to `'covered'` or `'flagged'`
- Only cells in state `'covered'` may be flagged or revealed by the player

---

### Grid

The full game board.

| Field    | Type       | Description                              |
|----------|------------|------------------------------------------|
| `rows`   | `number`   | Number of rows (height)                  |
| `cols`   | `number`   | Number of columns (width)                |
| `cells`  | `Cell[][]` | Two-dimensional array `[row][col]`       |
| `mineCount` | `number` | Total number of mines on the grid      |

**Validation rules**:
- `cells.length === rows`
- `cells[i].length === cols` for all `i`
- Exactly `mineCount` cells have `isMine === true` after setup

---

### GameSession

Tracks the lifecycle of a single play-through.

| Field           | Type       | Description                                         |
|-----------------|------------|-----------------------------------------------------|
| `status`        | `'idle' \| 'active' \| 'won' \| 'lost'` | Current game status  |
| `difficulty`    | `'beginner' \| 'intermediate' \| 'expert'` | Selected preset |
| `flagsPlaced`   | `number`   | Number of flags currently on the grid               |
| `elapsedSeconds` | `number`  | Seconds elapsed since first click (0 when idle)     |
| `firstClickDone` | `boolean` | Whether the first click has occurred (triggers mine placement) |

**State transitions**:
```
idle ──(first click)──► active ──(mine revealed)──► lost
                              └──(all safe revealed)──► won
active/lost/won ──(restart)──► idle
```

---

## Difficulty Presets

| Key            | Rows | Cols | Mines |
|----------------|------|------|-------|
| `beginner`     | 9    | 9    | 10    |
| `intermediate` | 16   | 16   | 40    |
| `expert`       | 16   | 30   | 99    |

---

## Key Derived Values

- **Remaining mines** (displayed in counter): `mineCount - flagsPlaced` (may be negative)
- **Safe cells total**: `rows * cols - mineCount`
- **Revealed safe cells**: count of cells where `!isMine && state === 'revealed'`
- **Win condition**: `revealedSafeCells === safeCellsTotal`
