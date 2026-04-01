# Implementation Plan

## Task List

- [ ] 1. Project scaffolding and configuration (P0)
- [ ] 1.1 Initialise Vite + React 18 + TypeScript project
  - Run `npm create vite@latest minesweeper -- --template react-ts`
  - Configure `tsconfig.json` with strict mode
  - Add Vitest and React Testing Library for unit/integration tests
  - Add Playwright for E2E tests
  - Set up CSS Modules support (default in Vite)
  - _Requirements: Foundation for all requirements_

- [ ] 1.2 Define shared types and difficulty configuration
  - Create `src/types.ts` with `Cell`, `CellState`, `GamePhase`, `GameState`, `Difficulty`
  - Create `src/config.ts` with `DIFFICULTY_CONFIG` for easy/medium/expert
  - Export from a barrel `src/index.ts`
  - _Requirements: 1.2, 1.3, 1.4_

- [ ] 2. Game engine — pure functions (P0)
- [ ] 2.1 Implement board creation and mine placement
  - `createEmptyBoard(rows, cols)` — returns 2-D array of hidden, mine-free cells
  - `placeMines(board, safeIndex, mineCount)` — Fisher-Yates shuffle excluding safeIndex
  - `computeAdjacentCounts(board)` — fills `adjacentMines` for every cell
  - Write unit tests for each function
  - _Requirements: 1.2, 1.3, 1.4, 3.1, 3.2_

- [ ] 2.2 Implement cell reveal and flood-fill
  - `revealCell(board, row, col)` — reveals cell; if `adjacentMines === 0` recursively reveals neighbours (BFS, not recursive to avoid stack overflow on large boards)
  - Guard: no-op if cell is flagged or already revealed
  - Write unit tests covering: single reveal, flood-fill expansion, numbered boundary
  - _Requirements: 2.1, 2.2, 2.3, 2.5, 2.6_

- [ ] 2.3 Implement flag/question mark toggling
  - `toggleFlag(board, row, col)` — cycles `hidden → flagged → question → hidden`
  - Guard: no-op if cell is revealed
  - Write unit tests for the full cycle
  - _Requirements: 4.1, 4.6_

- [ ] 2.4 Implement chord reveal
  - `chordReveal(board, row, col)` — counts adjacent flags; if count equals `cell.adjacentMines`, reveals all unflagged neighbours
  - Returns the updated board unchanged if count does not match
  - Write unit tests: correct chord triggers reveal; mismatch is a no-op; mine in unflagged neighbour is exposed
  - _Requirements: 8.1, 8.2, 8.3, 8.4_

- [ ] 2.5 Implement win/lose detection and board finalisation
  - `checkWin(board)` — true when every non-mine cell has `state === 'revealed'`
  - `flagAllMines(board)` — sets `state = 'flagged'` on all mine cells (used on win)
  - `revealAllMines(board, triggeredRow, triggeredCol)` — reveals all mines, marks triggered cell distinctly (used on lose)
  - Write unit tests for each
  - _Requirements: 5.1, 5.2_

- [ ] 3. State management — useGame hook (P0)
- [ ] 3.1 Implement reducer and core hook
  - Create `src/hooks/useGame.ts` with `useReducer` handling: `INIT`, `REVEAL`, `TOGGLE_FLAG`, `TICK`, `RESTART`
  - `REVEAL` on `phase === 'waiting'`: call `placeMines` + `computeAdjacentCounts` first (first-click safety)
  - `REVEAL` on `phase === 'playing'`: detect chord (cell already revealed) vs normal reveal; then call `checkWin`
  - `TOGGLE_FLAG`: update `minesRemaining` counter
  - Write integration tests covering first-click safety, win path, lose path
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 5.1, 5.2, 5.5_

- [ ] 3.2 Integrate timer logic
  - Start `setInterval` (1-second tick → dispatch `TICK`) when `phase` transitions to `'playing'`
  - Clear interval when `phase` transitions to `'won'` or `'lost'`
  - Clear interval on `RESTART` / `INIT`
  - Write integration test: timer increments during play, stops on game end
  - _Requirements: 6.1, 6.2, 6.3, 6.5_

- [ ] 3.3 Integrate best times persistence
  - On `checkWin === true`: call `saveBestTime(difficulty, elapsed)` only if new time beats stored best
  - Expose `bestTimes` from the hook (loaded from localStorage on mount)
  - Expose `resetBestTimes` action
  - Write integration tests: best time saved on win, not overwritten if slower
  - _Requirements: 7.1, 7.2, 7.3, 7.4_

- [ ] 4. localStorage helper (P0)
- [ ] 4.1 Implement best times storage module
  - Create `src/storage/bestTimes.ts`
  - `loadBestTimes()` — parse JSON from localStorage; return null values for missing keys; catch `SecurityError` and `SyntaxError`
  - `saveBestTime(difficulty, seconds)` — merge into existing record
  - `clearBestTimes()` — remove key from localStorage
  - Write unit tests with mock localStorage
  - _Requirements: 7.1, 7.2, 7.3, 7.4_

- [ ] 5. UI components (P1)
- [ ] 5.1 Build Cell component
  - Render correct visual for each `CellState`: hidden (button), revealed (number or blank), flagged (flag icon), question (? icon), mine-triggered (red mine), mine-revealed (mine icon)
  - Apply colour per digit (1=blue, 2=green, 3=red, 4=darkblue, 5=darkred, 6=teal, 7=black, 8=grey) via CSS custom properties
  - Left-click → `reveal(row, col)`; right-click → `toggleFlag(row, col)` (prevent context menu)
  - Touch: `onContextMenu` fires on long-press on mobile — use it for flag
  - _Requirements: 2.1, 2.3, 4.1, 4.4, 4.5, 5.1_

- [ ] 5.2 Build Board component
  - Render `Cell` grid using CSS Grid (`grid-template-columns: repeat(cols, 1fr)`)
  - Pass `reveal` and `toggleFlag` callbacks from `useGame`
  - Disable all interactions when `phase === 'won' || phase === 'lost'`
  - _Requirements: 2.5, 5.5_

- [ ] 5.3 Build Header component (MineCounter + Timer)
  - `MineCounter`: display `minesRemaining` (can be negative); leading zeros to 3 digits; red LED-style font
  - `Timer`: display `elapsed` seconds; leading zeros to 3 digits; same style
  - _Requirements: 6.2, 6.4, 6.5_

- [ ] 5.4 Build DifficultySelector component
  - Three buttons: Easy / Medium / Expert; highlight active difficulty
  - Show best time below each button if available (e.g. "Best: 42s")
  - "Reset Records" link clears best times with confirmation
  - Confirm before changing difficulty mid-game (browser `confirm()` is acceptable here)
  - _Requirements: 1.1, 1.5, 1.6, 7.2, 7.4_

- [ ] 5.5 Build GameOverlay component
  - Rendered on top of board when `phase === 'won'` or `phase === 'lost'`
  - Win: green background, "You won! 🎉", time display, new-best indicator if applicable
  - Lose: red background, "Game over", "Play Again" button
  - "Play Again" dispatches `RESTART`
  - _Requirements: 5.2, 5.3, 5.4_

- [ ] 6. App assembly and styling (P1)
- [ ] 6.1 Compose App component
  - Import `useGame`; wire all callbacks to child components
  - Render: `DifficultySelector`, `Header`, `Board`, `GameOverlay` (conditional)
  - _Requirements: All UI requirements_

- [ ] 6.2 Implement responsive CSS
  - Cell size: `clamp(24px, 5vw, 36px)` so Expert fits on small screens
  - `prefers-color-scheme: dark` variant swapping CSS custom property values
  - No horizontal scrollbar on 320 px wide viewport for Easy and Medium; Expert scrolls horizontally on very small screens with `overflow-x: auto` on the board wrapper
  - _Requirements: Non-functional: mobile responsiveness_

- [ ] 7. Testing (P2)
- [ ] 7.1 Complete unit test suite
  - Ensure all engine functions have ≥ 90 % branch coverage
  - Add edge-case tests: 1×1 board, all cells revealed except one mine
  - _Requirements: All engine requirements_

- [ ] 7.2 Complete integration test suite
  - Full win game flow via RTL (simulate clicks to clear a known board fixture)
  - Full lose flow
  - Timer behaviour
  - Best time persistence
  - _Requirements: 3.1–3.4, 5.1–5.5, 6.1–6.5, 7.1–7.4_

- [ ] 7.3 Complete E2E test suite (Playwright)
  - Easy game: play through to win overlay on desktop (1280 px)
  - Expert board renders without JavaScript errors on 1280 px
  - Mobile (375 px): reveal and flag a cell via touch
  - Best time persists after page reload
  - _Requirements: 1.2–1.4, 2.1, 4.1, 7.1–7.2_

## Requirements Coverage Summary

All requirements from the requirements document are covered:
- **Requirement 1 (Difficulty Levels)**: Tasks 1.2, 3.1, 5.4
- **Requirement 2 (Cell Reveal)**: Tasks 2.2, 3.1, 5.1, 5.2
- **Requirement 3 (First-Click Safety)**: Tasks 2.1, 3.1
- **Requirement 4 (Flags and Question Marks)**: Tasks 2.3, 3.1, 5.1
- **Requirement 5 (Win and Lose)**: Tasks 2.5, 3.1, 5.5
- **Requirement 6 (Timer and Mine Counter)**: Tasks 3.2, 5.3
- **Requirement 7 (Best Times)**: Tasks 4.1, 3.3, 5.4
- **Requirement 8 (Chord Reveal)**: Tasks 2.4, 3.1, 5.1
