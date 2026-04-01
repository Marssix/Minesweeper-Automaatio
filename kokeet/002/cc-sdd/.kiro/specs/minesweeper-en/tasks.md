# Implementation Plan

## Task List

- [ ] 1. Project setup and foundation
- [ ] 1.1 Initialise Vite + React + TypeScript project
  - Scaffold project with `npm create vite@latest minesweeper -- --template react-ts`
  - Install dependencies: zustand, vitest, @testing-library/react, @testing-library/user-event, @testing-library/jest-dom, jsdom
  - Configure `vitest.config.ts` with jsdom environment and setupFiles
  - Configure `tsconfig.json` strict mode and path aliases
  - Create project folder structure: `src/components/`, `src/logic/`, `src/store/`, `src/types/`
  - _Requirements: Foundation for all requirements_

- [ ] 1.2 Define shared types
  - Create `src/types/game.ts` with `Cell`, `CellState`, `GameStatus`, `DifficultyConfig` interfaces
  - Define `PRESETS` constant for Beginner / Intermediate / Expert configurations
  - Export all types from `src/types/index.ts`
  - _Requirements: Foundation for all requirements_

- [ ] 2. Pure game logic (P0 — no UI dependency)
- [ ] 2.1 Implement `placeMines` and `computeAdjacency`
  - Write `src/logic/board.ts` with `createEmptyBoard`, `placeMines`, `computeAdjacency`
  - `placeMines` must exclude safe cell and its up-to-8 neighbours
  - `computeAdjacency` iterates all non-mine cells and counts mine neighbours
  - Write unit tests in `src/logic/board.test.ts`
  - _Requirements: 2.1, 2.2, 2.3_

- [ ] 2.2 Implement `revealFrom` (flood-fill BFS)
  - Write `revealFrom` in `src/logic/reveal.ts`
  - BFS stops at numbered cells (reveals them but does not recurse)
  - Returns a new `Cell[]` without mutating input
  - Write unit tests covering corner, edge, interior, and empty-board scenarios
  - _Requirements: 4.1, 4.2, 4.3, 4.4_

- [ ] 2.3 Implement `chordReveal`
  - Write `chordReveal` in `src/logic/reveal.ts`
  - Only activates when flagged-neighbour count equals cell's `adjacentMines`
  - Calls `revealFrom` on each non-flagged, unrevealed neighbour
  - Write unit tests for: correct activation condition, no-op when count mismatches, mine detonation during chord
  - _Requirements: 3.5_

- [ ] 2.4 Implement win/loss helpers
  - Write `checkWin`, `revealAllMines` in `src/logic/gameStatus.ts`
  - `revealAllMines` sets `isDetonated` on the clicked mine, `isWrongFlag` on non-mine flagged cells, reveals all mines
  - Write unit tests for win detection edge cases and loss display
  - _Requirements: 5.1, 5.2, 5.5_

- [ ] 3. Zustand game store (P0 — depends on task 2)
- [ ] 3.1 Implement core store with `newGame` and `leftClick`
  - Create `src/store/gameStore.ts` with full `GameStore` interface
  - `newGame` resets all state to IDLE with empty board matching difficulty config
  - `leftClick` in IDLE: calls `placeMines` → `computeAdjacency` → `revealFrom`, transitions to PLAYING, starts timer via `setInterval`
  - `leftClick` in PLAYING: handles chord-click on revealed numbered cells; calls `revealFrom` otherwise; checks win after each reveal
  - _Requirements: 2.1, 3.1, 4.1–4.4, 5.2, 6.1_

- [ ] 3.2 Implement `rightClick`, `setDifficulty`, and timer
  - `rightClick`: toggles flag ↔ unrevealed; no-op on revealed cells or during IDLE/end states
  - `setDifficulty`: stores new config and immediately starts a new game
  - `_tick`: increments `elapsedSeconds` each second while status is PLAYING
  - Ensure `clearInterval` is called on game end (won/lost) and new game
  - _Requirements: 3.2, 3.3, 5.3, 6.1–6.6, 7.1, 7.2_

- [ ] 4. UI components (P1 — depends on task 3)
- [ ] 4.1 Build `<Cell />` component
  - Render correct visual class for each `CellState` + `isMine` + `isDetonated` + `isWrongFlag`
  - Handle `onContextMenu` (prevent default, fire `onRightClick`)
  - Add `aria-label` describing row, col, and current state
  - Write RTL tests for all visual states
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.6, 4.2, 4.3_

- [ ] 4.2 Build `<Board />` component
  - Render a CSS grid with `grid-template-columns` based on `cols` prop
  - Map flat `cells[]` to `<Cell>` components via `row * cols + col` indexing
  - Pass `onLeftClick` and `onRightClick` closures with correct (row, col) coordinates
  - Write RTL test: right-click cell calls `onRightClick`, not `onLeftClick`
  - _Requirements: 1.1, 1.2_

- [ ] 4.3 Build `<Header />` component
  - Display mine counter (left), reset button (center emoji), timer (right)
  - Reset button emoji changes by `GameStatus`: idle/playing → 🙂, won → 😎, lost → 😵
  - Mine counter and timer styled as segmented LCD-style displays
  - Write RTL tests for counter value, timer value, and reset button click
  - _Requirements: 6.3, 6.4, 6.5, 6.6, 7.1, 7.4_

- [ ] 4.4 Build `<DifficultySelector />` component
  - Radio group for Beginner / Intermediate / Expert / Custom
  - Custom option reveals numeric inputs for rows, cols, mineCount with inline validation
  - Disable Start/Apply button when custom values are invalid
  - Write RTL tests for validation messages and button disabled state
  - _Requirements: 1.3, 1.4, 1.5, 1.6_

- [ ] 4.5 Compose `<App />` root component
  - Render `<Header>`, `<DifficultySelector>`, `<Board>` using store selectors
  - Wire all `onLeftClick`, `onRightClick`, `onReset`, `onChange` callbacks to store actions
  - Add global CSS reset and base styles in `src/index.css`
  - _Requirements: All UI requirements_

- [ ] 5. Styling (P1 — parallel with task 4)
- [ ] 5.1 Style the game board and cells
  - CSS Modules for `Board.module.css` and `Cell.module.css`
  - Classic raised/sunken border style for unrevealed/revealed cells
  - Number colours: 1→blue, 2→green, 3→red, 4→darkblue, 5→darkred, 6→teal, 7→black, 8→grey
  - Flag emoji and mine emoji for flagged/mine cells
  - Detonated mine cell highlighted in red background
  - _Requirements: 3.1, 3.2, 4.2, 4.3, 5.1_

- [ ] 5.2 Style header and difficulty selector
  - LCD-style counter boxes for mine count and timer (monospace, dark background, red digits)
  - Responsive layout so the board doesn't overflow on smaller screens (horizontal scroll if needed)
  - _Requirements: 6.3–6.6_

- [ ] 6. Accessibility and polish (P2)
- [ ] 6.1 Keyboard navigation
  - Arrow-key focus movement across the board
  - Enter/Space to left-click; `f` key to flag the focused cell
  - Focus ring visible at all times
  - _Requirements: Design accessibility section_

- [ ] 6.2 ARIA and screen-reader support
  - `role="grid"` on Board, `role="gridcell"` on each Cell
  - Announce game-over status via `aria-live` region
  - Ensure colour is not the sole visual indicator (add symbol/pattern fallback)
  - _Requirements: Design accessibility section_

- [ ] 7. Tests and quality gates (P2 — parallel with task 6)
- [ ] 7.1 Complete unit test coverage for all logic functions
  - 100% branch coverage for `placeMines`, `revealFrom`, `chordReveal`, `checkWin`, `revealAllMines`
  - Edge cases: 1×1 board, all cells mines except one, custom board maximum size
  - _Requirements: All game logic requirements_

- [ ] 7.2 Integration tests for full game flows
  - Test: new game → first click → board initialised → click all safe cells → win state
  - Test: new game → first click → click mine → loss state → all mines revealed
  - Test: flag 10 cells → mine counter shows 0; unflag one → shows 1
  - _Requirements: 5.1, 5.2, 6.4, 6.5_

- [ ] 7.3 Build and verify production bundle
  - Run `npm run build`; verify no TypeScript errors, no console warnings
  - Confirm `dist/` loads correctly by running `npm run preview`
  - _Requirements: All_

## Requirements Coverage Summary

- **Requirement 1 (Game Board)**: Tasks 1.2, 3.1, 4.2, 4.4, 4.5
- **Requirement 2 (Mine Placement)**: Tasks 2.1, 3.1
- **Requirement 3 (Cell Interaction)**: Tasks 2.3, 3.2, 4.1, 6.1
- **Requirement 4 (Cell Reveal Logic)**: Tasks 2.2, 4.1, 5.1
- **Requirement 5 (Win and Loss)**: Tasks 2.4, 3.1, 7.2
- **Requirement 6 (Timer and Mine Counter)**: Tasks 3.2, 4.3, 5.2
- **Requirement 7 (New Game Control)**: Tasks 3.2, 4.3, 4.4
