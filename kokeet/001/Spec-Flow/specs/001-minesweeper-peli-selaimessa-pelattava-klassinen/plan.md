# Implementation Plan: Browser-Based Classic Minesweeper

**Feature ID**: 001
**Slug**: 001-minesweeper-peli-selaimessa-pelattava-klassinen
**Plan Date**: 2026-03-28
**Architecture Pattern**: Modular front-end (vanilla HTML/CSS/JS, three-file delivery)

---

## Architecture Overview

This is a greenfield, zero-dependency browser game. There is no existing codebase to reuse.
The entire application is self-contained in three files:

```
specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/src/
  index.html   - HTML shell, header bar, board container, script/link tags
  style.css    - Visual layer: layout, cell states, header, end-state overlay
  game.js      - All game logic: state, init, mine placement, reveal, flag,
                 win/lose, timer, difficulty/reset, event delegation
```

A separate test tree lives at:

```
specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/tests/
  runner.html               - In-browser test harness entry point
  harness.js                - Shared assert() / summary() helpers
  test_F001_board_render.js
  test_F002_mine_placement.js
  test_F003_cell_reveal.js
  test_F004_flag_placement.js
  test_F005_win_lose.js
  test_F006_timer.js
  test_F007_difficulty_reset.js
```

### Architecture Decisions

- **TD-01 Iterative BFS flood-fill**: Recursive DFS would overflow the JS call stack on
  an Expert board (480 cells). An explicit queue array is used instead (NFR-05).
- **TD-02 Deferred mine placement**: Mines are placed on first click. The board array is
  populated with empty cell objects at init time; mine data is written once per game after
  the safe cell is known (FR-03).
- **TD-03 Replace-container DOM strategy**: On reset, the entire board div is removed
  and replaced with a fresh element. Eliminates stale event-listener leaks without manual
  removeEventListener bookkeeping.
- **TD-04 Single gameState object**: All mutable state lives in one module-level object,
  making it easy to reset, inspect in tests, and reason about in code (NFR-08).
- **TD-05 CSS class as visual truth**: JavaScript writes class names only; CSS drives all
  visual rendering. No inline styles from JS (NFR-08).
- **TD-06 Event delegation on board container**: One click listener and one contextmenu
  listener on the board div. Cell identity read from data-row / data-col attributes.
  O(1) listeners regardless of board size, no leak on reset (FR-08).

---

## Data Structures

### Cell object stored at board[row][col]

```js
{
  mine:          boolean,   // true if cell contains a mine
  revealed:      boolean,   // true if the player has uncovered this cell
  flagged:       boolean,   // true if the player has placed a flag
  adjacentMines: number     // 0-8, always 0 for mine cells
}
```

### gameState object (module-level singleton)

```js
const gameState = {
  board:          [],       // Cell[][] - 2-D array [row][col]
  rows:           9,        // active row count
  cols:           9,        // active column count
  totalMines:     10,       // mine count for current difficulty
  flaggedCount:   0,        // flags currently placed
  revealedCount:  0,        // non-mine cells revealed so far
  timerInterval:  null,     // setInterval ID, null when stopped
  elapsedSeconds: 0,        // seconds since first click
  gameOver:       false,    // true after win or lose
  firstClick:     true      // true until first left-click of a game
};
```

### Difficulty presets (immutable constant)

```js
const DIFFICULTIES = {
  beginner:     { rows: 9,  cols: 9,  mines: 10 },
  intermediate: { rows: 16, cols: 16, mines: 40 },
  expert:       { rows: 16, cols: 30, mines: 99 }
};
```

---

## Module / Function Breakdown (game.js)

All functions are named module-level declarations. game.js uses an ES module pattern
(type="module") so no globals leak into the window object.

### Section 1 - Constants and state (F001, F007)

```
DIFFICULTIES   const - difficulty preset map
gameState      let   - mutable runtime state, reset via Object.assign on new game
```

### Section 2 - Board initialisation (F001, F002)

```
initBoard(difficulty)
  - Reads preset from DIFFICULTIES[difficulty]
  - Updates gameState.rows, cols, totalMines
  - Resets flaggedCount, revealedCount, gameOver, firstClick to defaults
  - Calls stopTimer() to clear any running interval
  - Calls buildEmptyBoard(rows, cols) and stores result in gameState.board
  - Calls renderBoard() to build DOM

buildEmptyBoard(rows, cols) -> Cell[][]
  - Returns a rows x cols 2-D array
  - Each cell: { mine: false, revealed: false, flagged: false, adjacentMines: 0 }
  - Pure function - no side effects, fully unit-testable without DOM
```

### Section 3 - Mine placement (F002)

```
placeMines(board, rows, cols, mineCount, safeRow, safeCol)
  - Collects candidate positions (all cells except safeRow/safeCol)
  - Rejection sampling to pick mineCount unique non-overlapping cells
  - Writes mine: true on selected cells
  - Calls computeAdjacentCounts(board, rows, cols)

computeAdjacentCounts(board, rows, cols)
  - Iterates every non-mine cell
  - For each of 8 directional neighbours: boundary-clamped, increments count if mine
  - Writes result into cell.adjacentMines
  - Pure logic layer - no DOM interaction
```

### Section 4 - Cell reveal and flood-fill (F003)

```
revealCell(row, col)
  - Guard: return early if gameOver, cell.revealed, or cell.flagged
  - If cell.mine: calls triggerLose(row, col) and returns
  - Marks cell.revealed = true; increments gameState.revealedCount
  - If cell.adjacentMines === 0: calls floodFill(row, col)
  - Calls updateCellDOM(row, col)
  - Calls checkWin()

floodFill(startRow, startCol)
  - Initialises queue = [{ r: startRow, c: startCol }]
  - Loop: dequeue (r, c)
  - Skip if out-of-bounds, already revealed, flagged, or mine
  - Mark cell.revealed = true; increment revealedCount
  - Call updateCellDOM(r, c)
  - If cell.adjacentMines === 0: enqueue all 8 neighbours
  - Continue until queue empty (iterative BFS - satisfies NFR-05)
```

### Section 5 - Flag toggling and mine counter (F004)

```
toggleFlag(row, col)
  - Guard: return early if gameOver or cell.revealed
  - Toggles cell.flagged; updates gameState.flaggedCount (+1 or -1)
  - Calls updateCellDOM(row, col)
  - Calls updateMineCounter()

updateMineCounter()
  - Computes display = gameState.totalMines - gameState.flaggedCount
  - Zero-pads to three digits (can go negative per FR-07)
  - Sets textContent on #mine-counter element
```

### Section 6 - Win and lose detection (F005)

```
checkWin()
  - safeCells = rows * cols - totalMines
  - If revealedCount === safeCells: calls triggerWin()

triggerWin()
  - Sets gameState.gameOver = true
  - Calls stopTimer()
  - Iterates all cells; auto-flags unflagged mine cells and calls updateCellDOM
  - Calls showEndMessage("win", elapsedSeconds)

triggerLose(triggerRow, triggerCol)
  - Sets gameState.gameOver = true
  - Calls stopTimer()
  - Iterates all cells; reveals all mine cells (cell--mine class)
  - Adds cell--exploded to the (triggerRow, triggerCol) cell
  - Calls showEndMessage("lose", elapsedSeconds)

showEndMessage(type, seconds)
  - Creates a full-viewport overlay div with class end-overlay
  - Contains heading (You Win! or Game Over), elapsed time, and instruction text
  - Appends to #game-container
  - Removed at start of next initBoard()
```

### Section 7 - Timer (F006)

```
startTimer()
  - Guard: return if timerInterval is already set
  - timerInterval = setInterval(tickTimer, 1000)

tickTimer()
  - gameState.elapsedSeconds = Math.min(gameState.elapsedSeconds + 1, 999)
  - Updates #timer textContent with zero-padded value
  - If elapsedSeconds >= 999: calls stopTimer()

stopTimer()
  - clearInterval(gameState.timerInterval)
  - gameState.timerInterval = null

resetTimerDisplay(value)
  - Formats value as zero-padded three-digit string
  - Sets textContent on #timer element
```

### Section 8 - Difficulty presets and reset (F007)

```
setDifficulty(name)
  - Reads DIFFICULTIES[name]; throws if unknown key
  - Updates gameState.rows, cols, totalMines
  - Calls initBoard(name)

newGame()
  - Reads currently checked radio button from #difficulty-controls
  - Calls setDifficulty(value)
```

### Section 9 - DOM rendering (F001)

```
renderBoard()
  - Removes any existing #board element from DOM (TD-03)
  - Removes any existing .end-overlay element from DOM
  - Creates div#board; sets CSS custom properties --cols and --rows as inline style
  - Iterates rows x cols; creates div.cell for each
    - Sets data-row, data-col attributes
    - Initial className: cell cell--unrevealed
  - Attaches click and contextmenu listeners on #board (TD-06)
  - Appends #board to #game-container
  - Calls updateMineCounter() and resetTimerDisplay(0)

updateCellDOM(row, col)
  - Gets cell = gameState.board[row][col]
  - Selects element via boardEl.querySelector with data-row and data-col attributes
  - Builds class string based on cell state:
    Unrevealed not flagged  ->  cell cell--unrevealed
    Flagged                 ->  cell cell--unrevealed cell--flagged
    Revealed mine           ->  cell cell--revealed cell--mine (+ cell--exploded if triggered)
    Revealed numbered       ->  cell cell--revealed cell--N  (N = adjacentMines, 1-8)
    Revealed empty          ->  cell cell--revealed cell--empty
  - Sets element.className
  - Sets element.textContent to digit string if numbered, else empty string
```

### Section 10 - Event handling bootstrap (F001, F004, F007)

```
handleCellClick(event)
  - target = event.target.closest("[data-row]")
  - Return early if target is null
  - Parse row, col from target.dataset
  - If gameState.firstClick: placeMines, startTimer, set firstClick = false
  - Call revealCell(row, col)

handleCellRightClick(event)
  - event.preventDefault()
  - Same target extraction
  - Call toggleFlag(row, col)

handleNewGame()
  - Calls newGame()

handleDifficultyChange(event)
  - Calls setDifficulty(event.target.value)

DOMContentLoaded callback
  - Calls initBoard("beginner")
  - Binds handleNewGame to #new-game click
  - Binds handleDifficultyChange to #difficulty-controls change
```

---

## Rendering Strategy

### CSS Grid board

```css
#board {
  display: grid;
  grid-template-columns: repeat(var(--cols), var(--cell-size));
  grid-template-rows:    repeat(var(--rows), var(--cell-size));
}
```

--cols and --rows are written as inline CSS custom properties on #board by renderBoard().
--cell-size defaults to 32px in the stylesheet.
A responsive rule reduces --cell-size for smaller viewports to satisfy Scenario 1.4.

### Cell CSS class matrix

| State              | Classes applied                                  |
|--------------------|--------------------------------------------------|
| Unrevealed         | cell cell--unrevealed                            |
| Revealed, empty    | cell cell--revealed cell--empty                  |
| Revealed, numbered | cell cell--revealed cell--N  (N = 1-8)           |
| Flagged            | cell cell--unrevealed cell--flagged              |
| Mine (game over)   | cell cell--revealed cell--mine                   |
| Exploded mine      | cell cell--revealed cell--mine cell--exploded    |

Number colours follow classic Minesweeper convention:
cell--1 blue, cell--2 green, cell--3 red, cell--4 dark blue,
cell--5 dark red, cell--6 teal, cell--7 black, cell--8 grey.

### Header bar HTML structure

```html
<header id="game-header">
  <span id="mine-counter">010</span>
  <div id="difficulty-controls">
    <label><input type="radio" name="difficulty" value="beginner" checked> Beginner</label>
    <label><input type="radio" name="difficulty" value="intermediate"> Intermediate</label>
    <label><input type="radio" name="difficulty" value="expert"> Expert</label>
  </div>
  <button id="new-game">New Game</button>
  <span id="timer">000</span>
</header>
<div id="game-container">
  <!-- #board inserted here by renderBoard() -->
</div>
```

---

## Event Handling Design

A single pair of delegated listeners sits on the #board container (TD-06):

```
#board  click        -> handleCellClick(e)
#board  contextmenu  -> handleCellRightClick(e)   // e.preventDefault() called first
```

Cell identity resolved via event.target.closest("[data-row]") - handles clicks on
child text nodes correctly.

---

## First-Click Safety Sequence

```
User left-clicks cell (r, c)
  |
  +- gameState.firstClick === true?
  |     YES: placeMines(board, rows, cols, totalMines, r, c)
  |          startTimer()
  |          gameState.firstClick = false
  |
  +- revealCell(r, c)
       |
       +- cell.mine? -> triggerLose(r, c)
       +- else       -> mark revealed, floodFill if empty, checkWin
```

---

## Testing Strategy

### Test harness (no external dependencies)

tests/harness.js shared across all test files:

```js
let passed = 0, failed = 0;
function assert(condition, message) {
  if (condition) { passed++; console.log("PASS " + message); }
  else           { failed++; console.error("FAIL " + message); }
}
function summary() {
  console.log(passed + " passed, " + failed + " failed");
}
```

tests/runner.html loads harness.js and each test file as <script type="module">.
Open in browser; results in console. For headless: Node.js v18+ with jsdom.

### Unit-testable functions (NFR-09)

| Function               | Testable without DOM          |
|------------------------|-------------------------------|
| buildEmptyBoard        | Yes - returns plain array     |
| placeMines             | Yes - operates on plain array |
| computeAdjacentCounts  | Yes - operates on plain array |
| floodFill              | Yes - works on mock board     |
| checkWin               | Yes - reads from gameState    |
| toggleFlag             | Yes - mutates gameState       |

DOM-dependent functions (renderBoard, updateCellDOM, showEndMessage) tested via
runner.html with document.querySelector assertions.

### Per-feature test file coverage

| File                          | Scenarios covered                                                    |
|-------------------------------|----------------------------------------------------------------------|
| test_F001_board_render.js     | 1.1-1.4: grid dimensions, header elements, cell CSS states           |
| test_F002_mine_placement.js   | 2.1-2.4: mine count, safe cell, no overlaps, adjacentMines correct   |
| test_F003_cell_reveal.js      | 3.1-3.5: single reveal, BFS flood-fill, skip flagged/revealed        |
| test_F004_flag_placement.js   | 4.1-4.5: toggle on/off, counter update, cell immune, menu suppress   |
| test_F005_win_lose.js         | 5.1-5.4: mines exposed, exploded class, win auto-flags, disabled     |
| test_F006_timer.js            | 6.1-6.5: start on first click, stop on end, reset, 999 cap          |
| test_F007_difficulty_reset.js | 7.1-7.5: three presets, teardown, timer/counter reset, no leak       |

---

## Implementation Order

The feature dependency graph mandates the following build sequence:

```
Step 1 - F001  HTML/CSS shell and board grid rendering
  Deliverables: index.html, style.css, game.js (renderBoard, updateCellDOM,
                resetTimerDisplay, event delegation skeleton)
  Gate: board dimensions match difficulty, all CSS class states visible, header present

Step 2 - F002  Mine placement and board initialisation
  Deliverables: buildEmptyBoard(), placeMines(), computeAdjacentCounts()
  Gate: mine count matches preset, no overlapping mines, safe cell guaranteed,
        adjacentMines correct for all cells

Step 3 - F003  Cell reveal and flood-fill
  Deliverables: revealCell(), floodFill() (iterative BFS queue)
  Gate: single numbered cell reveal, BFS expands through empty region to numbered
        border, flagged/revealed cells skipped, mine cell triggers lose path

Step 4 - F004  Flag placement and mine counter
  Deliverables: toggleFlag(), updateMineCounter(), contextmenu preventDefault
  Gate: flag toggles correctly, counter tracks totalMines - flaggedCount,
        flagged cell cannot be left-clicked, native context menu suppressed

Step 5 - F005  Win and lose condition detection
  Deliverables: checkWin(), triggerWin(), triggerLose(), showEndMessage()
  Gate: all mines shown on lose, exploded cell marked, interaction disabled,
        win auto-flags mines, overlay visible with correct message

Step 6 - F006  Elapsed-time timer
  Deliverables: startTimer(), tickTimer(), stopTimer(), resetTimerDisplay()
  Gate: timer 000 on load, starts on first click only, stops on win/lose,
        resets on new game, display capped at 999

Step 7 - F007  Difficulty presets and New Game reset
  Deliverables: DIFFICULTIES constant, setDifficulty(), newGame(), radio wiring
  Gate: three presets produce correct board dimensions and mine counts,
        timer and counter reset cleanly, no interval leak, selection persists
```

---

## Reuse Opportunities

This is a greenfield project with no existing codebase; there are no internal components
to reuse (reuse_count = 0). No framework, library, or prior module is available.

Intra-project sharing that eliminates duplication:
- The single gameState object is the shared source of truth for all seven features.
- CSS class naming convention defined once in style.css and consumed by all features.
- harness.js assert/summary utility shared across all seven test files.

---

## Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| BFS stack overflow on Expert board | Low | High | Iterative queue required (TD-01, NFR-05) |
| Timer interval leak across resets | Medium | Medium | stopTimer() in initBoard(); replace-container removes old listeners |
| event.target on child text node | Low | Medium | Use closest("[data-row]"), not target.dataset directly |
| Mine counter going negative | Expected | Low | Spec allows it (FR-07); no fix needed |
| CSS Grid compatibility | Low | Low | Universally supported in Chrome/Firefox/Edge latest |
| Expert board (16x30) viewport overflow | Low | Medium | Reduce --cell-size via CSS at narrow viewports |

---

## Blockers

None. All requirements are fully specified. The feature is self-contained with no external
dependencies, no third-party APIs, no database schema, and no credentials required.

---

## Quality Gates

Before marking each feature implementation complete:
- All acceptance criteria scenarios in the matching test file pass in the browser.
- No console.error output during normal gameplay.
- No stale intervals remain after three successive New Game cycles (check DevTools).
- HTML validates with no unclosed tags and no duplicate IDs.
- game.js has no undeclared or unused variables when reviewed manually.