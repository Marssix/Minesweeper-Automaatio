# Feature Specification: Minesweeper Game

**Feature Branch**: `001-minesweeper`
**Created**: 2026-03-27
**Status**: Draft
**Input**: Browser-based classic Minesweeper game with reveal, flag, chord-click,
difficulty presets, custom grid, first-click safety, timer, and persistent best times.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Play a Complete Game (Priority: P1)

A player opens the game, chooses a difficulty (or uses the default Beginner preset),
clicks a cell to start, reveals safe cells, flags suspected mines, and either wins
by revealing all safe cells or loses by clicking a mine. The result screen shows
elapsed time and an option to restart.

**Why this priority**: This is the entire core game loop — without it nothing else has
value. All other stories depend on this working correctly.

**Independent Test**: Open the game, complete a Beginner game (9×9, 10 mines) from
first click to win or loss. Verify: timer starts on first click, mine count updates
as flags are placed, win/loss overlay appears at end, restart button resets the board.

**Acceptance Scenarios**:

1. **Given** the page is loaded with Beginner preset, **When** the player left-clicks
   any cell for the first time, **Then** the timer starts and the clicked cell is
   never a mine (first-click safety).
2. **Given** an active game, **When** the player left-clicks a safe cell, **Then**
   that cell reveals its adjacent mine count (0–8); if count is 0 all connected
   zero-count cells flood-fill open automatically.
3. **Given** an active game, **When** the player right-clicks an unrevealed cell,
   **Then** a flag is placed; right-clicking a flagged cell removes the flag.
4. **Given** an active game, **When** the player reveals a mine cell, **Then** all
   mines are revealed, the game ends with a loss overlay, and the timer stops.
5. **Given** an active game, **When** all non-mine cells are revealed, **Then** the
   game ends with a win overlay showing elapsed time, and the timer stops.

---

### User Story 2 - Choose Difficulty or Custom Grid (Priority: P2)

A player selects one of three difficulty presets or enters a custom grid size and
mine count before or between games. The board resets immediately to match the
chosen configuration.

**Why this priority**: Without difficulty selection the game always plays the same
board size, which severely limits replayability. Custom grids unlock more advanced
configurations.

**Independent Test**: Start the game; select each of the three presets and verify
board dimensions and mine count match the spec. Then enter a custom 20×10 grid with
30 mines and verify the board renders correctly.

**Acceptance Scenarios**:

1. **Given** the game is on any screen, **When** the player selects Beginner,
   **Then** the board resets to 9 columns × 9 rows with 10 mines.
2. **Given** the game is on any screen, **When** the player selects Intermediate,
   **Then** the board resets to 16 × 16 with 40 mines.
3. **Given** the game is on any screen, **When** the player selects Expert,
   **Then** the board resets to 30 columns × 16 rows with 99 mines.
4. **Given** the custom form, **When** the player enters valid width, height, and
   mine count then confirms, **Then** the board resets to the specified dimensions.
5. **Given** the custom form, **When** the player enters a mine count ≥ (width × height),
   **Then** an error message appears and no new game starts.

---

### User Story 3 - Chord-Click to Accelerate Reveal (Priority: P3)

An experienced player left-clicks a revealed numbered cell whose adjacent flag count
equals its number. All unflagged neighbours are revealed simultaneously, matching
the classic Minesweeper chord-click behaviour.

**Why this priority**: Chord-clicking is a key speed mechanic for experienced players
but not required to complete a game. The base game works without it.

**Independent Test**: Set up a board state where a "2" cell has exactly 2 adjacent
flags; chord-click (or middle-click) the "2" cell. Verify all remaining adjacent
unrevealed cells are revealed at once.

**Acceptance Scenarios**:

1. **Given** a revealed cell showing number N, **When** exactly N adjacent cells are
   flagged and the player chord-clicks (middle-click or simultaneous left+right click)
   that cell, **Then** all unflagged adjacent unrevealed cells are revealed.
2. **Given** a revealed cell showing number N, **When** fewer than N adjacent cells
   are flagged and the player chord-clicks, **Then** nothing happens.
3. **Given** a chord-click triggers a reveal over a mine (incorrectly flagged cells),
   **Then** the game ends with a loss exactly as a normal mine reveal would.

---

### User Story 4 - Persistent Best Times (Priority: P4)

The game records the fastest completion time for each named difficulty preset
(Beginner, Intermediate, Expert) and displays it on the win screen and in a
high-score panel. Records persist across browser sessions.

**Why this priority**: Adds replay motivation but is entirely decorative — the core
game works without it.

**Independent Test**: Win a Beginner game, note the time; reload the page; win
another Beginner game with a faster time; verify the best time updates. Win with a
slower time; verify best time does not change.

**Acceptance Scenarios**:

1. **Given** no previous record, **When** the player wins any named-difficulty game,
   **Then** the time is saved as the best time for that difficulty.
2. **Given** an existing best time, **When** the player wins with a faster time,
   **Then** the best time updates.
3. **Given** an existing best time, **When** the player wins with a slower time,
   **Then** the best time does not change.
4. **Given** saved best times, **When** the page is reloaded, **Then** all best times
   are restored correctly.
5. **Given** custom grid difficulty, **When** the player wins, **Then** no best time
   is recorded (custom games are not tracked).

---

### Edge Cases

- What happens when the board is 1×1 with 0 mines? — Player wins instantly on first click.
- What happens if the player places more flags than total mines? — Allowed; mine counter
  displays a negative number.
- What happens when a flagged cell is chord-clicked accidentally? — Flagged cells are
  never revealed; the flag must be removed first.
- What happens if the browser's local storage is unavailable or quota exceeded? —
  Best times degrade gracefully: the current session still works, but times are not
  persisted; no crash or error dialog.
- What happens if the player tries to reveal a flagged cell? — Nothing; flagged cells
  are immune to left-click reveal until unflagged.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST render a grid of cells matching the selected difficulty or
  custom dimensions.
- **FR-002**: System MUST place mines randomly on the board after the first cell is
  clicked, ensuring the first-clicked cell is never a mine.
- **FR-003**: System MUST reveal the clicked cell's adjacent mine count; if the count
  is 0, all connected zero-count cells MUST be flood-filled open recursively.
- **FR-004**: Users MUST be able to flag or unflag any unrevealed cell with a right-click.
- **FR-005**: System MUST display a running elapsed-time counter that starts on the
  first click and stops on win or loss.
- **FR-006**: System MUST display a mine counter equal to (total mines − flags placed).
- **FR-007**: System MUST detect win (all non-mine cells revealed) and loss (a mine
  cell revealed) and show the appropriate overlay with elapsed time.
- **FR-008**: System MUST provide a restart/new-game action that resets the board
  without reloading the page.
- **FR-009**: System MUST offer Beginner (9×9, 10), Intermediate (16×16, 40), and
  Expert (30×16, 99) difficulty presets.
- **FR-010**: System MUST offer a custom-difficulty form accepting width, height, and
  mine count; mine count MUST be validated to be less than (width × height).
- **FR-011**: System MUST support chord-click on a numbered cell when adjacent flag
  count equals the cell's number, revealing all unflagged neighbours.
- **FR-012**: System MUST save and restore best completion times for each named
  difficulty preset across browser sessions.
- **FR-013**: System MUST handle local storage unavailability without crashing.

### Key Entities

- **Board**: The game grid defined by width, height, and mine count. Contains all cells.
  Resets on new game.
- **Cell**: A single grid square. States: unrevealed, revealed (with adjacent mine count
  0–8), flagged, mine-revealed (loss only). Position is its (column, row) coordinate.
- **Game**: The active play session. Tracks state (idle, active, won, lost), elapsed
  time, and flag count. Starts on first click, ends on win or loss.
- **DifficultyPreset**: A named configuration (Beginner / Intermediate / Expert) with
  fixed width, height, and mine count.
- **BestTime**: The fastest win time for a named preset, stored persistently per preset.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A player can start, play, and complete a Beginner game entirely within
  the browser without any page reloads or network requests.
- **SC-002**: The board renders and is interactive within 1 second of the page loading
  on a modern desktop browser.
- **SC-003**: Flood-fill reveal for a zero-count cell completes and the full cascade is
  visible to the user within 100 milliseconds on an Expert board.
- **SC-004**: All three difficulty presets and the custom-grid option are accessible and
  functional without navigating away from the main game view.
- **SC-005**: Best times correctly persist and restore across at least 5 consecutive
  browser session reloads.
- **SC-006**: The game is completable (win achievable) on every valid board configuration,
  including minimum (1×1, 0 mines) and maximum valid custom sizes.

## Assumptions

- "Browser-based" means the game runs entirely client-side with no backend; HTML, CSS,
  and TypeScript (compiled to JS) are the only runtime artefacts.
- "No frameworks" means no React, Vue, Angular, or equivalent UI libraries; plain DOM
  APIs are used.
- Chord-click is triggered by middle-mouse-button click; simultaneous left+right click
  is a nice-to-have but not required.
- Custom grid minimum: 2×2, at least 1 mine, mine count < (width × height).
- Custom grid maximum: 50 columns × 30 rows (prevents unusable board sizes).
- The game does not need to be responsive/mobile-optimised in the first iteration.
