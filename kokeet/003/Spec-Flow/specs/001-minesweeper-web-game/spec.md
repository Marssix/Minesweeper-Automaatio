# Spec: Minesweeper Web Game

**Feature ID**: 001
**Slug**: minesweeper-web-game
**Status**: spec
**Date**: 2026-03-29

---

## Overview

A fully playable classic Minesweeper clone delivered as a single self-contained index.html file
with all CSS and JavaScript embedded inline. No build tools, no external dependencies, no server
required. The game runs in any modern evergreen browser (Chrome, Firefox, Edge, Safari) by opening
the file directly from disk.

The implementation reproduces the core Windows Minesweeper experience: configurable grid sizes,
mine placement deferred until the first click, recursive reveal for empty cells, right-click
flagging, a mines-remaining counter, an elapsed-time display, and clear win/lose states with
restart capability.

---

## Goals

- Deliver a complete, bug-free Minesweeper game in one file
- Match the classic game rules exactly with sensible UI defaults
- Support three standard difficulty presets plus a custom mode
- Ensure the first click is always safe (mine placement deferred)
- Work without any network access, install step, or build process

---

## Out of Scope

- Leaderboards or persistent high-score storage
- Network multiplayer
- Animations beyond simple CSS transitions
- Accessibility features beyond basic keyboard support
- Mobile-specific touch gestures other than long-press flagging

---

## Feature Specifications

### F001 -- Game Board and Cell Rendering

The board is a CSS grid where each cell is a div or button element. Grid dimensions are driven
by a JS data structure and grid-template-columns is set programmatically to match column count.

**Cell states and visual representation:**

| State                          | Visual                                         |
|--------------------------------|------------------------------------------------|
| Hidden (unrevealed)            | Raised 3-D border, neutral background          |
| Revealed blank (0 neighbours) | Flat, slightly darker background, no number    |
| Revealed numbered (1-8)        | Flat background, coloured digit                |
| Flagged                        | Hidden style + flag icon                       |
| Mine normal (lose reveal)      | Dark background + mine icon                    |
| Mine fatal (clicked mine)      | Red/highlighted background + mine icon         |
| Mine wrong flag (optional)     | Flag with X overlay                            |

**Neighbour-count colour palette (classic):**

| Count | Colour           |
|-------|------------------|
| 1     | blue   (#0000ff) |
| 2     | green  (#008000) |
| 3     | red    (#ff0000) |
| 4     | navy   (#000080) |
| 5     | maroon (#800000) |
| 6     | teal   (#008080) |
| 7     | black  (#000000) |
| 8     | grey   (#808080) |

The header area contains: a mines-remaining counter (left), a reset button (centre), and a timer
display (right). All three use a 7-segment LCD digit aesthetic via CSS or a monospaced font.

---

### F002 -- Difficulty Selection and Board Initialisation

A row of controls above the board lets the player choose difficulty.

| Preset | Columns | Rows | Mines |
|--------|---------|------|-------|
| Easy   | 9       | 9    | 10    |
| Medium | 16      | 16   | 40    |
| Hard   | 30      | 16   | 99    |

A fourth Custom option reveals input fields for width, height, and mine count:

- Width: 5 to 50 columns
- Height: 5 to 30 rows
- Mines: 1 to (width x height - 9)

Selecting any preset or submitting custom values immediately resets the board, clears the timer,
and re-renders the grid. The active difficulty is visually indicated (highlighted button).

Board data model: a 2-D array board[row][col] where each cell object holds:
  { isMine, isRevealed, isFlagged, neighbourCount }

---

### F003 -- Mine Placement with First-Click Safety

Mines are NOT placed at board initialisation. Placement happens on the very first left-click.

The placement algorithm:

1. Build a list of all cell coordinates, excluding the clicked cell and its up-to-8 neighbours.
2. Shuffle the list using Fisher-Yates.
3. Select the first mineCount entries as mine positions.
4. Mark isMine = true for those cells.
5. Compute neighbourCount for every non-mine cell by counting adjacent mines.

After this step the board is fully initialised and the reveal logic (F004) executes normally.

Fallback: if the board is too small to exclude 9 safe cells, exclude only the clicked cell.

---

### F004 -- Cell Reveal Logic with Flood-Fill

Left-click on a hidden, unflagged cell:

1. If game not started, trigger mine placement (F003) first.
2. If isMine, transition to lose state (F006).
3. Mark isRevealed = true.
4. If neighbourCount === 0, run BFS flood-fill:
   a. Enqueue all 8 neighbours.
   b. For each hidden, unflagged, non-mine neighbour: reveal it.
   c. If that neighbour also has neighbourCount === 0, enqueue its neighbours.
   d. Repeat until queue is empty.
5. After every reveal, check win condition (F006).
6. Re-render all affected cells.

Left-click on revealed cell: no action.
Left-click on flagged cell: no action.

---

### F005 -- Flag and Unflag Cells

Right-click (contextmenu event) on a hidden cell:

- If unflagged: set isFlagged = true, decrement mines counter.
- If flagged: set isFlagged = false, increment mines counter.
- preventDefault() called to suppress browser context menu.

Long-press on touch devices: a touch held for >= 500 ms triggers the same flag/unflag logic.

Rules:
- Flagged cells cannot be revealed by left-click.
- The mines counter can go negative (more flags than mines).
- Flags on non-mine cells are valid and not blocked.

---

### F006 -- Win and Lose Detection

Lose condition (player reveals a mine):

1. Stop the timer.
2. Set game state to lost.
3. Disable all board interactions.
4. Reveal every mine on the board.
5. Mark the fatal mine with a distinct red style.
6. Display a Game Over banner with a New Game button.

Win condition (all non-mine cells revealed):

1. Stop the timer.
2. Set game state to won.
3. Disable all board interactions.
4. Auto-flag any remaining unflagged mines (cosmetic).
5. Display a You Win\! banner showing elapsed time with a New Game button.

Win check after every reveal:
  revealedCount === (totalCells - mineCount)

---

### F007 -- Timer Display

The timer counts elapsed seconds from the first left-click until the game ends.

Behaviour:
- Shows 000 at game start (before first click).
- Increments by 1 each second once started.
- Capped at 999 (does not roll over).
- Stops immediately on win or lose.
- Resets to 000 when difficulty changes or reset button is pressed.
- Displayed as a zero-padded 3-digit number with 7-segment LCD aesthetic.

Implementation note: use Date.now() snapshots to avoid setInterval drift.

---

## User Stories and Acceptance Criteria

### US-01 -- First-time player starts a game

**Given** the player opens index.html in a browser,
**When** the page loads,
**Then** the board renders in Easy mode (9x9, 10 mines), the mines counter shows 010, the
timer shows 000, and all cells are hidden.

---

### US-02 -- Player changes difficulty

**Given** the game is on the default Easy board,
**When** the player clicks the Hard difficulty button,
**Then** the board re-renders as a 30x16 grid, the mines counter resets to 099, the timer
resets to 000, and all cells are hidden.

---

### US-03 -- First click is always safe

**Given** a fresh board (no mines placed yet),
**When** the player left-clicks any cell,
**Then** the clicked cell is never a mine, mines are placed on the remaining cells, and the
clicked cell and its immediate neighbours are guaranteed safe.

---

### US-04 -- Empty cell reveals a cascade

**Given** a board where the clicked cell has zero mine neighbours,
**When** the player left-clicks that cell,
**Then** all connected empty and numbered cells are revealed recursively via flood-fill, stopping
at board edges or cells adjacent to mines.

---

### US-05 -- Player flags a suspicious cell

**Given** the game has started and a cell is hidden and unflagged,
**When** the player right-clicks that cell,
**Then** a flag icon appears, the mines counter decrements by 1, and a subsequent left-click
on that cell has no effect.

---

### US-06 -- Player unflags a cell

**Given** a cell is flagged,
**When** the player right-clicks it again,
**Then** the flag is removed, the mines counter increments by 1, and the cell can be revealed
by left-click.

---

### US-07 -- Player reveals a mine (lose)

**Given** the game is in progress,
**When** the player left-clicks a mine cell,
**Then** the timer stops, all mines are revealed, the fatal mine is highlighted in red, board
interaction is disabled, and a Game Over message appears.

---

### US-08 -- Player wins by revealing all safe cells

**Given** the game is in progress,
**When** the last non-mine cell is revealed,
**Then** the timer stops, remaining mines are auto-flagged, board interaction is disabled, and
a You Win\! message with the elapsed time is displayed.

---

### US-09 -- Timer counts elapsed seconds

**Given** the player has made their first move,
**When** seconds pass during active gameplay,
**Then** the timer increments by 1 each second, does not exceed 999, and stops on game end.

---

### US-10 -- Player resets mid-game

**Given** the game is in any state,
**When** the player clicks the reset button,
**Then** the board clears to all-hidden cells, the timer resets to 000, the mines counter resets
to the current difficulty mine count, and any overlays are dismissed.

---

### US-11 -- Custom difficulty

**Given** the player selects Custom from the difficulty controls,
**When** the player enters width=20, height=10, mines=30 and confirms,
**Then** a 20x10 board renders with the mines counter showing 030.

---

### US-12 -- Long-press flag on touch device

**Given** the player is using a touch-screen device,
**When** the player presses and holds a hidden cell for 500 ms or more,
**Then** a flag is placed or removed on that cell, equivalent to a right-click flag.

---

## Technical Requirements

### TR-01 -- Single file delivery
All HTML, CSS, and JS must be in a single index.html using style and script tags. No external
files, CDN links, or ES module imports.

### TR-02 -- No build tooling
The file must work by opening it directly in a browser (file:// protocol).

### TR-03 -- Browser compatibility
Must function in Chrome 120+, Firefox 120+, Edge 120+, and Safari 17+.

### TR-04 -- Encapsulated JS
All game logic encapsulated in an IIFE or module-pattern object; no global window pollution.

### TR-05 -- Responsive layout
Board scrollable on small screens; header controls functional at viewport width >= 320 px.

### TR-06 -- Context menu suppressed
preventDefault() called on contextmenu events from the game board.

### TR-07 -- Performance
Flood-fill re-renders within one animation frame for any board up to 30x16.

### TR-08 -- Timer accuracy
Timer uses Date.now() snapshots, not raw setInterval tick count, to prevent drift.

---

## Constraints

- Vanilla HTML/CSS/JS only -- no frameworks, libraries, or polyfill scripts
- Single index.html file -- no separate .css or .js files
- Must work via file:// (no server required)
- All assets inline (CSS characters, Unicode symbols, or data URIs)
- Target browsers: Chrome 120+, Firefox 120+, Edge 120+, Safari 17+

---

## Assumptions and Defaults Applied

- Default difficulty on load: Easy (9x9, 10 mines)
- First-click safe zone: clicked cell plus its 8 neighbours excluded from mine placement
- Flood-fill algorithm: BFS (queue-based, avoids call-stack overflow on large empty boards)
- Win condition: all non-mine cells revealed (flags on remaining mines not required)
- Timer cap: 999 seconds, matching the classic game
- Timer starts on: first left-click (flagging before clicking does not start the timer)
- Mine counter: can go negative (player placed more flags than mines)
- Reset button: smiley-face emoji or plain New Game text button
- Game-over display: inline banner rather than a modal overlay
- Custom mode validation: silently clamp inputs to valid ranges
