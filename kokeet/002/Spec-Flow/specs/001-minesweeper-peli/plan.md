# Implementation Plan: Minesweeper-peli

**Feature**: 001-minesweeper-peli
**Created**: 2026-03-28
**Status**: Ready for implementation

---

## Architecture

**Pattern**: Greenfield static frontend -- no framework, no build tools, no external dependencies.

**Architecture Decision**: Multi-file split (3 files)

Recommended structure: `index.html` + `style.css` + `game.js` rather than a single monolithic
`index.html`. Rationale:

- Separation of concerns: markup, presentation, and behavior are independently readable
- Browser caching: CSS and JS can be cached separately from HTML
- Easier to navigate and maintain during development
- NFR-004 explicitly permits this split
- No build step required -- files are served as-is (or opened directly from disk)

**Why no codebase reuse scan**: This is a greenfield project with no existing application codebase.
There are no shared utilities, component libraries, or prior game modules to reuse. All logic is
implemented from scratch in `game.js`.

---

## Component Design

### 1. GameState -- Central state object

Owns all mutable runtime state. Passed by reference to all other components.

```js
GameState = {
  board: Cell[][],           // 2D array [row][col]
  mineLocations: Set,        // Set of row,col strings for O(1) lookup
  gameStatus: idle|playing|won|lost,
  timerInterval: number,     // setInterval handle
  elapsedSeconds: number,
  flagCount: number,         // flags placed so far
  difficulty: Difficulty,    // current difficulty config
  firstClick: boolean,       // true until first cell is revealed
}
```
Responsibilities:
- Single source of truth for board state
- No DOM access -- pure data

### 2. BoardRenderer -- DOM manipulation layer

Owns all interaction with the DOM. Called after every state mutation.

Key functions:
- `renderBoard()` -- Builds the full CSS grid from `GameState.board`; called on new game
- `updateCell(row, col)` -- Updates a single cell CSS classes and text content
- `showGameOver(mineLocations)` -- Reveals all mines, applies `.mine` class, disables input
- `showWin(elapsedSeconds)` -- Shows win overlay with elapsed time
- `updateTimer(seconds)` -- Updates the timer display element
- `updateFlagCounter(remaining)` -- Updates the mines-remaining counter

Responsibilities:
- No game logic -- only reads `GameState`, writes to DOM
- Centralises all `document.querySelector` and `classList` calls

### 3. GameLogic -- Pure functions (no side effects)

All functions receive state as parameters and return new values or mutations. Suitable for unit
testing without a DOM.

Key functions:
- `generateMines(rows, cols, mines, excludeCell)` -- Returns Set of mine positions,
  guaranteed to exclude `excludeCell` and its 8 neighbours (safe first click)
- `buildBoard(rows, cols, mineLocations)` -- Returns a fresh Cell[][] with `neighborCount`
  pre-calculated for every cell
- `getNeighbors(row, col, rows, cols)` -- Returns array of valid [r, c] pairs for a cell
- `floodFill(board, row, col)` -- BFS that reveals all connected cells with neighborCount 0,
  and their numbered border cells; mutates board in-place, returns list of changed cells
- `checkWin(board, totalMines)` -- Returns true when revealed non-mine count equals
  (rows * cols) - totalMines
- `countNeighborMines(board, row, col, mineLocations)` -- Returns integer 0-8

Responsibilities:
- All algorithmic logic isolated here
- No DOM reads or writes

### 4. EventHandlers -- User input bridge

Connects DOM events to GameLogic + BoardRenderer.

Key functions:
- `handleLeftClick(row, col)` -- On first click: calls generateMines then buildBoard, starts
  timer, reveals cell, runs floodFill if needed, checks win. On subsequent clicks: reveal cell,
  check win/loss.
- `handleRightClick(row, col)` -- Toggle flag on unrevealed cell; enforce flag limit
  (flagCount <= totalMines); update counter display
- `handleNewGame()` -- Resets GameState, clears timer, calls `renderBoard()`
- `handleDifficultyChange(level)` -- Updates `GameState.difficulty`, calls `handleNewGame()`
---

## Data Model

```js
Cell = {
  isMine: boolean,
  isRevealed: boolean,
  isFlagged: boolean,
  neighborCount: number   // 0-8; pre-calculated at board build time
}

Difficulty = {
  rows: number,
  cols: number,
  mines: number
}

DIFFICULTIES = {
  easy:   { rows: 9,  cols: 9,  mines: 10 },
  medium: { rows: 16, cols: 16, mines: 40 },
  hard:   { rows: 16, cols: 30, mines: 99 }
}
```

The board is a plain 2D array `board[row][col]` -- row-major order. Mine positions are stored as
a Set<string> with keys row,col for O(1) membership checks during board construction.

---

## Algorithm Details

### Safe first click

`generateMines()` receives the clicked cell position as `excludeCell = {row, col}`. It excludes
that cell and all 8 neighbours from mine placement (up to 9 cells blocked), preventing an
immediate loss and guaranteeing a non-trivial opening reveal.

Implementation: shuffle a list of all valid positions (after removing excluded cells), take the
first `mines` positions. Fisher-Yates shuffle -- O(n) time, uniform distribution.

### Flood-fill (BFS)

When a revealed cell has neighborCount === 0, a BFS queue is seeded with that cell neighbours.
For each dequeued cell:
1. If already revealed or flagged: skip
2. Reveal the cell (mark `isRevealed = true`, call `updateCell`)
3. If that cell also has neighborCount === 0: enqueue its unrevealed neighbours

This opens entire empty regions in a single click, consistent with classic Minesweeper behaviour.

### Win detection

After every left-click reveal:
```
revealedNonMines = count of cells where isRevealed === true && isMine === false
win = revealedNonMines === (rows * cols - totalMines)
```

This is O(rows x cols) in the naive scan. For the board sizes supported (max 480 cells for hard
mode) this is negligible. An O(1) running counter `GameState.revealedCount` can optimise this
if needed.
---

## File Structure

```
minesweeper/
├── index.html    -- HTML skeleton: difficulty selector, board container,
│                    timer display, mine counter, New Game button, win/loss overlay divs
├── style.css     -- CSS Grid board layout, all cell state classes, overlay styles,
│                    board scaling (max-width), number colour classes
└── game.js       -- GameState object, BoardRenderer functions, GameLogic pure functions,
                     EventHandlers, DOMContentLoaded init
```

No subdirectories, no build output, no node_modules. The three files can be opened directly
with the file:// protocol or served from any static host.

---

## Visual Design Plan

### Board layout

CSS Grid with `grid-template-columns: repeat(cols, 1fr)` set dynamically via JS when the board
is rendered. Each cell is a `<div>` with `data-row` and `data-col` attributes.

### Cell states and CSS classes

| State             | Class                      | Appearance                       |
|-------------------|----------------------------|----------------------------------|
| Unrevealed        | `.cell`                   | Raised button look, mid-gray bg  |
| Revealed (empty)  | `.cell.revealed`          | Flat, light background           |
| Revealed (number) | `.cell.revealed.number-N` | Flat + colour per digit          |
| Flagged           | `.cell.flagged`           | Flag emoji (no reveal on click)  |
| Mine (game over)  | `.cell.mine`              | Red background + mine emoji      |
| Wrong flag        | `.cell.wrong-flag`        | Cross overlay on reveal          |

### Number colours (classic Minesweeper palette)

| Number | Colour               |
|--------|----------------------|
| 1      | #0000ff (blue)       |
| 2      | #007b00 (green)      |
| 3      | #ff0000 (red)        |
| 4      | #00007b (dark blue)  |
| 5      | #7b0000 (dark red)   |
| 6      | #007b7b (teal)       |
| 7      | #000000 (black)      |
| 8      | #7b7b7b (gray)       |

No external fonts. Flag: flag emoji (unicode). Mine: bomb emoji (unicode) or ASCII *.
Both render natively in all target browsers.

### Overlays

Win and loss states use absolutely-positioned overlay divs that are hidden by default
(`display: none`) and made visible by adding a class. They contain the result message and a
Play again button.
---

## Task Estimate

| Task | Effort |
|------|--------|
| `index.html` -- HTML structure, difficulty selector, overlays | 30 min |
| `style.css` -- Grid, cell states, number colours, overlays, basic responsiveness | 1 hour |
| `game.js` -- GameState + GameLogic (generateMines, buildBoard, floodFill, checkWin) | 2-3 hours |
| `game.js` -- BoardRenderer + EventHandlers + init wiring | 1 hour |
| Manual browser testing and polish | 1 hour |
| **Total** | **~5-6 hours** |

---

## Constitution Compliance

1. **Code Reuse**: No existing codebase to reuse. Greenfield project. All components implemented
   from scratch. `getNeighbors()` is factored as a shared helper to avoid duplication between
   `buildBoard` and `floodFill`.

2. **TDD**: Pure functions in GameLogic (generateMines, buildBoard, floodFill, checkWin,
   getNeighbors) can be unit tested without a DOM. Suggested: add a `tests.js`
   with manual assertions runnable in browser console as a P3 enhancement. MVP relies on
   manual browser testing against acceptance scenarios in spec.md.

3. **API Contract Stability**: N/A -- no API surface. All interfaces are internal JS function
   calls within a single file scope.

4. **Security**: No user data collected or stored. No server-side component. No `eval()` or
   `innerHTML` with user input (cell content is set via `textContent`). XSS risk: none.
   No `localStorage` in MVP (out of scope).

5. **Accessibility**: Numbers displayed as text satisfy colour-not-sole-indicator requirement
   (NFR-002). Basic WCAG AA contrast on cell colours targeted. Full keyboard navigation
   (arrow keys + Enter/Space to reveal) deferred to P3 -- flagged as known gap.

6. **Performance**: Three static files, total expected size < 20 KB. No network requests after
   initial load. Board re-render on new game: O(rows x cols) DOM operations -- negligible for
   max 480 cells. Timer uses setInterval(fn, 1000) -- minimal CPU.

7. **Observability**: console.log guards wrapped in a `DEBUG` flag constant (default `false`).
   No production logging framework needed for a client-side game with no backend.

8. **Deployment Safety**: Static files only. Deploy by copying three files to any web server,
   CDN, or GitHub Pages. No database migrations, no environment variables, no rollback
   procedure needed beyond reverting a file copy.

---

## Blockers

None identified. All requirements are self-contained within pure frontend implementation.
No external dependencies, no backend, no authentication, no database.

---

## Research Summary

See `research.md` for algorithm references and browser compatibility notes.