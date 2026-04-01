# Plan: Minesweeper Web Game

**Feature ID**: 001
**Phase**: plan
**Date**: 2026-03-29

---

## Architecture

Architecture pattern: Single-file vanilla JS with IIFE module pattern (layered logical separation inside one HTML file).

Key architectural decisions:

- Single index.html file holds all HTML, an embedded style block, and a script block wrapped in an IIFE to prevent global namespace pollution (TR-04)
- Three logical JS modules defined as plain objects inside the IIFE: GameState, BoardRenderer, and GameController -- separation of concerns without ES modules or bundling
- CSS Grid drives board layout; grid-template-columns set programmatically via inline style on the board container to match column count at runtime
- Cell state represented entirely through CSS classes on div elements -- no direct style manipulation in JS
- BFS flood-fill implemented with a while loop and a JS Array acting as a queue to avoid call-stack overflow on large empty boards (TR-07)
- Timer uses Date.now() snapshot arithmetic (not raw tick counting) inside a 1-second setInterval to prevent drift (TR-08)
- No external files, CDN links, or ES module import statements -- everything inline (TR-01, TR-02)

---

## File Structure

One deliverable file only:

    specs/001-minesweeper-web-game/
      plan.md          <- this file
      research.md      <- technical notes
      spec.md          <- requirements
      state.yaml       <- workflow state
      domain-memory.yaml

    index.html         <- single deliverable (created at implementation)

index.html internal sections:
1. head: meta charset, viewport, title, style block
2. body: #app container with difficulty-bar, game-header, board-wrapper, game-message
3. script block: IIFE containing GameState, BoardRenderer, GameController, then bootstrap

---

## HTML Structure

### Difficulty bar (#difficulty-bar)

Four button elements: Easy, Medium, Hard, Custom. Active preset receives class "active".
Custom mode reveals a #custom-inputs div with three number inputs (width, height, mines) and an Apply button.

### Game header (#game-header)

Flexbox row with three children:
- #mine-counter: mines remaining, zero-padded 3 digits, monospace font with 7-segment-style CSS
- #reset-btn: smiley face emoji button, emoji changes on lose/win
- #timer: elapsed seconds, same CSS style as mine counter

### Board wrapper (#board-wrapper)

overflow: auto container so large boards scroll on small screens (TR-05).

### Board (#board)

CSS grid container. grid-template-columns set at render time to: repeat(N, var(--cell-size))

### Cells

Each cell is a div with data-row and data-col attributes. State expressed purely through CSS classes:

| Class | Meaning |
|---|---|
| cell | base class, always present |
| hidden | unrevealed, raised 3-D border |
| revealed | flat, slightly inset appearance |
| revealed-0 | blank (0 neighbours), darker background |
| revealed-N (N=1..8) | coloured digit, class drives text colour |
| flagged | hidden style + flag emoji text node |
| mine | revealed mine on lose board sweep |
| mine-fatal | mine the player clicked, red background |
| wrong-flag | flagged non-mine cell shown on lose |

Cell text content (number, flag emoji, mine emoji) inserted as textContent by BoardRenderer.

---

## CSS Approach

### 7-segment LCD aesthetic

Header digits use Courier New monospace, black background, red text (#f00), letter-spacing 2px.
No external font dependency required.

### Cell sizing

CSS custom property --cell-size: 28px controls both width and height of every cell.

### Raised/inset border effect

Hidden cells: border-color #fff #808080 #808080 #fff (classic Windows 95 bevel).
Revealed cells: 1px solid #808080 border, slightly darker #bdbdbd background.

### Number colours (classic palette)

| Count | Colour |
|---|---|
| 1 | #0000ff (blue) |
| 2 | #008000 (green) |
| 3 | #ff0000 (red) |
| 4 | #000080 (navy) |
| 5 | #800000 (maroon) |
| 6 | #008080 (teal) |
| 7 | #000000 (black) |
| 8 | #808080 (grey) |

### Game-over / win banner

Inline div below the board, hidden by default (display: none via .hidden class).
Uses same Windows bevel border as cells for visual consistency.

---

## JS Module Organisation

All code lives inside one IIFE. Three module objects declared in sequence inside it.
GameController references both GameState and BoardRenderer.

### GameState

Owns all mutable game data. No DOM access whatsoever.

Properties:
- cols, rows, mineCount: current board configuration
- board[][]: 2-D array, each cell is { isMine, isRevealed, isFlagged, neighbourCount }
- gameStatus: 'idle' | 'playing' | 'won' | 'lost'
- minesRemaining: mineCount minus flags placed (can go negative)
- revealedCount: total revealed non-mine cells so far
- minesPlaced: boolean, false until first left-click

Methods:
- init(cols, rows, mineCount) -- reset all state, create empty board array
- placeMines(safeRow, safeCol) -- Fisher-Yates shuffle excluding safe zone
- computeNeighbours() -- count adjacent mines for all non-mine cells
- revealCell(row, col) -- returns array of newly revealed {row,col} pairs
- toggleFlag(row, col) -- toggle isFlagged, adjust minesRemaining
- checkWin() -- returns boolean: revealedCount equals totalCells minus mineCount
- getAllMines() -- returns array of {row, col} for all mine positions

### BoardRenderer

Reads from GameState, writes to the DOM. Contains zero game logic.

Properties: boardEl, mineCounterEl, timerEl, resetBtnEl, messageEl (all cached in init)

Methods:
- init() -- cache all DOM element references once on startup
- renderBoard() -- tear down existing cells and rebuild full grid
- updateCell(row, col) -- refresh single cell CSS classes and text content
- updateCells(coords) -- batch updateCell for array of {row, col} pairs
- updateMineCounter(n) -- format as zero-padded 3-digit string and set textContent
- updateTimer(seconds) -- format, cap at 999, set textContent
- updateResetBtn(status) -- swap emoji based on idle/won/lost
- showMessage(text) -- remove hidden class, set textContent
- hideMessage() -- add hidden class
- formatDigits(n, width) -- zero-pad helper used by counter and timer

### GameController

Wires DOM events to GameState mutations and BoardRenderer updates.
Owns the timer setInterval and the touch long-press setTimeout.

Properties: timerInterval, startTime, touchTimer

Methods:
- init() -- attach all event listeners, call GameState.init, BoardRenderer.renderBoard
- newGame(cols, rows, mineCount) -- reset, re-render, hide message, reset timer
- onCellClick(row, col) -- left-click handler
- onCellRightClick(row, col) -- right-click flag toggle handler
- startTimer() / stopTimer() / resetTimer()
- onTouchStart / onTouchEnd / onTouchMove -- 500ms long-press logic
- handleWin() / handleLoss(fatalRow, fatalCol)

### Bootstrap

DOMContentLoaded listener calls BoardRenderer.init() then GameController.init().

---

## Algorithm Details

### Mine placement -- Fisher-Yates (F003)

1. Build candidates[] containing all {row, col} pairs for the full board
2. Build safeSet: the clicked cell plus up to 8 neighbours, clamped to board edges
3. Filter candidates to exclude safeSet entries
   Fallback: if filtered candidates.length < mineCount, only exclude the clicked cell itself
4. Fisher-Yates in-place shuffle of the filtered candidates array:
     for i from length-1 down to 1:
       j = Math.floor(Math.random() * (i + 1))
       swap candidates[i] and candidates[j]
5. Take first mineCount entries, set isMine = true on those cells
6. Call computeNeighbours()

### Neighbour count computation

For each non-mine cell at (r, c):
  count = 0
  for each of up to 8 adjacent (nr, nc) within board bounds:
    if board[nr][nc].isMine: count++
  board[r][c].neighbourCount = count

### Flood-fill BFS reveal (F004)

revealCell(row, col) returns array of all newly revealed cell coordinates:

1. Guard: if cell already revealed or flagged, return empty array
2. Mark cell.isRevealed = true, increment revealedCount, add {row, col} to revealed[]
3. If cell.neighbourCount === 0 and not isMine, run BFS:
     queue = [{row, col}]
     visited = new Set
     while queue is not empty:
       {r, c} = queue.shift()
       for each adjacent (nr, nc) within board bounds:
         key = nr * 1000 + nc
         if key in visited: continue; visited.add(key)
         cell = board[nr][nc]
         if revealed, flagged, or mine: continue
         mark isRevealed = true, increment revealedCount, push to revealed[]
         if cell.neighbourCount === 0: enqueue {nr, nc}
4. Return revealed[]

Array.shift() on max 480-element queue (30x16 board) is acceptable at this scale.
No recursion -- avoids call-stack overflow regardless of board size (TR-07).

### Win condition check

checkWin() returns: revealedCount === (rows * cols - mineCount)

Called in onCellClick after every successful reveal batch.
Lose check (isMine test) fires first so handleLoss is called before checkWin on mine click.

---

## Difficulty Presets and Custom Mode (F002)

PRESETS constant (immutable object, not reassigned):
  easy:   { cols: 9,  rows: 9,  mines: 10 }
  medium: { cols: 16, rows: 16, mines: 40 }
  hard:   { cols: 30, rows: 16, mines: 99 }

Custom input clamping (silent, no validation error messages shown):
  cols:  Math.min(50, Math.max(5, parsedInt))
  rows:  Math.min(30, Math.max(5, parsedInt))
  mines: Math.min(cols * rows - 9, Math.max(1, parsedInt))

Any preset click or custom Apply calls GameController.newGame(cols, rows, mines).
Active preset button gets class "active"; all siblings lose it.

---

## Event Handling

All board events delegated to the #board container (not individual cells) for performance.
Cell identified from event via e.target.closest("[data-row]").

### Left-click (reveal) -- onCellClick flow

1. Return early if gameStatus is 'won' or 'lost'
2. Return early if cell.isFlagged or cell.isRevealed
3. If GameState.minesPlaced is false:
   - GameState.placeMines(row, col)
   - GameState.minesPlaced = true
   - GameController.startTimer()
4. If board[row][col].isMine: handleLoss(row, col) and return
5. revealed = GameState.revealCell(row, col)
6. BoardRenderer.updateCells(revealed)
7. If GameState.checkWin(): handleWin()

### Right-click (flag) -- onCellRightClick flow

Always call e.preventDefault() on the contextmenu event (TR-06).

1. Return early if gameStatus is 'won' or 'lost'
2. Return early if cell.isRevealed
3. GameState.toggleFlag(row, col) -- updates isFlagged and minesRemaining
4. BoardRenderer.updateCell(row, col)
5. BoardRenderer.updateMineCounter(GameState.minesRemaining)

Timer does NOT start on right-click alone (per spec F007 and Assumptions section).

### Long-press touch flag

touchstart (passive: false): call preventDefault to block ghost click, start 500ms timeout.
touchend and touchmove: clearTimeout to cancel the pending flag action.
If timeout fires: call onCellRightClick(row, col).

### Reset button

Click on #reset-btn calls newGame(GameState.cols, GameState.rows, GameState.mineCount).

### Difficulty buttons

Click delegated on #difficulty-bar container.
Reads data-preset attribute from the clicked element to look up PRESETS.
Custom Apply button reads and clamps the three number inputs then calls newGame.

---

## Timer Implementation (F007)

startTimer():
  this.startTime = Date.now()
  this.timerInterval = setInterval(function callback() {
    var elapsed = Math.min(999, Math.floor((Date.now() - self.startTime) / 1000))
    BoardRenderer.updateTimer(elapsed)
  }, 1000)

stopTimer():
  clearInterval(this.timerInterval)
  this.timerInterval = null

resetTimer():
  this.stopTimer()
  this.startTime = null
  BoardRenderer.updateTimer(0)

Date.now() snapshot arithmetic prevents drift accumulation across long games (TR-08).
Displayed value is always capped at 999 via Math.min (spec F007).

---

## Win / Lose State Transitions (F006)

### Lose state

1. Set GameState.gameStatus = 'lost'
2. Call stopTimer()
3. For each mine cell ({row, col} from getAllMines()):
   - if not the fatal cell: add class 'mine' to its div
4. Add class 'mine-fatal' to the div of the cell the player clicked
5. Optionally: add class 'wrong-flag' to flagged non-mine cells
6. BoardRenderer.showMessage("Game Over")
7. BoardRenderer.updateResetBtn("lost")
Board interaction is blocked by the gameStatus guard at the top of onCellClick/onCellRightClick.

### Win state

1. Set GameState.gameStatus = 'won'
2. Call stopTimer()
3. For each unflagged mine cell: set cell.isFlagged = true, call BoardRenderer.updateCell (cosmetic auto-flag)
4. BoardRenderer.updateMineCounter(0)
5. elapsed = Math.floor((Date.now() - this.startTime) / 1000)
6. BoardRenderer.showMessage("You Win! Time: " + elapsed + "s")
7. BoardRenderer.updateResetBtn("won")

---

## Responsive Layout (TR-05)

#app: display flex, flex-direction column, align-items center, min-width 320px.
#board-wrapper: overflow auto, max-width 100vw.

Board cells keep their fixed --cell-size dimension -- never shrunk.
board-wrapper scrolls horizontally and vertically when the board exceeds viewport.
Hard difficulty (30 cols x 28px cell = 840px total) scrolls on 320px-wide screens.

---

## Quality Gate Checklist

Before implementation is considered complete:

- [ ] All 12 acceptance criteria (US-01 through US-12) manually verified in browser
- [ ] No global variables leaked to window (verified via browser console)
- [ ] Context menu suppressed on all right-clicks over board cells (TR-06)
- [ ] First click never hits a mine on any board including a 5x5 custom board with 1 mine
- [ ] Flood-fill terminates instantly on a 30x16 board with all cells empty
- [ ] Timer shows 000 on load, starts on first click, stops on game end, caps at 999
- [ ] Custom mode input clamping works at all boundary values (width=5, mines=1)
- [ ] File opens correctly via file:// in Chrome 120+, Firefox 120+, Edge 120+, Safari 17+

---

## Reuse Opportunities

REUSE: None -- this is a standalone greenfield single-file game with no shared codebase.
All logic is fully self-contained within index.html.
Justification: the single vanilla-JS file constraint with no external dependencies means
there are no shared libraries, utilities, or components anywhere in the project to pull from.
Every module is purpose-built for this feature.

---

## Risk Assessment

| Risk | Likelihood | Mitigation |
|---|---|---|
| BFS call-stack overflow on large empty board | Low | Iterative while-loop queue; no recursion |
| Timer drift on long games | Low | Date.now() snapshots, not tick counting |
| Ghost click after long-press on touch | Medium | preventDefault in touchstart handler |
| Board overflow on Hard (30 cols) at 320px viewport | Medium | overflow: auto on board-wrapper |
| Mine placed on first click cell | Impossible by design | Safe-zone exclusion in placeMines() |

No critical blockers identified. All seven features (F001-F007) are implementable within the
single-file vanilla-JS constraint using standard browser APIs available in all target browsers.
