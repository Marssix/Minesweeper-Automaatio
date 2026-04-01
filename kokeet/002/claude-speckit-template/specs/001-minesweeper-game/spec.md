# Feature Specification: Minesweeper Game

**Feature Branch**: `001-minesweeper-game`
**Created**: 2026-03-28
**Status**: Draft
**Input**: User description: "Minesweeper browser game. Classic Minesweeper playable in a web browser. TypeScript + vanilla DOM, no frameworks."

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Core Gameplay: Reveal and Flag Cells (Priority: P1)

A player opens the game and plays a round of Minesweeper. They click cells to
reveal them. Clicking an empty cell (no adjacent mines) automatically reveals
all connected empty cells and their numbered neighbors. Clicking a cell that
contains a mine ends the game immediately. The player can right-click any
unrevealed cell to place or remove a flag marking a suspected mine. The game
is won when every non-mine cell has been revealed.

**Why this priority**: This is the entire game. Without cell reveal and flag
mechanics there is nothing to play. All other stories build on top of this.

**Independent Test**: Start a game with a known board layout (fixed mine
positions), reveal cells in sequence, verify reveal results and game-over/win
triggers independently.

**Acceptance Scenarios**:

1. **Given** an unrevealed cell with no adjacent mines, **When** the player
   clicks it, **Then** the cell and all connected safe cells are revealed
   automatically (flood-fill).
2. **Given** an unrevealed cell with one or more adjacent mines, **When** the
   player clicks it, **Then** only that cell is revealed showing its adjacent
   mine count.
3. **Given** any unrevealed cell, **When** the player right-clicks it, **Then**
   a flag is toggled on or off that cell.
4. **Given** a cell that contains a mine, **When** the player clicks it, **Then**
   all mines are revealed and the game ends in a loss.
5. **Given** the last non-mine cell is unrevealed, **When** the player reveals
   it, **Then** the game ends in a win.
6. **Given** the first click of a new game lands on a mine position, **When**
   the board is evaluated, **Then** mines are repositioned so the first-clicked
   cell is safe before revealing.

---

### User Story 2 - Game Configuration: Difficulty and Board Size (Priority: P2)

Before (or between) games the player selects how challenging the board should
be. Three standard presets are offered: Beginner (9 × 9, 10 mines),
Intermediate (16 × 16, 40 mines), and Expert (30 × 16, 99 mines). A Custom
option lets the player enter any width, height, and mine count within
reasonable bounds. Selecting a preset or confirming a custom configuration
immediately starts a fresh game.

**Why this priority**: Without configuration the game is stuck at one
difficulty forever, making it trivial for experienced players and too hard for
beginners. Configuration enables replayability and inclusivity.

**Independent Test**: Select each preset in turn, verify the board dimensions
and mine count match the preset specification, verify the game starts fresh.

**Acceptance Scenarios**:

1. **Given** the game is on the configuration screen, **When** the player
   selects Beginner, **Then** a 9 × 9 board with 10 mines is created.
2. **Given** the game is on the configuration screen, **When** the player
   selects Intermediate, **Then** a 16 × 16 board with 40 mines is created.
3. **Given** the game is on the configuration screen, **When** the player
   selects Expert, **Then** a 30 × 16 board with 99 mines is created.
4. **Given** the player selects Custom and enters valid width, height, and mine
   count, **When** they confirm, **Then** a board with those exact dimensions
   and mine count is created.
5. **Given** the player enters a mine count greater than (width × height − 1),
   **When** they confirm, **Then** an error is shown and no game starts.

---

### User Story 3 - Game Status Display: Counter, Timer, and Outcome (Priority: P3)

While playing, the player sees a mine counter showing how many mines remain
unflagged (total mines minus flags placed) and a timer showing elapsed seconds
since the first click. When the game ends (win or loss) the outcome is
displayed clearly and the player is offered a way to start a new game with the
same configuration.

**Why this priority**: The counter and timer are not essential to the rules but
are core to the classic Minesweeper experience and provide the measurable
challenge that keeps players engaged.

**Independent Test**: Start a game, place two flags, verify the mine counter
decreases by two; wait several seconds, verify the timer increments; trigger a
win, verify the win message and new-game option appear.

**Acceptance Scenarios**:

1. **Given** a game in progress, **When** the player places a flag, **Then**
   the mine counter decreases by one.
2. **Given** a game in progress, **When** the player removes a flag, **Then**
   the mine counter increases by one.
3. **Given** the player has made their first click, **When** time passes,
   **Then** the elapsed seconds counter increments every second.
4. **Given** a game that has ended (win or loss), **When** the outcome screen
   is shown, **Then** the timer stops and the final elapsed time is displayed.
5. **Given** a game that just ended, **When** the player chooses New Game,
   **Then** a fresh board of the same configuration starts and the timer resets.

---

### Edge Cases

- What happens when the player flags more cells than there are mines? The
  counter MUST go negative (e.g., −1) — flags are not capped.
- What happens if a custom board has zero mines? The first reveal wins
  immediately via flood-fill covering the whole board.
- What happens on a 1 × 1 board with 0 mines? The single click wins instantly.
- What happens if the entire board is mines except one cell? The first click on
  the safe cell wins immediately.
- What if the player clicks an already-revealed cell? Nothing happens — already
  revealed cells are inert to further left-clicks.
- What if the player right-clicks a revealed cell? Nothing happens — flagging
  is only valid on unrevealed cells.

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The game MUST display a rectangular grid of cells matching the
  selected board configuration.
- **FR-002**: Each cell MUST have exactly one of these states: unrevealed,
  revealed (showing 0–8 adjacent mine count), flagged, or exploded mine.
- **FR-003**: Left-clicking an unrevealed unflagged cell MUST reveal it;
  left-clicking a mine MUST trigger a loss.
- **FR-004**: When an empty cell (0 adjacent mines) is revealed, the game MUST
  automatically reveal all connected empty cells and their numbered neighbors
  (flood-fill).
- **FR-005**: Right-clicking an unrevealed cell MUST toggle a flag on that
  cell; flagged cells MUST be protected from accidental reveal by left-click.
- **FR-006**: The game MUST guarantee the first clicked cell is never a mine;
  if needed, mines MUST be repositioned before the first reveal is applied.
- **FR-007**: The game MUST detect a win when all non-mine cells are revealed
  and MUST detect a loss when a mine cell is revealed.
- **FR-008**: The game MUST display a mine counter equal to (total mines −
  flags placed), allowing negative values.
- **FR-009**: The elapsed-time counter MUST start on the player's first click,
  increment by one each second, and stop when the game ends.
- **FR-010**: The game MUST offer Beginner, Intermediate, and Expert presets
  with the exact dimensions and mine counts specified in User Story 2.
- **FR-011**: The game MUST offer a Custom configuration where the player can
  specify width, height, and mine count; invalid configurations (mine count ≥
  width × height) MUST be rejected with an explanatory message.
- **FR-012**: After a game ends the player MUST be able to start a new game
  with the same configuration without reloading the page.

### Key Entities

- **Board**: A rectangular grid defined by width, height, and mine count.
  Owns the collection of cells and the mine placement.
- **Cell**: A single position on the board. Has coordinates, a mine flag, an
  adjacent-mine count, and a display state (unrevealed / revealed / flagged /
  exploded).
- **Game**: Orchestrates board, tracks game state (in-progress / won / lost),
  owns the elapsed timer and the mine counter, enforces first-click safety.
- **Difficulty Preset**: A named configuration (Beginner / Intermediate /
  Expert) mapping to fixed board dimensions and mine counts.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A player can complete a Beginner game from start to win or loss
  within a single browser session with no page reloads required.
- **SC-002**: Flood-fill reveal on the largest supported board (30 × 16) completes
  and the display updates within 100 ms of the click.
- **SC-003**: The mine counter and elapsed timer are always consistent with
  game state — zero test scenarios where counter or timer displays a stale or
  incorrect value.
- **SC-004**: 100% of acceptance scenarios from User Stories 1–3 pass in an
  automated test suite before each merge to main.
- **SC-005**: An invalid custom configuration (e.g., more mines than cells) is
  rejected with a visible error message; no broken or empty board is ever
  displayed.
- **SC-006**: A new game can be started from the post-game screen in one
  interaction (one click / button press) without any page reload.

---

## Assumptions

- The game runs in any modern desktop browser (Chrome, Firefox, Edge, Safari
  current versions). Mobile/touch support is out of scope for this version.
- No user accounts, score persistence, or leaderboards are required.
- No sound effects or animations beyond basic CSS transitions are required.
- Custom board minimum dimensions: 2 × 2; maximum: 50 × 30.
- The game need not be accessible via keyboard alone in this version
  (mouse-driven interaction is the primary interface).
