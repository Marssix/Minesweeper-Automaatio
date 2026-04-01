# Feature Specification: Minesweeper Browser Game

**Feature Branch**: `001-minesweeper`
**Created**: 2026-03-29
**Status**: Draft
**Input**: User description: "Minesweeper-peli selaimessa. Klassinen miinaharava-peli, jossa pelaaja paljastaa ruutuja 9x9 ruudukossa (10 miinaa). Peli päättyy voittoon kun kaikki ei-miinaruudut on paljastettu, tai häviöön kun osuu miinaan. Liputtamistoiminto hiiren oikealla napilla. Ajastin ja miinojen laskuri. Pelattavissa modernissa selaimessa ilman palvelinpuolta (puhdas HTML/CSS/JS)."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Reveal a Cell (Priority: P1)

A player opens the game in a browser and clicks on a cell on the 9x9 grid to reveal it. If the cell is safe, it shows either a blank or a number indicating how many mines are adjacent. If the cell is a mine, the game ends in a loss and all mines are revealed.

**Why this priority**: Core gameplay mechanic — without cell revealing, there is no game. Everything else builds on this.

**Independent Test**: Can be fully tested by loading the page and left-clicking cells; delivers a functional (if unpolished) game.

**Acceptance Scenarios**:

1. **Given** a fresh game board, **When** the player left-clicks a cell with no adjacent mines, **Then** the cell is revealed as blank and all connected blank cells and their numbered borders are recursively revealed (flood fill).
2. **Given** a fresh game board, **When** the player left-clicks a cell adjacent to one or more mines, **Then** the cell reveals the count (1–8) of adjacent mines.
3. **Given** a fresh game board, **When** the player left-clicks a cell that contains a mine, **Then** the game ends in a loss, all mine locations are shown, and a game-over message is displayed.
4. **Given** a revealed cell, **When** the player left-clicks it again, **Then** nothing happens (already revealed cells cannot be re-clicked).

---

### User Story 2 - Flag a Suspected Mine (Priority: P2)

A player right-clicks an unrevealed cell to place or remove a flag, marking it as a suspected mine. The mine counter updates accordingly.

**Why this priority**: Flagging is essential for strategy and completing the game without accidental mine clicks.

**Independent Test**: Can be tested by right-clicking unrevealed cells; flag icons appear/disappear and the mine counter changes.

**Acceptance Scenarios**:

1. **Given** an unrevealed, unflagged cell, **When** the player right-clicks it, **Then** a flag icon appears on the cell and the remaining-mine counter decreases by 1.
2. **Given** a flagged cell, **When** the player right-clicks it again, **Then** the flag is removed and the remaining-mine counter increases by 1.
3. **Given** a flagged cell, **When** the player left-clicks it, **Then** nothing happens (flagged cells cannot be accidentally revealed).
4. **Given** the mine counter showing 0, **When** the player right-clicks an unflagged cell, **Then** no new flag is placed (cannot flag more cells than there are mines).

---

### User Story 3 - Win the Game (Priority: P2)

A player successfully reveals all non-mine cells without triggering any mine, and the game ends with a win message.

**Why this priority**: Win condition completes the game loop; without it the game has no resolution.

**Independent Test**: Can be tested by playing to completion (or programmatically revealing all safe cells); win message and stopped timer verify it.

**Acceptance Scenarios**:

1. **Given** an in-progress game, **When** the last unrevealed non-mine cell is revealed, **Then** the game ends in a win, a victory message is displayed, and the timer stops.
2. **Given** a won game, **When** the player tries to click any cell, **Then** nothing happens (board is locked after game over).

---

### User Story 4 - Timer and Mine Counter (Priority: P3)

The game displays a timer that starts on the first cell click and a counter showing how many mines remain unflagged. Both are visible throughout the game.

**Why this priority**: Adds context and replayability; does not block core gameplay.

**Independent Test**: Can be tested by observing the HUD — timer starts on first click, counter changes with flags, timer stops on win/loss.

**Acceptance Scenarios**:

1. **Given** a new game, **When** the page loads, **Then** the timer shows 0 and the mine counter shows 10.
2. **Given** a new game, **When** the player clicks the first cell, **Then** the timer starts counting up in whole seconds.
3. **Given** an in-progress game, **When** the game ends (win or loss), **Then** the timer stops at the final elapsed time.
4. **Given** an in-progress game, **When** the player places a flag, **Then** the mine counter decreases by 1; when the flag is removed it increases by 1.

---

### User Story 5 - Restart the Game (Priority: P3)

A player can start a new game at any time (after win, loss, or mid-game) without refreshing the browser page.

**Why this priority**: Essential for replayability; prevents the user from needing a full page reload.

**Independent Test**: Can be tested by clicking the restart button; a fresh board is generated, timer resets to 0, and mine counter resets to 10.

**Acceptance Scenarios**:

1. **Given** any game state, **When** the player clicks the restart/new-game button, **Then** the board resets to a fresh 9x9 grid with 10 randomly placed mines, the timer resets to 0, and the mine counter resets to 10.
2. **Given** a fresh game after restart, **When** the player starts playing, **Then** behavior is identical to the original game load.

---

### Edge Cases

- What happens when the player clicks a cell on the very first move and it is a mine? (Assumption: first click is guaranteed safe — mines are placed after the first click, excluding the clicked cell and its neighbors.)
- What happens when all 10 flags are placed but mines are flagged incorrectly? (Game does not auto-win — player must still reveal all safe cells.)
- What happens if the player right-clicks a revealed cell? (Nothing — only unrevealed cells can be flagged.)
- What happens when the remaining-mine counter would go below 0 via flagging? (Counter is clamped; no additional flags accepted when counter reaches 0.)

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The game MUST display a 9×9 grid of cells, all initially hidden.
- **FR-002**: The game MUST place exactly 10 mines randomly on the grid after the player's first cell click, excluding the clicked cell and its immediate neighbors.
- **FR-003**: Players MUST be able to reveal a cell by left-clicking it.
- **FR-004**: When a revealed cell has no adjacent mines, the game MUST automatically reveal all connected zero-adjacent-mine cells and their numbered borders (flood fill).
- **FR-005**: A revealed cell adjacent to mines MUST display the count (1–8) of adjacent mines.
- **FR-006**: Players MUST be able to place or remove a flag on any unrevealed cell by right-clicking it.
- **FR-007**: The game MUST prevent revealing a flagged cell via left-click.
- **FR-008**: The game MUST display a mine counter showing the number of mines minus the number of placed flags (clamped at 0 minimum).
- **FR-009**: The game MUST display a timer that starts on the first cell click and stops when the game ends.
- **FR-010**: The game MUST detect and announce a loss when the player reveals a mine cell, showing all mine positions.
- **FR-011**: The game MUST detect and announce a win when all non-mine cells are revealed.
- **FR-012**: The game MUST lock the board after a win or loss, preventing further cell interactions.
- **FR-013**: The game MUST provide a restart control that resets the board, timer, and mine counter to their initial state without a page reload.
- **FR-014**: The game MUST run entirely in a modern browser with no server-side component or build step required.

### Key Entities

- **Cell**: A single square on the grid. Attributes: position (row, col), state (hidden / revealed / flagged), contains-mine (boolean), adjacent-mine-count (0–8).
- **Board**: The 9×9 collection of cells. Manages mine placement, flood-fill reveal logic, and win/loss detection.
- **Game Session**: The current play instance. Tracks state (idle / in-progress / won / lost), elapsed time, and flag count.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A new game is ready to play within 1 second of the page loading or clicking restart, with no visible layout shift.
- **SC-002**: The first click never reveals a mine — 100% of first clicks on any position result in a safe reveal.
- **SC-003**: Flood-fill reveal completes and renders within 200 ms on any supported modern browser.
- **SC-004**: All game interactions (reveal, flag, restart) respond within 100 ms of user input.
- **SC-005**: The game is fully playable using only a standard mouse on any modern browser (Chrome, Firefox, Safari, Edge — current stable versions) without installation or a network connection after initial load.
- **SC-006**: A player who correctly identifies all 10 mines and reveals all 71 safe cells reaches the win state 100% of the time.

## Assumptions

- **Grid size is fixed**: 9×9 with 10 mines. No difficulty selection is in scope.
- **First-click safety**: Mines are placed after the first click to guarantee it is always safe. This is the standard modern minesweeper convention.
- **No persistent storage**: Scores and times are not saved between sessions; no leaderboard.
- **No question-mark state**: Some minesweeper variants allow a "?" cell state. This is out of scope — only unrevealed, flagged, and revealed states are needed.
- **Desktop-first**: The game targets desktop browsers with a mouse. Touch/mobile support is not required but should not be actively broken.
- **Right-click context menu**: The browser's native right-click context menu is suppressed only over the game grid to enable flagging.
