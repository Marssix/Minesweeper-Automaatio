# Implementation Plan

## Task Overview
Build a standalone browser Minesweeper in a single `index.html` file with embedded CSS and JS. No build step, no external dependencies.

## Steering Document Compliance
- Single file → maximum portability (NFR-1)
- Vanilla JS class-free approach → minimal complexity
- CSS Grid for board layout → responsive by default

## Atomic Task Requirements
Each task touches 1–2 concerns within the same file and has one testable outcome.

---

## Tasks

- [x] 1. Create HTML skeleton with controls, header, board, and message area
  - File: minesweeper-spec/index.html
  - Add `<select>` for difficulty, custom inputs, New Game button
  - Add header with mine LCD, smiley button, timer LCD
  - Add `<div id="board" role="grid">`
  - Add `<div id="message" aria-live="polite">`
  - _Requirements: US-1, NFR-3_

- [x] 2. Add CSS: layout, classic 3D cell styling, number colours, responsive breakpoint
  - File: minesweeper-spec/index.html (style block)
  - Raised unrevealed cells (white/gray border trick)
  - Flat revealed cells, mine-hit red background
  - Number colour variables for 1–8
  - Media query ≤400px → 24px cells
  - _Requirements: NFR-4, US-2, US-5_

- [x] 3. Implement game state initialisation (`initGame`)
  - File: minesweeper-spec/index.html (script block)
  - Create 2D grid of cell objects `{hasMine, adjacentMines, state, isHit, isWrongFlag}`
  - Reset all counters, stop timer, set status = IDLE
  - _Requirements: US-1_

- [x] 4. Implement safe mine placement (`placeMines`)
  - File: minesweeper-spec/index.html (script block)
  - Exclude clicked cell + 8 neighbours from mine pool
  - Fisher-Yates shuffle; assign first N as mines
  - Compute `adjacentMines` for every non-mine cell
  - _Requirements: US-7_

- [x] 5. Implement iterative flood-fill reveal (`floodFill` + `revealCell`)
  - File: minesweeper-spec/index.html (script block)
  - `revealCell`: guard states, trigger first-click mine placement, start timer
  - `floodFill`: iterative BFS stack; reveal empty neighbours recursively
  - _Requirements: US-2, US-6_

- [x] 6. Implement flag toggle, win check, and game-end logic
  - File: minesweeper-spec/index.html (script block)
  - `toggleFlag`: cycle UNREVEALED ↔ FLAGGED, update minesLeft
  - `checkWin`: revealedCount == total non-mine cells
  - `endGame(won)`: reveal mines on loss, flag remaining on win, stop timer
  - _Requirements: US-3, US-4, US-5_

- [x] 7. Implement render function and LCD helpers
  - File: minesweeper-spec/index.html (script block)
  - `render()`: rebuild board DOM via `grid-template-columns`, set classes/aria-labels
  - `updateMineCounter()` / `updateTimerDisplay()`: pad to 3 digits
  - `setSmiley()` / `updateMessage()`: smiley emoji + status text
  - _Requirements: US-3, US-4, US-5, US-6, NFR-3_

- [x] 8. Wire up event handlers (mouse + keyboard)
  - File: minesweeper-spec/index.html (script block)
  - Board: click → revealCell, contextmenu → toggleFlag
  - Board keydown: Enter/Space → reveal, F → flag, Arrow keys → focus navigation
  - Smiley + New Game button → startNewGame
  - Difficulty select → show/hide custom controls, clamp custom values
  - _Requirements: US-1, US-2, US-3, NFR-3_
