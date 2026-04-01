# Data Model: Minesweeper Browser Game

**Branch**: `001-minesweeper-game` | **Date**: 2026-03-29

---

## Entities

### CellState (enum)

Represents the visible state of a single cell from the player's perspective.

| Value      | Meaning                                              |
|------------|------------------------------------------------------|
| `covered`  | Cell has not been revealed; no mine marker           |
| `flagged`  | Cell is covered and marked with a flag by the player |
| `revealed` | Cell has been uncovered; mine count is visible       |

---

### Cell

Represents a single square on the minesweeper grid.

| Field              | Type        | Constraints                        | Description                                              |
|--------------------|-------------|------------------------------------|----------------------------------------------------------|
| `row`              | `number`    | 0 ≤ row < gridRows                 | Zero-based row index                                     |
| `col`              | `number`    | 0 ≤ col < gridCols                 | Zero-based column index                                  |
| `isMine`           | `boolean`   | —                                  | Whether the cell contains a mine                         |
| `adjacentMineCount`| `number`    | 0 ≤ value ≤ 8                      | Count of the up-to-8 neighbouring cells that are mines   |
| `state`            | `CellState` | enum value                         | Current visibility state of the cell                     |

**Notes**:
- `adjacentMineCount` is computed once after mine placement and never changes.
- `adjacentMineCount` is only meaningful for non-mine cells; mine cells may store any value.
- `isMine` is not exposed to the UI until the game ends.

---

### GameConfig

Encapsulates the parameters that define a game session. Immutable once the game starts.

| Field       | Type     | Constraints                                     | Description              |
|-------------|----------|-------------------------------------------------|--------------------------|
| `cols`      | `number` | 5 ≤ cols ≤ 30                                   | Number of columns        |
| `rows`      | `number` | 5 ≤ rows ≤ 24                                   | Number of rows           |
| `mineCount` | `number` | 1 ≤ mineCount ≤ (cols × rows) − 1              | Total number of mines    |

**Preset values**:

| Difficulty | cols | rows | mineCount |
|------------|------|------|-----------|
| Easy       | 9    | 9    | 10        |
| Medium     | 16   | 16   | 40        |
| Hard       | 30   | 16   | 99        |

---

### GameStatus (enum)

Represents the lifecycle state of a game session.

| Value          | Meaning                                                      |
|----------------|--------------------------------------------------------------|
| `notStarted`   | Game created but no cell has been clicked yet                |
| `inProgress`   | Player has made at least one click; timer is running         |
| `won`          | All non-mine cells are revealed; timer stopped               |
| `lost`         | A mine cell was revealed; timer stopped; all mines shown     |

---

### Game

The root aggregate that holds all mutable state for a single game session.

| Field          | Type           | Constraints                          | Description                                                            |
|----------------|----------------|--------------------------------------|------------------------------------------------------------------------|
| `config`       | `GameConfig`   | valid config                         | Immutable game parameters                                              |
| `grid`         | `Cell[][]`     | grid[row][col], dimensions from config | 2D array of cells; populated after first click                        |
| `status`       | `GameStatus`   | enum value                           | Current lifecycle state                                                |
| `startTime`    | `number\|null` | Unix ms timestamp or null            | Set on first click; null before first click                            |
| `endTime`      | `number\|null` | Unix ms timestamp or null            | Set on game end (win/loss); null while in progress or not started      |
| `flagCount`    | `number`       | 0 ≤ flagCount                        | Number of currently placed flags; may exceed mineCount                 |

**Derived values** (not stored, computed on demand):

| Derived            | Formula                                 | Description                                        |
|--------------------|-----------------------------------------|----------------------------------------------------|
| `remainingMines`   | `config.mineCount − flagCount`         | Displayed in the HUD mine counter; can be negative |
| `elapsedSeconds`   | `(now − startTime) / 1000`             | Displayed in HUD timer (floored to whole seconds)  |
| `revealedSafeCells`| count of cells where `!isMine && state === 'revealed'` | Used internally for win detection   |
| `totalSafeCells`   | `config.cols × config.rows − config.mineCount` | Win when revealedSafeCells === totalSafeCells |

---

## State Transitions

### Cell State Transitions

```
covered  ──[reveal]──►  revealed   (if not mine)
covered  ──[reveal]──►  lost       (if mine — triggers Game status change)
covered  ──[flag]────►  flagged
flagged  ──[flag]────►  covered    (toggle off)
revealed ──(no transitions)        (revealed cells are final)
```

### Game Status Transitions

```
notStarted  ──[first click]──►  inProgress
inProgress  ──[reveal mine]──►  lost
inProgress  ──[all safe revealed]──►  won
lost        ──[restart]──────►  notStarted   (new Game object)
won         ──[restart]──────►  notStarted   (new Game object)
```

---

## Validation Rules

- `GameConfig.mineCount` MUST be ≥ 1 and ≤ `(cols × rows) − 1`
- `GameConfig.cols` MUST be in range [5, 30]
- `GameConfig.rows` MUST be in range [5, 24]
- A `covered` or `flagged` cell MUST NOT be revealed after game ends
- Mine placement MUST exclude the first-clicked cell
- `adjacentMineCount` MUST equal the exact count of mines in the 8-cell Moore neighbourhood (clamped to grid borders)
