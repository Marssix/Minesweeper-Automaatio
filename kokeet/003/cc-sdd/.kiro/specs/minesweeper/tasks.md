# Implementation Plan

## Minesweeper — Task Breakdown

---

- [x] 1. Set up project file structure and static scaffolding
- [x] 1.1 Create the three project files with baseline HTML structure
  - Create `index.html` with a `<head>` linking `style.css` and `game.js`, a `<body>` containing the HUD region (`#hud`) and the board container (`#board`).
  - Create an empty `style.css` and an empty `game.js` to confirm the wiring loads without errors in a browser.
  - _Requirements: 1.3_

- [x] 1.2 (P) Build the basic visual layout in CSS
  - Style the HUD row (difficulty selector, mine counter, reset button, timer) as a horizontal flex container.
  - Style the board as a CSS grid / table where each cell is a square with a fixed size.
  - Define placeholder classes: `.cell`, `.cell.revealed`, `.cell.flagged`, `.cell.mine`, `.cell.detonated`, `.cell.count-1` through `.cell.count-8`.
  - _Requirements: 1.3_

---

- [x] 2. Implement the GameState model
- [x] 2.1 Build the board data structure and difficulty configuration
  - Implement the `DIFFICULTIES` constant holding Beginner, Intermediate, and Expert grid/mine configs.
  - Implement `GameState` construction: initialise an empty 2D cell array, set phase to `ready`, set difficulty to Beginner by default, and reset elapsed seconds and flag count to zero.
  - Expose a `getBoard()` method that returns a `CellView` 2D array (omitting `isMine` while phase is `playing`).
  - _Requirements: 1.1, 1.3_

- [x] 2.2 Implement deferred mine placement
  - Add a `placeMines(excludeRow, excludeCol)` method that places the correct number of mines using Fisher-Yates shuffle over all eligible cell indices, excluding the clicked cell and its (up to 8) neighbours.
  - Guard the method so it is a no-op if called more than once per game.
  - After placement, compute `adjacentMines` counts for every non-mine cell.
  - _Requirements: 1.4, 1.5_

- [x] 2.3 Implement cell state mutations
  - Add `revealCell(row, col)` — marks the cell as revealed and returns the updated cell.
  - Add `toggleFlag(row, col)` — toggles the flag on the cell and updates the internal flag count.
  - Add `getMineCount()` — returns `difficulty.mines - flagCount`.
  - _Requirements: 2.1, 4.1, 4.2, 4.3_

- [x] 2.4 Implement timer management
  - Add `startTimer(onTick)` — starts a 1-second `setInterval` calling `onTick(elapsedSeconds)` each tick; clears any existing interval first.
  - Add `stopTimer()` — clears the interval.
  - Add `resetTimer()` — stops timer and resets elapsed seconds to zero.
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

- [x] 2.5 Implement win/loss detection
  - Add `isWin()` — returns true when every non-mine cell is revealed.
  - Add `setPhase(phase)` — updates the phase field.
  - Add `revealAllMines(detonatedRow, detonatedCol)` — marks all mine cells as revealed; marks the detonated cell with `isDetonated = true`.
  - Add `flagAllMines()` — flags every unflagged mine cell (used on win).
  - _Requirements: 3.1, 3.2, 5.1, 5.5_

---

- [x] 3. Implement the GameController
- [x] 3.1 Wire difficulty selection and reset
  - Implement `setDifficulty(level)` — updates the difficulty on `GameState` and calls `resetGame()`.
  - Implement `resetGame()` — tells `GameState` to reinitialise the board, resets the timer, resets the mine counter, triggers a full board re-render via `BoardRenderer`, and hides any end-game message via `UIController`.
  - _Requirements: 1.2, 7.1, 7.2, 7.3, 7.4, 7.5_

- [x] 3.2 Implement the reveal action with first-click mine placement
  - Implement `handleCellClick(row, col)` with the following guards: phase must be `ready` or `playing`; cell must not be flagged; cell must not already be revealed.
  - On the first click (phase is `ready`): call `GameState.placeMines(row, col)`, start the timer (passing the `UIController.updateTimer` callback), and set phase to `playing`.
  - Reveal the clicked cell via `GameState.revealCell`.
  - If the cell is a mine, enter loss sequence (task 3.4).
  - Otherwise run flood-fill BFS (task 3.3), then check win condition.
  - _Requirements: 1.4, 2.1, 2.4, 2.5, 6.2_

- [x] 3.3 Implement flood-fill BFS auto-reveal
  - Inside `handleCellClick`, after revealing a zero-count cell, run an iterative BFS queue.
  - Enqueue all unrevealed, unflagged neighbours of every zero-count cell visited.
  - Reveal each dequeued cell; enqueue its neighbours if it also has zero adjacent mines.
  - Collect all newly revealed cells and pass them to `BoardRenderer.renderCells`.
  - _Requirements: 2.2, 2.3_

- [x] 3.4 Implement loss and win sequences
  - Loss: call `GameState.revealAllMines`, stop the timer, set phase to `lost`, trigger a full board re-render, show a loss message.
  - Win: call `GameState.flagAllMines`, stop the timer, set phase to `won`, update the mine counter display to 0, trigger a board re-render, show a win message.
  - Both sequences must prevent further cell interaction (phase guard in 3.2 and 3.5 already blocks this).
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 5.1, 5.2, 5.3, 5.4, 5.5_

- [x] 3.5 Implement the flag toggle action
  - Implement `handleCellRightClick(row, col)` with guards: phase must be `ready` or `playing`; cell must not be revealed.
  - Call `GameState.toggleFlag(row, col)` and update the mine counter display via `UIController.updateMineCounter`.
  - Re-render only the affected cell via `BoardRenderer.renderCells`.
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

---

- [x] 4. Implement BoardRenderer
- [x] 4.1 Build full board render
  - Implement `renderBoard(cellViews)` — clears the `#board` element and rebuilds the full `<table>` from the 2D `cellViews` array.
  - Attach `click` listener on each `<td>` calling `onCellClick(row, col)`.
  - Attach `contextmenu` listener on each `<td>` calling `onCellRightClick(row, col)` with `event.preventDefault()`.
  - _Requirements: 1.3_

- [x] 4.2 Build partial cell render
  - Implement `renderCells(cells)` — for each `CellView` in the array, update only that `<td>` element's classes and inner text without rebuilding the whole table.
  - Apply CSS classes: `revealed`, `flagged`, `mine`, `detonated`, `count-N` based on cell state.
  - Display the adjacent mine count as text content when the cell is revealed and `adjacentMines > 0`.
  - Display a flag symbol (e.g., `🚩`) when `isFlagged`.
  - Display a mine symbol (e.g., `💣`) when `isMine && isRevealed`.
  - _Requirements: 2.3, 3.2, 3.3, 4.2_

---

- [x] 5. Implement UIController
- [x] 5.1 (P) Build HUD DOM wiring
  - Implement `UIController` constructor: accept references to `#difficulty-select`, `#mine-counter`, `#timer`, `#reset-btn`, and `#message`, plus `onReset` and `onDifficultyChange` callbacks.
  - Attach `change` listener on difficulty selector calling `onDifficultyChange(value)`.
  - Attach `click` listener on reset button calling `onReset()`.
  - _Requirements: 1.1, 1.2, 7.1, 7.2_

- [x] 5.2 (P) Build HUD update methods
  - Implement `updateMineCounter(count)` — sets the text of `#mine-counter`.
  - Implement `updateTimer(seconds)` — sets the text of `#timer` (display up to 999 seconds).
  - Implement `showWinMessage()` / `showLossMessage()` — show a win or loss banner in `#message`.
  - Implement `hideMessage()` — clear the `#message` content.
  - _Requirements: 4.5, 5.3, 6.1, 6.5_

---

- [x] 6. Integrate all modules and wire the application entry point
- [x] 6.1 Bootstrap the application in game.js
  - At the bottom of `game.js`, instantiate `GameState`, `BoardRenderer`, `UIController`, and `GameController`, wiring callbacks between them.
  - Call `resetGame()` on page load to render the initial Beginner board.
  - Verify that a full game cycle (select difficulty → first click → play to win or loss → reset) works end-to-end in the browser.
  - _Requirements: 1.1, 1.2, 1.3, 7.1, 7.2_

- [x] 6.2 Smoke-test all seven requirement groups manually
  - Confirm Beginner/Intermediate/Expert boards render with correct dimensions and mine counts (Req 1).
  - Confirm first click never detonates (test 10+ times per difficulty) (Req 1.4).
  - Confirm flood-fill reveals connected zero regions (Req 2.2).
  - Confirm loss reveals all mines and highlights detonated cell (Req 3).
  - Confirm flag counter decrements/increments and prevents accidental reveals (Req 4).
  - Confirm win flags all remaining mines and shows win message (Req 5).
  - Confirm timer starts on first click and stops on win/loss (Req 6).
  - Confirm reset restores board, counter, and timer to clean state (Req 7).
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 2.1, 2.2, 2.3, 2.4, 2.5, 3.1, 3.2, 3.3, 3.4, 3.5, 4.1, 4.2, 4.3, 4.4, 4.5, 5.1, 5.2, 5.3, 5.4, 5.5, 6.1, 6.2, 6.3, 6.4, 6.5, 7.1, 7.2, 7.3, 7.4, 7.5_

---

- [x]* 7. Write unit tests for core game logic
- [x]* 7.1 Unit test GameState mine placement
  - Verify mine count equals `difficulty.mines` after `placeMines`.
  - Verify excluded zone (clicked cell + 8 neighbours) contains no mines for corner, edge, and centre cells.
  - _Requirements: 1.4, 1.5_

- [x]* 7.2 Unit test flood-fill and win/loss detection
  - Verify BFS reveals the correct set of connected zero-count cells.
  - Verify `isWin()` returns true only when all non-mine cells are revealed.
  - Verify a loss on mine click sets phase to `lost` and marks the correct cell as detonated.
  - _Requirements: 2.2, 3.1, 5.1_
