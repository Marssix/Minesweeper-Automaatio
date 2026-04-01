# Feature Specification: Minesweeper Browser Game

**Feature Branch**: `001-minesweeper`
**Created**: 2026-03-30
**Status**: Draft
**Input**: User description: "Minesweeper-peli selaimessa. Klassinen Minesweeper: konfiguroitava ruudukko (leveys, korkeus, miinojen määrä), vasen klikkaus paljastaa ruudun, oikea klikkaus asettaa/poistaa lipun, flood-fill auto-paljastus tyhjille ruuduille, ensimmäinen klikkaus ei koskaan osuma miinaan, voitto kun kaikki ei-miinasolut paljastettu, häviö kun miina paljastetaan, ajastin, uusi peli -nappi. Toteutetaan plain HTML/CSS/JS ilman frameworkeja."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Starting and Playing a Game (Priority: P1)

A player opens the game in a browser, sees a grid of hidden cells, clicks a cell to
reveal it, and continues revealing cells until they either expose a mine (loss) or
clear all safe cells (win). The first click is always safe.

**Why this priority**: Core gameplay — without this, nothing else is usable.

**Independent Test**: Open `index.html`, click any cell on the default grid and verify:
a cell is revealed, a number or empty space is shown, and no mine appears on first click.

**Acceptance Scenarios**:

1. **Given** a fresh game, **When** the player left-clicks any cell, **Then** that cell
   is revealed and the first click is never a mine.
2. **Given** a revealed empty cell (0 adjacent mines), **When** it is uncovered,
   **Then** all connected empty cells and their numbered neighbours are automatically
   revealed (flood-fill).
3. **Given** a cell with adjacent mines is revealed, **When** it is shown,
   **Then** the number of adjacent mines (1–8) is displayed in the cell.
4. **Given** an active game, **When** the player reveals a mine cell,
   **Then** the game ends in a loss, all mines are revealed, and no further input
   is accepted.
5. **Given** an active game, **When** the last non-mine cell is revealed,
   **Then** the game ends in a win and the player is notified.

---

### User Story 2 - Flagging Suspected Mines (Priority: P2)

A player right-clicks unrevealed cells to place or remove flags to mark suspected mine
locations, helping them track which cells to avoid.

**Why this priority**: Essential for informed play — without flags, players cannot record
their deductions between clicks.

**Independent Test**: Right-click an unrevealed cell and verify a flag icon appears;
right-click again and verify the flag is removed. Left-clicking a flagged cell MUST have
no effect.

**Acceptance Scenarios**:

1. **Given** an unrevealed, unflagged cell, **When** the player right-clicks it,
   **Then** a flag is placed on the cell.
2. **Given** a flagged cell, **When** the player right-clicks it again,
   **Then** the flag is removed.
3. **Given** a flagged cell, **When** the player left-clicks it,
   **Then** the cell is NOT revealed (flag protects against accidental reveals).
4. **Given** an active game, **When** flags are placed or removed,
   **Then** the remaining-mines counter updates to reflect unflagged mines.

---

### User Story 3 - Configuring the Grid (Priority: P3)

A player selects custom grid dimensions and mine count before starting a new game,
allowing difficulty adjustment.

**Why this priority**: Adds replayability and difficulty choice; core game works on
fixed defaults, so this is an enhancement.

**Independent Test**: Change width to 10, height to 10, mines to 15, click "New Game",
and verify the grid renders with 10×10 cells and the mine counter shows 15.

**Acceptance Scenarios**:

1. **Given** the configuration controls, **When** the player sets width=16, height=16,
   mines=40, and clicks "New Game", **Then** a 16×16 grid with 40 mines is started.
2. **Given** the configuration controls, **When** the player sets mines >= (width x height),
   **Then** an error is shown and no new game is started.
3. **Given** the configuration controls, **When** the player sets width or height < 2
   or > 50, **Then** an error is shown and no new game is started.

---

### User Story 4 - Tracking Time and Restarting (Priority: P4)

A player sees an elapsed-time counter while playing and can start a new game at any
time using a "New Game" button.

**Why this priority**: Quality-of-life feature; the game is fully playable without it.

**Independent Test**: Start a game, wait a few seconds, verify the timer counts up;
click "New Game" and verify the timer resets to zero and the board is fresh.

**Acceptance Scenarios**:

1. **Given** a game just started, **When** the first cell is clicked,
   **Then** the timer starts counting up from 0.
2. **Given** a game in progress, **When** the game ends (win or loss),
   **Then** the timer stops.
3. **Given** any game state, **When** the player clicks "New Game",
   **Then** the board resets, the timer resets to 0, and the mine counter resets.

---

### Edge Cases

- What happens when all mines are flagged but unrevealed safe cells remain?
  → Game is NOT won; only revealing all safe cells wins.
- What happens when the player right-clicks an already-revealed cell?
  → No action; only unrevealed cells can be flagged.
- How does flood-fill behave on a grid edge?
  → Flood-fill stops at grid boundaries; no out-of-bounds access.
- What if the player sets mines = (width x height - 1)?
  → Valid configuration; only one safe cell exists (the first click cell).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The game MUST render a rectangular grid of hidden cells in the browser.
- **FR-002**: The grid dimensions (width, height) and mine count MUST be configurable
  by the player before starting a new game.
- **FR-003**: Left-clicking an unrevealed, unflagged cell MUST reveal it.
- **FR-004**: The first cell revealed in any game MUST never be a mine; mine placement
  MUST be deferred until after the first click if necessary.
- **FR-005**: Revealing an empty cell (0 adjacent mines) MUST trigger flood-fill
  auto-reveal of all connected empty cells and their numbered border cells.
- **FR-006**: A revealed cell with adjacent mines MUST display the adjacent mine count (1-8).
- **FR-007**: Right-clicking an unrevealed cell MUST toggle a flag on/off.
- **FR-008**: A flagged cell MUST NOT be revealable by left-click.
- **FR-009**: The game MUST display a counter showing the number of unflagged mines
  (total mines minus flags placed).
- **FR-010**: The game MUST display a timer showing elapsed seconds from first click.
- **FR-011**: When a mine is revealed, the game MUST end in a loss: all mines are shown,
  input is disabled, and the player is notified.
- **FR-012**: When all non-mine cells are revealed, the game MUST end in a win and
  notify the player.
- **FR-013**: A "New Game" button MUST reset the board, timer, and counters at any time.
- **FR-014**: Mine count MUST be less than (width x height); the game MUST reject
  invalid configurations with an error message.

### Key Entities

- **Board**: Rectangular grid of cells; has width, height, mine count, and game state
  (idle / active / won / lost).
- **Cell**: Single grid square; has position (row, col), state (hidden / revealed / flagged),
  isMine flag, and adjacentMines count.
- **GameConfig**: Player-supplied settings: width, height, mineCount.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A player can start, play, and complete (win or lose) a full game of
  Minesweeper without any errors or unexpected behaviour.
- **SC-002**: The first click in any game never results in a mine reveal.
- **SC-003**: All acceptance scenarios across US1-US4 pass with automated or manual tests.
- **SC-004**: The game is playable on any modern desktop browser (Chrome, Firefox, Safari,
  Edge) without plugins or installations.
- **SC-005**: The board renders correctly for any valid configuration up to 50x50 cells.
- **SC-006**: Grid reveal, flood-fill, and flag operations complete within 100 ms for
  any valid board size, as perceived by the player.

## Assumptions

- Default configuration: 9x9 grid, 10 mines (beginner difficulty).
- No persistent storage (scores, preferences) is required in this version.
- Responsive/mobile layout is desirable but secondary; desktop browser is the primary target.
- The context menu is suppressed on right-click within the board to prevent browser
  interference with flag toggling.
