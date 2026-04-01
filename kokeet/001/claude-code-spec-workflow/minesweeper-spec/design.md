# Design: Minesweeper

## Architecture Overview

Single-file browser application — no build step, no dependencies, no backend.

```
minesweeper-spec/
├── index.html   ← HTML structure + embedded CSS + embedded JS
```

All game logic, rendering, and styling live in one file for maximum portability.

---

## Component Diagram

```mermaid
graph TD
    UI[HTML UI Layer]
    CTRL[Event Handlers]
    LOGIC[Game Logic]
    STATE[Game State Object]
    RENDER[Render Function]

    UI -->|click / contextmenu / keydown| CTRL
    CTRL --> LOGIC
    LOGIC --> STATE
    STATE --> RENDER
    RENDER --> UI
```

---

## Data Model

### Cell
```js
{
  hasMine:        boolean,   // true if mine is here
  adjacentMines:  number,    // 0–8, count of neighbouring mines
  state:          0|1|2,     // UNREVEALED | REVEALED | FLAGGED
  isHit:          boolean,   // true for the mine the player clicked (shown red)
  isWrongFlag:    boolean    // true for flags placed on non-mine cells (shown on loss)
}
```

### Game State
```js
{
  grid:           Cell[][],  // rows × cols 2D array
  cols:           number,
  rows:           number,
  totalMines:     number,
  status:         'idle'|'playing'|'won'|'lost',
  firstClick:     boolean,   // mines placed on first reveal
  minesLeft:      number,    // displayed in LCD counter
  seconds:        number,    // timer value
  timerInterval:  id|null,
  revealedCount:  number     // non-mine cells revealed so far
}
```

---

## Key Algorithms

### Safe First Click
Mines are placed *after* the player's first left-click.
The clicked cell AND all 8 neighbours are excluded from mine placement (if the grid is large enough), guaranteeing the first click always opens a multi-cell area.

```
placeMines(excludeRow, excludeCol)
  build excluded = set of (row,col) within 1 step of clicked cell
  collect remaining positions
  Fisher-Yates shuffle
  assign first N as mines
  calculate adjacentMines for every non-mine cell
```

### Flood-Fill Reveal (Iterative BFS)
```
floodFill(row, col)
  stack = [(row, col)]
  visited = Set
  while stack not empty:
    (r, c) = stack.pop()
    if visited or not UNREVEALED or hasMine → skip
    mark REVEALED, revealedCount++
    if adjacentMines == 0:
      push all 8 unrevealed neighbours onto stack
```

### Win Detection
```
checkWin()
  if revealedCount == rows*cols - totalMines → endGame(won=true)
```

---

## UI Layout

```
┌──────────────────────────────────────┐
│  [Difficulty ▾]   [New Game]         │  ← controls bar
│  [Cols] [Rows] [Mines]   (custom)    │
├──────────────────────────────────────┤
│  ┌────────────────────────────────┐  │
│  │ [010]        [🙂]       [000] │  │  ← header: mine LCD | smiley | timer LCD
│  │ ┌──┬──┬──┬──┬──┬──┬──┬──┬──┐ │  │
│  │ │  │  │  │  │  │  │  │  │  │ │  │
│  │ ├──┼──┼──┼──┼──┼──┼──┼──┼──┤ │  │  ← board (CSS grid)
│  │ │  │  │  │  │  │  │  │  │  │ │  │
│  │ └──┴──┴──┴──┴──┴──┴──┴──┴──┘ │  │
│  └────────────────────────────────┘  │
│          🎉 You won! Time: 42s        │  ← status message
└──────────────────────────────────────┘
```

---

## Cell Visual States

| State           | Appearance                          |
|-----------------|-------------------------------------|
| Unrevealed      | Raised 3D gray (border: white/gray) |
| Revealed empty  | Flat gray (1px border)              |
| Revealed number | Flat + number in classic color      |
| Flagged         | Raised + 🚩 emoji                   |
| Mine (loss)     | Flat + 💣 emoji                     |
| Mine hit (loss) | Red background + 💣 emoji           |
| Wrong flag      | Flat + ❌ emoji                      |

### Number Colors (classic Minesweeper)
| Number | Color   |
|--------|---------|
| 1      | #0000ff |
| 2      | #007700 |
| 3      | #ff0000 |
| 4      | #000077 |
| 5      | #770000 |
| 6      | #007777 |
| 7      | #000000 |
| 8      | #777777 |

---

## Event Handling

| Event                    | Action                                  |
|--------------------------|-----------------------------------------|
| Left-click on cell       | `revealCell(row, col)` → re-render      |
| Right-click on cell      | `toggleFlag(row, col)` → re-render      |
| Enter / Space on cell    | `revealCell(row, col)` (keyboard)       |
| F key on cell            | `toggleFlag(row, col)` (keyboard)       |
| Arrow keys               | Move focus between cells                |
| Smiley button click      | `startNewGame()`                        |
| New Game button click    | `startNewGame()`                        |
| Difficulty select change | Show/hide custom controls               |

---

## Accessibility

- All cells: `role="gridcell"`, `tabindex="0"`, `aria-label` reflecting state
- Board: `role="grid"`, `aria-label="Minesweeper board"`
- Mine counter + timer: `aria-label` descriptions
- Status message div: `aria-live="polite"` for screen reader announcements

---

## Responsive Design

- Default cell size: 32×32 px
- On screens ≤400 px: cell size reduces to 24×24 px
- Board uses `display: grid` with `grid-template-columns: repeat(cols, cellSize)`
- Container scrolls horizontally if needed (no layout break)
