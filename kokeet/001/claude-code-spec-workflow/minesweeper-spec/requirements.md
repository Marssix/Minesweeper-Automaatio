# Requirements: Minesweeper

## Overview

Classic Minesweeper browser game implemented as a standalone HTML/CSS/JavaScript application. The player uncovers cells on a grid while avoiding hidden mines. The game features configurable difficulty, flood-fill reveal, flag placement, win/loss detection, and a timer.

## User Stories

### US-1: Start a Game
As a player, I want to start a new Minesweeper game with a chosen difficulty, so that I can play at a challenge level that suits me.

**Acceptance Criteria:**
- WHEN the page loads, THEN the player sees a difficulty selection (Easy, Medium, Hard, Custom)
- WHEN the player selects a difficulty, THEN the grid is generated with the appropriate size and mine count
- WHEN the player clicks "New Game", THEN the board resets and a new game starts

| Difficulty | Grid Size | Mines |
|------------|-----------|-------|
| Easy       | 9×9       | 10    |
| Medium     | 16×16     | 40    |
| Hard       | 30×16     | 99    |
| Custom     | 8–30 cols, 8–24 rows, 1–(cols×rows−1) mines | user-defined |

### US-2: Reveal a Cell
As a player, I want to click a cell to reveal it, so that I can discover the board and find safe areas.

**Acceptance Criteria:**
- WHEN a player left-clicks an unrevealed cell, THEN the cell is revealed
- IF the revealed cell contains a mine, THEN the game ends immediately (loss)
- IF the revealed cell has 0 adjacent mines, THEN all connected empty cells are automatically revealed (flood-fill)
- IF the revealed cell has ≥1 adjacent mines, THEN only that cell is revealed and the count is displayed
- WHEN a cell is revealed, THEN it cannot be clicked again

### US-3: Place a Flag
As a player, I want to right-click a cell to place or remove a flag, so that I can mark suspected mine locations.

**Acceptance Criteria:**
- WHEN a player right-clicks an unrevealed, unflagged cell, THEN a flag icon is placed on it
- WHEN a player right-clicks a flagged cell, THEN the flag is removed
- WHEN a cell is flagged, THEN left-clicking it has no effect
- WHEN a flag is placed or removed, THEN the remaining mine counter updates accordingly

### US-4: Win the Game
As a player, I want to win by revealing all non-mine cells, so that I get a sense of accomplishment.

**Acceptance Criteria:**
- WHEN all non-mine cells are revealed, THEN the game ends with a win state
- WHEN the player wins, THEN a congratulations message is displayed
- WHEN the player wins, THEN the timer stops and the final time is shown
- WHEN the player wins, THEN all unflagged mines are automatically flagged

### US-5: Lose the Game
As a player, I want clear feedback when I hit a mine, so that I know the game is over.

**Acceptance Criteria:**
- WHEN a player reveals a mine cell, THEN the game ends with a loss state
- WHEN the game is lost, THEN all mine locations are revealed
- WHEN the game is lost, THEN incorrectly flagged cells are marked with an X
- WHEN the game is lost, THEN the clicked mine cell is highlighted in red
- WHEN the game is lost, THEN no further interaction is possible

### US-6: Track Time
As a player, I want a visible timer, so that I can track how fast I solve the board.

**Acceptance Criteria:**
- WHEN the player reveals the first cell, THEN the timer starts
- WHILE the game is in progress, THEN the timer displays elapsed seconds
- WHEN the game ends (win or loss), THEN the timer stops
- WHEN a new game starts, THEN the timer resets to 0

### US-7: Safe First Click
As a player, I want my first click to never hit a mine, so that the game does not end immediately.

**Acceptance Criteria:**
- WHEN the player makes their first click, THEN mines are placed AFTER the click, ensuring the clicked cell is mine-free
- WHEN using flood-fill logic, THEN the first click ideally opens a multi-cell area (the first-click cell and its 8 neighbours are mine-free if possible)

## Non-Functional Requirements

### NFR-1: Platform
- Runs entirely in the browser with no backend (plain HTML + CSS + JS or TypeScript compiled to JS)
- No external runtime dependencies (no frameworks required)

### NFR-2: Performance
- Grid generation and mine placement complete in <50ms for all built-in difficulties
- Flood-fill reveal completes in <100ms for the largest grid (30×16)

### NFR-3: Accessibility
- Keyboard navigation: Tab to focus cells, Enter/Space to reveal, Shift+Enter to flag
- ARIA labels on cells indicating state (unrevealed, revealed N, flagged, mine)
- Colour-blind-friendly mine/flag icons (icons supplement colour, not replace it)

### NFR-4: Responsive Design
- Playable on screens ≥320px wide
- Cell size scales to fit the viewport without horizontal scrolling

## Out of Scope

- High-score persistence (localStorage or server)
- Multiplayer
- Undo / hint functionality
- Animations beyond CSS transitions
