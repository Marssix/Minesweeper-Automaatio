# Feature Specification: Browser-Based Classic Minesweeper

**Feature ID**: 001
**Slug**: 001-minesweeper-peli-selaimessa-pelattava-klassinen
**Branch**: feat/001-minesweeper-peli-selaimessa-pelattava-klassinen
**Status**: spec - in progress
**Date**: 2026-03-28
**Technology**: Vanilla HTML5 / CSS3 / JavaScript (ES2020+), no external dependencies

---

## Overview

A classic Minesweeper game delivered as a self-contained browser application with no server
dependency. The player uncovers a minefield grid by left-clicking cells and avoids hidden
mines. Right-clicking places or removes flags. The game ends when the player reveals a mine
(loss) or uncovers all safe cells (win). Three difficulty presets control board size and
mine density.

The deliverable is either a single index.html file or a minimal three-file structure
(index.html + style.css + game.js). The game runs locally by opening the HTML file in
any modern browser with no build step or server.

---

## Goals and Non-Goals

### Goals

- Deliver a fully playable Minesweeper experience matching classic Windows Minesweeper rules.
- Support three difficulty presets: Beginner, Intermediate, Expert.
- Guarantee a safe first click: mines placed after first reveal.
- Auto-expand empty regions via flood-fill to reduce tedious single-cell clicking.
- Display elapsed time (seconds) and remaining-mine counter in a header bar.
- Allow the player to start a fresh game at any point without reloading the page.
- Suppress native browser context menu on the game board.

### Non-Goals

- Custom board size entry (only three presets).
- High-score / leaderboard persistence.
- Touch/mobile optimisation beyond basic pointer event support.
- Animations or sound effects.
- Accessibility beyond semantic HTML and keyboard-friendly button controls.
- Server-side logic, accounts, or network requests of any kind.

---

## User Stories and Acceptance Criteria

---

### F001 - HTML/CSS game shell and board grid rendering

**Story**: As a player, I want to see a correctly sized game board in my browser so that
I can start interacting with the Minesweeper grid.

#### Scenario 1.1 - Board renders with correct dimensions

**Given** the player opens index.html in a browser
**When** the page finishes loading
**Then** a CSS Grid board is visible with the correct rows and columns for the selected
difficulty (default: Beginner 9 x 9)
**And** each cell is a distinct, clickable element of uniform size

#### Scenario 1.2 - Header bar is present

**Given** the page has loaded
**When** the player looks at the top of the game
**Then** a header bar is visible containing a mine-counter display, a New Game button,
and a timer display
**And** the mine counter shows the total mine count for the selected difficulty

#### Scenario 1.3 - Cell visual states

**Given** cells are in their default unrevealed state
**When** the cells are displayed
**Then** each cell appears raised/neutral (CSS class cell--unrevealed)

**Given** a cell has been revealed and has no adjacent mines
**When** the cell is displayed
**Then** it appears flat/empty (CSS class cell--revealed cell--empty) with no number

**Given** a cell has been revealed and has adjacent mines
**When** the cell is displayed
**Then** it shows the count digit coloured distinctly per value (CSS class cell--N where N
is 1-8, combined with cell--revealed)

**Given** a cell is flagged
**When** the cell is displayed
**Then** a flag symbol is shown (CSS class cell--flagged)

**Given** the game is lost
**When** mine cells are revealed
**Then** all mines are visible on the board; the triggered mine carries CSS class cell--exploded

#### Scenario 1.4 - Responsive layout within desktop viewport

**Given** the player uses a desktop browser at 1024 px or wider
**When** the board is displayed
**Then** the entire board is visible without horizontal scrolling

---

### F002 - Mine placement and board initialisation logic

**Story**: As a player, I want mines to be placed randomly after my first click so that
I am guaranteed not to lose immediately.

#### Scenario 2.1 - Mine count matches difficulty

**Given** the player selects a difficulty preset
**When** a new board is initialised
**Then** the board array contains exactly the specified number of mine cells
(Beginner 10, Intermediate 40, Expert 99)

#### Scenario 2.2 - First-click safety guarantee

**Given** the player makes their first left-click on a cell
**When** mines are placed
**Then** the clicked cell does not contain a mine
**And** the total mine count on the board equals the preset value

#### Scenario 2.3 - Mines placed randomly without overlap

**Given** a board initialisation call with (rows, cols, mineCount, safeCell)
**When** the placement algorithm runs
**Then** no two mines share the same cell
**And** the algorithm completes without an infinite loop

#### Scenario 2.4 - Adjacent-mine counts are correct

**Given** mines have been placed
**When** adjacentMines is computed for every non-mine cell
**Then** the value equals the count of mines in the eight surrounding cells, clamped to
board boundaries
**And** mine cells carry adjacentMines = 0

---

### F003 - Cell reveal logic with flood-fill auto-expand

**Story**: As a player, I want clicking an empty area to automatically uncover the
surrounding region so that I do not have to click every cell individually.

#### Scenario 3.1 - Reveal a numbered cell

**Given** the board is initialised and a cell has adjacentMines > 0
**When** the player left-clicks that cell
**Then** only that cell changes to the revealed state
**And** its adjacent-mine count digit is displayed
**And** no other cells change state

#### Scenario 3.2 - Flood-fill from an empty cell

**Given** the board is initialised and a cell has adjacentMines === 0
**When** the player left-clicks that cell
**Then** an iterative BFS flood-fill reveals all connected empty cells
**And** numbered border cells surrounding the empty region are also revealed
**And** cells beyond the numbered border remain unrevealed

#### Scenario 3.3 - Flagged cells are skipped during reveal

**Given** a cell is flagged
**When** flood-fill or direct left-click would normally reach that cell
**Then** the flagged cell remains unrevealed and flagged
**And** flood-fill does not propagate through it

#### Scenario 3.4 - Already-revealed cells are skipped

**Given** a cell is already revealed
**When** flood-fill or left-click reaches it
**Then** no state change occurs and no infinite loop is triggered

#### Scenario 3.5 - Clicking a mine triggers a loss

**Given** the board is initialised with mines
**When** the player left-clicks a mine cell
**Then** the lose condition is triggered immediately (see F005)

---

### F004 - Flag placement and mine counter

**Story**: As a player, I want to mark suspected mine locations with flags so that I can
track which cells I believe are dangerous.

#### Scenario 4.1 - Right-click toggles flag on an unrevealed cell

**Given** an unrevealed, unflagged cell
**When** the player right-clicks it
**Then** the cell receives CSS class cell--flagged and displays a flag symbol
**And** the mine counter decreases by 1

#### Scenario 4.2 - Right-click removes an existing flag

**Given** an unrevealed, flagged cell
**When** the player right-clicks it
**Then** the flag is removed and the cell returns to the unrevealed state
**And** the mine counter increases by 1

#### Scenario 4.3 - Flagged cell cannot be revealed by left-click

**Given** an unrevealed, flagged cell
**When** the player left-clicks it
**Then** no reveal action occurs and the cell remains flagged

#### Scenario 4.4 - Mine counter reflects flagged count in real time

**Given** totalMines mines on the board
**When** the player places or removes flags
**Then** the header mine counter always displays (totalMines - flaggedCount)
**And** the counter can go negative if more flags are placed than there are mines

#### Scenario 4.5 - Native context menu is suppressed

**Given** the player right-clicks anywhere on the game board
**When** the contextmenu event fires
**Then** event.preventDefault() is called and the native context menu does not appear

---

### F005 - Win and lose condition detection

**Story**: As a player, I want the game to clearly inform me when I have won or lost so
that I know to start a new game.

#### Scenario 5.1 - Lose condition on mine reveal

**Given** the game is in progress
**When** the player left-clicks a mine cell
**Then** all mine cells are revealed on the board (CSS class cell--mine)
**And** the clicked mine cell additionally receives CSS class cell--exploded
**And** a lose message is displayed (modal, overlay, or banner)
**And** all further left-click and right-click interactions on cells are disabled
**And** the timer stops

#### Scenario 5.2 - Win condition when all safe cells are revealed

**Given** the game is in progress
**When** the last non-mine cell is revealed
**Then** the timer stops
**And** all remaining unflagged mines are auto-flagged
**And** a win message is displayed
**And** all further cell interactions are disabled

#### Scenario 5.3 - End-state message is replaced by New Game

**Given** a win or lose message is displayed
**When** the player clicks the New Game button
**Then** the message is removed and a fresh game starts

#### Scenario 5.4 - Win check runs after every reveal

**Given** the player reveals a non-mine cell
**When** the reveal action completes including flood-fill
**Then** the win check is performed immediately
**And** if all safe cells are now revealed the win state is triggered

---

### F006 - Elapsed-time timer

**Story**: As a player, I want to see how many seconds I have spent on a game so that
I can compare my performance across games.

#### Scenario 6.1 - Timer starts on first cell click

**Given** a new game has started and no cell has been clicked
**When** the player left-clicks any cell for the first time
**Then** the timer starts incrementing from 0
**And** the header timer display updates every second

#### Scenario 6.2 - Timer does not start on page load

**Given** the page has just loaded
**When** no cell has been clicked
**Then** the timer display shows 000 and does not increment

#### Scenario 6.3 - Timer stops on game end

**Given** the timer is running
**When** the game ends (win or lose)
**Then** the setInterval is cleared and the timer display freezes at the final elapsed value

#### Scenario 6.4 - Timer resets on New Game

**Given** the player clicks New Game (during or after a game)
**When** the new board is rendered
**Then** the timer display returns to 000
**And** no interval is running until the first click of the new game

#### Scenario 6.5 - Timer is capped at 999

**Given** the timer is running
**When** the elapsed seconds reach 999
**Then** the display shows 999 and stops incrementing

---

### F007 - Difficulty presets and New Game reset

**Story**: As a player, I want to choose my preferred difficulty and restart the game
at will so that I can practise at different challenge levels without reloading the page.

#### Scenario 7.1 - Three difficulty presets are selectable

**Given** the game header is rendered
**When** the player inspects the difficulty controls
**Then** three options are available: Beginner, Intermediate, Expert
**And** the controls are rendered as radio buttons or a select element

#### Scenario 7.2 - Selecting a difficulty starts a new game at that size

**Given** the player changes the difficulty selector
**When** the new difficulty is selected
**Then** the board tears down and re-renders with the correct dimensions and mine count
**And** Beginner is 9 rows x 9 cols / 10 mines
**And** Intermediate is 16 rows x 16 cols / 40 mines
**And** Expert is 16 rows x 30 cols / 99 mines
**And** the timer resets to 0
**And** the mine counter resets to the new mine count

#### Scenario 7.3 - New Game button resets the current difficulty

**Given** a game is in any state (in progress, won, or lost)
**When** the player clicks the New Game button
**Then** the board is torn down and re-rendered at the currently selected difficulty
**And** the timer resets
**And** the mine counter resets
**And** no page reload occurs

#### Scenario 7.4 - Difficulty selection persists across resets in the same session

**Given** the player has selected Intermediate difficulty
**When** the player clicks New Game
**Then** the new board is Intermediate (16 x 16, 40 mines)
**And** the difficulty selector still shows Intermediate as the active option

#### Scenario 7.5 - Board is torn down cleanly

**Given** a game is in progress with a running timer
**When** a reset is triggered (New Game or difficulty change)
**Then** the existing setInterval is cleared before the new board is created
**And** the existing board DOM is fully removed before the new grid is inserted
**And** event listeners from the previous game do not leak

---

## Functional Requirements

| ID    | Requirement |
|-------|-------------|
| FR-01 | The game board is a CSS Grid where each cell maps to one (row, col) position. |
| FR-02 | Cell state object: mine (bool), revealed (bool), flagged (bool), adjacentMines (int). |
| FR-03 | Mines placed only after first left-click via dedicated function; first-clicked cell excluded. |
| FR-04 | adjacentMines computed for all non-mine cells after placement, checking 8 neighbours with boundary clamping. |
| FR-05 | Reveal on empty cell triggers iterative BFS flood-fill; must not overflow stack on Expert 30 x 16. |
| FR-06 | Right-click on unrevealed cell toggles flagged property; flagged cells immune to reveal. |
| FR-07 | Mine counter equals totalMines minus flaggedCount; updates after every flag toggle. |
| FR-08 | Browser context menu suppressed via contextmenu event preventDefault on board container. |
| FR-09 | Win condition: revealedCount === (rows * cols - totalMines). |
| FR-10 | Lose condition: a mine cell is revealed by left-click. |
| FR-11 | On loss: all mine positions exposed; exploded cell marked cell--exploded. |
| FR-12 | On win: all remaining unflagged mines auto-flagged. |
| FR-13 | setInterval timer starts on first click; cleared on game end and on any reset. |
| FR-14 | Timer display capped at 999; zero-padded to three digits preferred. |
| FR-15 | Three presets hard-coded: Beginner 9x9/10, Intermediate 16x16/40, Expert 16x30/99. |
| FR-16 | Difficulty change or New Game rebuilds board without location.reload(). |
| FR-17 | Current difficulty selection retained when New Game is clicked. |

---

## Non-Functional Requirements

| ID     | Category        | Requirement |
|--------|-----------------|-------------|
| NFR-01 | Portability     | Runs by opening a local HTML file in Chrome, Firefox, Edge latest stable. No web server. |
| NFR-02 | Dependencies    | Zero external libraries. Vanilla HTML5, CSS3, ES2020+ JavaScript only. |
| NFR-03 | File structure  | index.html alone or three-file set (index.html + style.css + game.js). No build tools. |
| NFR-04 | Performance     | Board render and mine-placement under 500 ms on mid-range desktop for all presets. |
| NFR-05 | Correctness     | Flood-fill on Expert (480 cells) must not overflow JS call stack; iterative BFS required. |
| NFR-06 | Security        | No eval() or innerHTML with user content; cells created with document.createElement. |
| NFR-07 | Usability       | End-state message legible over board; minimum overlay opacity 0.7 or equivalent contrast. |
| NFR-08 | Maintainability | F001-F007 map to clearly named function sections in game.js; no uncontrolled global state. |
| NFR-09 | Testability     | initBoard, placeMines, revealCell, toggleFlag, checkWin accessible without DOM. |
| NFR-10 | Accessibility   | New Game button and difficulty selector keyboard-focusable, operable via Enter/Space. |

---

## Technical Decisions

### TD-01 - Iterative BFS for flood-fill

Recursive DFS on an Expert board (480 cells) risks stack overflow. An iterative queue-based
BFS is mandated for the revealCell flood-fill to ensure correctness regardless of board size.

### TD-02 - Mine placement deferred to first click

Mines are placed inside the first-click handler. The board array is populated with empty
cell objects on page load or difficulty change; mine data is written only once per game.
This guarantees the first cell is always safe.

### TD-03 - DOM strategy: replace board container

On reset the entire board div is replaced rather than patching individual cells. This
eliminates stale event-listener leaks and simplifies reset logic to a single function call.

### TD-04 - Single state object

All mutable game state lives in one module-level gameState object: board, rows, cols,
totalMines, flaggedCount, revealedCount, timerInterval, elapsedSeconds, gameOver, firstClick.

### TD-05 - CSS classes as the source of visual truth

Cell appearance driven entirely by CSS classes on div elements. JavaScript writes class
names; CSS handles colours, borders, typography. Keeps logic and presentation decoupled.

### TD-06 - Event delegation on board container

A single pair of click and contextmenu listeners on the board container. Event delegation
reads data-row and data-col attributes from event.target, reducing listener count from
O(rows x cols) to O(1) and eliminating listener leaks on reset.

---

## Data Model

### Cell object (stored at board[row][col])

| Property      | Type    | Description |
|---------------|---------|-------------|
| mine          | boolean | true if this cell contains a mine |
| revealed      | boolean | true if the player has uncovered this cell |
| flagged       | boolean | true if the player has placed a flag here |
| adjacentMines | number  | count of mines in the 8 surrounding cells (0-8) |

### gameState object

| Property       | Type    | Description |
|----------------|---------|-------------|
| board          | array   | Cell[][] - 2-D array indexed [row][col] |
| rows           | number  | active board row count |
| cols           | number  | active board column count |
| totalMines     | number  | mine count for current difficulty |
| flaggedCount   | number  | number of flags currently placed |
| revealedCount  | number  | number of non-mine cells revealed |
| timerInterval  | number  | setInterval ID (null when stopped) |
| elapsedSeconds | number  | seconds elapsed since first click |
| gameOver       | boolean | true when game has ended (win or lose) |
| firstClick     | boolean | true until the first cell is clicked |

### Difficulty presets

| Name         | rows | cols | mines |
|--------------|------|------|-------|
| Beginner     | 9    | 9    | 10    |
| Intermediate | 16   | 16   | 40    |
| Expert       | 16   | 30   | 99    |

---

## File Structure

    src/
      index.html    - Game shell: head, header bar, board container, link/script tags
      style.css     - Visual styles: layout, cell states, header, overlay/modal
      game.js       - Game logic: state, init, mine placement, reveal, flag,
                      win/lose detection, timer, difficulty/reset

    specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/tests/
      test_F001_board_render.js
      test_F002_mine_placement.js
      test_F003_cell_reveal.js
      test_F004_flag_placement.js
      test_F005_win_lose.js
      test_F006_timer.js
      test_F007_difficulty_reset.js

---

## Feature Dependency Graph

    F001  shell + grid           priority 1
      +-> F002  mine placement   priority 2
            +-> F003  reveal + flood-fill  priority 11
                  +-> F005  win/lose       priority 21
      +-> F004  flag + counter   priority 12
            +-> F005  win/lose             priority 21
      +-> F006  timer            priority 22
      +-> F007  difficulty+reset priority 41
           +-> F002  mine placement
           +-> F006  timer

Implementation order: F001 -> F002 -> F003 -> F004 -> F005 -> F006 -> F007

---

## Out of Scope / Future Work

- Custom board dimensions entered by the user.
- Persistent best-time high scores via localStorage.
- Chord-click (auto-reveal neighbours when adjacent flag count matches cell number).
- Touch/stylus support on mobile devices.
- Undo / step-back functionality.
- Dark mode toggle.
- Keyboard navigation of individual cells.