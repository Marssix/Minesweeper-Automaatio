# Tasks: Browser-Based Classic Minesweeper

**Feature ID**: 001
**Slug**: 001-minesweeper-peli-selaimessa-pelattava-klassinen
**Generated**: 2026-03-28
**Total Tasks**: 30
**TDD Phases**: RED (write failing test first) -> GREEN (make it pass) -> REFACTOR (clean up)

---

## Task Index

| ID   | Phase    | Feature | Description                                                   | Priority |
|------|----------|---------|---------------------------------------------------------------|----------|
| T001 | RED      | F001    | Write test: board renders with correct dimensions             | [P]      |
| T002 | GREEN    | F001    | Create index.html and style.css shell                         | [P]      |
| T003 | GREEN    | F001    | Implement renderBoard() and CSS Grid layout                   | [P]      |
| T004 | RED      | F001    | Write test: header bar elements present                       |          |
| T005 | GREEN    | F001    | Add header HTML structure and CSS styling                     |          |
| T006 | RED      | F001    | Write test: cell CSS class states                             |          |
| T007 | GREEN    | F001    | Implement updateCellDOM() with all class states               |          |
| T008 | REFACTOR | F001    | Refactor CSS Grid and cell styling for clarity                |          |
| T009 | RED      | F002    | Write test: buildEmptyBoard returns correct shape             | [P]      |
| T010 | GREEN    | F002    | Implement buildEmptyBoard() pure function                     | [P]      |
| T011 | RED      | F002    | Write test: placeMines count and safe-cell guarantee          | [P]      |
| T012 | GREEN    | F002    | Implement placeMines() with Fisher-Yates sampling             | [P]      |
| T013 | RED      | F002    | Write test: computeAdjacentCounts correctness                 |          |
| T014 | GREEN    | F002    | Implement computeAdjacentCounts() with boundary clamping      |          |
| T015 | REFACTOR | F002    | Refactor mine placement into pure testable functions          |          |
| T016 | RED      | F003    | Write test: single numbered cell reveal                       | [P]      |
| T017 | GREEN    | F003    | Implement revealCell() with mine and guard logic              | [P]      |
| T018 | RED      | F003    | Write test: BFS flood-fill expands empty region               | [P]      |
| T019 | GREEN    | F003    | Implement floodFill() iterative BFS queue                     | [P]      |
| T020 | RED      | F004    | Write test: toggleFlag on unrevealed cell                     |          |
| T021 | GREEN    | F004    | Implement toggleFlag() and updateMineCounter()                |          |
| T022 | RED      | F004    | Write test: flagged cell blocks reveal and context menu       |          |
| T023 | GREEN    | F004    | Wire contextmenu preventDefault and flag guards               |          |
| T024 | RED      | F005    | Write test: triggerLose exposes all mines                     | [P]      |
| T025 | GREEN    | F005    | Implement triggerLose(), triggerWin(), showEndMessage()       | [P]      |
| T026 | RED      | F006    | Write test: timer start/stop/reset/cap behaviour              |          |
| T027 | GREEN    | F006    | Implement startTimer(), tickTimer(), stopTimer()              |          |
| T028 | RED      | F007    | Write test: difficulty presets and New Game reset             |          |
| T029 | GREEN    | F007    | Implement setDifficulty(), newGame(), DOMContentLoaded wiring |          |
| T030 | REFACTOR | ALL     | Integration pass: no global leaks, no stale intervals         |          |

---

## Detailed Tasks

---

### T001 [RED] [P] - Write test: board renders with correct dimensions

**Feature**: F001 - HTML/CSS game shell and board grid rendering
**TDD Phase**: RED - write the failing test first, no implementation yet

**Description**: Create the test harness infrastructure and write failing tests for F001
Scenario 1.1 (board dimensions) and Scenario 1.4 (no horizontal scroll at desktop width).

**Acceptance Criteria**:
- tests/harness.js exists with assert(condition, message) and summary() functions
- tests/runner.html loads harness.js and all feature test scripts as type="module"
- tests/test_F001_board_render.js exists and fails clearly before game.js is created
- Test checks that #board has --cols and --rows CSS custom properties matching Beginner preset (9 cols, 9 rows)
- Test checks that the number of .cell children inside #board equals rows * cols (81)

**Files to create**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/tests/harness.js
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/tests/runner.html
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/tests/test_F001_board_render.js

**Files to modify**: none

**Dependencies**: none

---

### T002 [GREEN] [P] - Create index.html and style.css shell

**Feature**: F001 - HTML/CSS game shell and board grid rendering
**TDD Phase**: GREEN - create minimum structure to unblock T001 assertions

**Description**: Write src/index.html with the required semantic structure and src/style.css
with base reset, CSS custom properties, and placeholder class stubs for all cell states.

**Acceptance Criteria**:
- src/index.html opens in a modern browser without console errors
- <header id="game-header"> contains #mine-counter, #difficulty-controls, #new-game, and #timer
- <div id="game-container"> is the board mount point
- src/style.css linked in <head>; src/game.js loaded as type="module" before </body>
- style.css declares --cell-size: 32px and CSS class stubs: .cell--unrevealed, .cell--revealed,
  .cell--flagged, .cell--mine, .cell--exploded, .cell--empty, .cell--1 through .cell--8

**Files to create**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/src/index.html
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/src/style.css

**Files to modify**: none

**Dependencies**: T001

---

### T003 [GREEN] [P] - Implement renderBoard() and CSS Grid layout

**Feature**: F001 - HTML/CSS game shell and board grid rendering
**TDD Phase**: GREEN - implement renderBoard() to make T001 tests pass

**Description**: Create src/game.js with the DIFFICULTIES constant, the gameState singleton,
and a working renderBoard() function. Wire DOMContentLoaded to call initBoard("beginner").

**Acceptance Criteria**:
- renderBoard() creates div#board and sets inline CSS custom properties --cols and --rows
- CSS rule grid-template-columns: repeat(var(--cols), var(--cell-size)) produces the grid
- Exactly rows * cols div.cell elements created, each with data-row and data-col attributes
- Each cell starts with className = "cell cell--unrevealed"
- #board is appended to #game-container
- Opening src/index.html shows a 9x9 grid of uniform cells
- T001 test assertions pass when runner.html is opened in a browser

**Files to create**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/src/game.js

**Files to modify**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/src/style.css

**Dependencies**: T002

---

### T004 [RED] - Write test: header bar elements present

**Feature**: F001 - HTML/CSS game shell and board grid rendering
**TDD Phase**: RED - add Scenario 1.2 assertions to the existing test file

**Description**: Extend test_F001_board_render.js with assertions that verify the header
bar contains all required elements with correct initial values.

**Acceptance Criteria**:
- Test asserts #mine-counter exists in the DOM
- Test asserts #timer exists and textContent equals "000" after page load
- Test asserts #new-game button exists and is keyboard-focusable (not tabindex="-1")
- Test asserts #difficulty-controls contains exactly three radio inputs with values
  "beginner", "intermediate", "expert"
- Test asserts the beginner radio is checked by default

**Files to modify**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/tests/test_F001_board_render.js

**Dependencies**: T001

---

### T005 [GREEN] - Add header HTML structure and CSS styling

**Feature**: F001 - HTML/CSS game shell and board grid rendering
**TDD Phase**: GREEN - make T004 assertions pass

**Description**: Ensure index.html has the complete header structure with correct initial
text values, and style.css has header styling that visually separates it from the board.

**Acceptance Criteria**:
- #mine-counter initial textContent is "010" (Beginner default)
- #timer initial textContent is "000"
- Three radio inputs correctly nested in #difficulty-controls; beginner is checked
- #new-game is a <button> element (keyboard accessible natively)
- Header bar uses flexbox with spacing; visually distinct from board area
- T004 assertions pass

**Files to modify**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/src/index.html
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/src/style.css

**Dependencies**: T004, T002

---

### T006 [RED] - Write test: cell CSS class states

**Feature**: F001 - HTML/CSS game shell and board grid rendering
**TDD Phase**: RED - write failing assertions for Scenario 1.3 (six cell visual states)

**Description**: Add tests to test_F001_board_render.js that verify updateCellDOM()
produces the correct className string for every possible cell visual state.

**Acceptance Criteria**:
- Test mutates a cell in gameState.board then calls updateCellDOM(r, c) and asserts className:
  - Unrevealed unflagged: "cell cell--unrevealed"
  - Flagged unrevealed: "cell cell--unrevealed cell--flagged"
  - Revealed empty: "cell cell--revealed cell--empty"
  - Revealed numbered (adjacentMines=3): "cell cell--revealed cell--3"
  - Revealed mine: "cell cell--revealed cell--mine"
  - Revealed exploded mine: "cell cell--revealed cell--mine cell--exploded"
- All assertions fail until updateCellDOM is fully implemented

**Files to modify**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/tests/test_F001_board_render.js

**Dependencies**: T003

---

### T007 [GREEN] - Implement updateCellDOM() with all class states

**Feature**: F001 - HTML/CSS game shell and board grid rendering
**TDD Phase**: GREEN - implement updateCellDOM() to make T006 pass

**Description**: Write updateCellDOM(row, col) in game.js. Selects the DOM element
by data-row/data-col attributes and sets className and textContent based on cell state.

**Acceptance Criteria**:
- Selects element: boardEl.querySelector("[data-row=" + row + "][data-col=" + col + "]")
- Builds className from the cell state matrix in the plan (six distinct states)
- Sets element.textContent to digit string for numbered cells; empty string otherwise
- cell--exploded class added only when cell.mine === true AND cell.exploded === true
- No inline styles set from JavaScript (TD-05)
- All T006 className assertions pass

**Files to modify**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/src/game.js

**Dependencies**: T006

---

### T008 [REFACTOR] - Refactor CSS Grid and cell styling for clarity

**Feature**: F001 - HTML/CSS game shell and board grid rendering
**TDD Phase**: REFACTOR - clean up visual presentation without breaking tests

**Description**: Review style.css after T002-T007. Apply classic Minesweeper number
colours, ensure unrevealed cells have a raised appearance, confirm Expert board fits
a 1024px viewport without horizontal scrolling.

**Acceptance Criteria**:
- Number colours match classic convention: 1=blue, 2=green, 3=red, 4=dark blue,
  5=dark red, 6=teal, 7=black, 8=grey
- .cell--unrevealed has raised appearance (outset border or box-shadow)
- A media rule or CSS clamp reduces --cell-size at narrow viewports so 30-column
  Expert board does not overflow a 1024px window
- .end-overlay defined in CSS with position:fixed, minimum opacity >= 0.7, centred heading
- All T001, T004, T006 assertions still pass after style changes

**Files to modify**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/src/style.css

**Dependencies**: T007

---

### T009 [RED] [P] - Write test: buildEmptyBoard returns correct shape

**Feature**: F002 - Mine placement and board initialisation logic
**TDD Phase**: RED - write failing unit tests for buildEmptyBoard()

**Description**: Create tests/test_F002_mine_placement.js with assertions that verify
buildEmptyBoard(rows, cols) returns a correctly-shaped 2-D array with default cell values.

**Acceptance Criteria**:
- Test imports or accesses buildEmptyBoard from game.js
- buildEmptyBoard(9, 9) returns an array of length 9
- Each row is an array of length 9
- Every cell has { mine: false, revealed: false, flagged: false, adjacentMines: 0 }
- buildEmptyBoard(16, 30) returns correct dimensions for Expert preset
- Tests fail until buildEmptyBoard is implemented and accessible

**Files to create**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/tests/test_F002_mine_placement.js

**Files to modify**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/tests/runner.html

**Dependencies**: T003

---

### T010 [GREEN] [P] - Implement buildEmptyBoard() pure function

**Feature**: F002 - Mine placement and board initialisation logic
**TDD Phase**: GREEN - implement buildEmptyBoard to make T009 pass

**Description**: Add buildEmptyBoard(rows, cols) to game.js. Must be a pure function
with no side effects on gameState and no DOM interaction.

**Acceptance Criteria**:
- Returns a rows x cols 2-D array (array of arrays)
- Every cell: { mine: false, revealed: false, flagged: false, adjacentMines: 0 }
- Function body contains no reference to gameState
- Function is exported or accessible via a test surface
- All T009 assertions pass

**Files to modify**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/src/game.js

**Dependencies**: T009

---

### T011 [RED] [P] - Write test: placeMines count and safe-cell guarantee

**Feature**: F002 - Mine placement and board initialisation logic
**TDD Phase**: RED - write failing tests for Scenarios 2.1, 2.2, 2.3

**Description**: Add assertions to test_F002_mine_placement.js that verify
placeMines(board, rows, cols, mineCount, safeRow, safeCol) places the correct number
of non-overlapping mines and never places a mine on the safe cell.

**Acceptance Criteria**:
- Calls placeMines(board, 9, 9, 10, 4, 4) and counts cell.mine === true cells
- Asserts count equals exactly 10
- Asserts board[4][4].mine === false (safe cell guarantee)
- Runs placement 20 times; asserts safe cell invariant holds on every run
- Asserts mine positions are unique (no two cells share the same mine)
- Tests fail until placeMines is implemented

**Files to modify**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/tests/test_F002_mine_placement.js

**Dependencies**: T010

---

### T012 [GREEN] [P] - Implement placeMines() with Fisher-Yates sampling

**Feature**: F002 - Mine placement and board initialisation logic
**TDD Phase**: GREEN - implement placeMines to make T011 pass

**Description**: Add placeMines(board, rows, cols, mineCount, safeRow, safeCol) to
game.js. Build a candidate list excluding the safe cell, shuffle with Fisher-Yates,
select first mineCount positions, then call computeAdjacentCounts.

**Acceptance Criteria**:
- Builds candidate list of all {r, c} pairs except {safeRow, safeCol}
- Fisher-Yates in-place shuffle for uniform distribution
- Selects first mineCount items and sets board[r][c].mine = true
- Calls computeAdjacentCounts(board, rows, cols) after placement
- Contains no while(true) loop
- All T011 assertions pass

**Files to modify**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/src/game.js

**Dependencies**: T011

---

### T013 [RED] - Write test: computeAdjacentCounts correctness

**Feature**: F002 - Mine placement and board initialisation logic
**TDD Phase**: RED - write failing tests for Scenario 2.4

**Description**: Add assertions to test_F002_mine_placement.js that verify
computeAdjacentCounts fills in correct values including edge and corner boundary clamping.

**Acceptance Criteria**:
- Hand-crafts a 3x3 board with one mine at [1][1] (centre)
- After computeAdjacentCounts(board, 3, 3), all 8 surrounding cells have adjacentMines === 1
- Hand-crafts a 3x3 board with mine at [0][0] (corner)
- Only cells [0][1], [1][0], [1][1] have adjacentMines === 1; others are 0
- Mine cells always have adjacentMines === 0
- Tests fail until computeAdjacentCounts is implemented correctly

**Files to modify**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/tests/test_F002_mine_placement.js

**Dependencies**: T010

---

### T014 [GREEN] - Implement computeAdjacentCounts() with boundary clamping

**Feature**: F002 - Mine placement and board initialisation logic
**TDD Phase**: GREEN - implement computeAdjacentCounts to make T013 pass

**Description**: Add computeAdjacentCounts(board, rows, cols) to game.js. Iterates every
cell, counts mine neighbours using 8-directional offsets with boundary clamping.

**Acceptance Criteria**:
- Uses delta array [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]]
- Skips neighbour positions where nr < 0, nr >= rows, nc < 0, or nc >= cols
- Mine cells: always sets adjacentMines = 0
- Non-mine cells: correctly sums count of mine neighbours
- All T013 assertions pass

**Files to modify**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/src/game.js

**Dependencies**: T013

---

### T015 [REFACTOR] - Refactor mine placement into pure testable functions

**Feature**: F002 - Mine placement and board initialisation logic
**TDD Phase**: REFACTOR - ensure clean separation between pure logic and stateful orchestration

**Description**: Review game.js Sections 2 and 3. Ensure buildEmptyBoard, placeMines, and
computeAdjacentCounts are pure: they accept their data as arguments and do not read from
gameState directly. initBoard() is the sole function that writes to gameState.

**Acceptance Criteria**:
- buildEmptyBoard, placeMines, computeAdjacentCounts contain no direct reads from gameState
- initBoard(difficulty) is the single orchestration entry point for gameState writes
- No unused variables in Sections 2-3
- Functions are clearly commented with purpose and parameters
- All T009, T011, T013 assertions still pass without modification

**Files to modify**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/src/game.js

**Dependencies**: T014

---

### T016 [RED] [P] - Write test: single numbered cell reveal

**Feature**: F003 - Cell reveal logic with flood-fill auto-expand
**TDD Phase**: RED - write failing tests for Scenarios 3.1, 3.3, 3.4

**Description**: Create tests/test_F003_cell_reveal.js with assertions verifying that
revealCell() handles a numbered cell reveal, skips flagged cells, and skips already-revealed cells.

**Acceptance Criteria**:
- Sets up a 5x5 board using buildEmptyBoard plus manual mine data
- Calls revealCell(r, c) on a cell with adjacentMines > 0
- Asserts only that one cell has revealed === true; all others remain revealed === false
- Calls revealCell on a flagged cell; asserts cell remains unrevealed and flagged
- Calls revealCell on an already-revealed cell; asserts no state change and no error
- Tests fail until revealCell is implemented

**Files to create**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/tests/test_F003_cell_reveal.js

**Files to modify**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/tests/runner.html

**Dependencies**: T015

---

### T017 [GREEN] [P] - Implement revealCell() with mine and guard logic

**Feature**: F003 - Cell reveal logic with flood-fill auto-expand
**TDD Phase**: GREEN - implement revealCell to make T016 pass

**Description**: Add revealCell(row, col) to game.js with all required guard clauses
and correct delegation to triggerLose, floodFill, and checkWin.

**Acceptance Criteria**:
- Returns early if gameState.gameOver, cell.revealed, or cell.flagged
- If cell.mine === true: calls triggerLose(row, col) (stub acceptable at this stage)
- Marks cell.revealed = true and increments gameState.revealedCount
- Calls updateCellDOM(row, col) to sync the DOM
- If cell.adjacentMines === 0: calls floodFill(row, col) (stub acceptable)
- Calls checkWin() after updating state (stub acceptable)
- All T016 assertions pass

**Files to modify**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/src/game.js

**Dependencies**: T016

---

### T018 [RED] [P] - Write test: BFS flood-fill expands empty region

**Feature**: F003 - Cell reveal logic with flood-fill auto-expand
**TDD Phase**: RED - write failing tests for Scenario 3.2 (BFS flood-fill)

**Description**: Add assertions to test_F003_cell_reveal.js that verify the BFS flood-fill
reveals all connected empty cells and their numbered border cells, without propagating
beyond the numbered border or touching flagged cells.

**Acceptance Criteria**:
- Constructs a 5x5 board where the top-left 3x3 region has adjacentMines = 0
- Surrounding border cells have adjacentMines = 1
- Calls revealCell(0, 0) and asserts all 9 empty cells and all numbered border cells are revealed
- Asserts cells beyond the numbered border remain revealed === false
- A flagged cell inside the region stays revealed === false and flagged === true
- Creates a 16x30 empty board and calls revealCell(0, 0) to confirm no stack overflow

**Files to modify**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/tests/test_F003_cell_reveal.js

**Dependencies**: T017

---

### T019 [GREEN] [P] - Implement floodFill() iterative BFS queue

**Feature**: F003 - Cell reveal logic with flood-fill auto-expand
**TDD Phase**: GREEN - implement floodFill with an iterative queue to make T018 pass

**Description**: Add floodFill(startRow, startCol) to game.js. Must use an explicit
array as a queue (push/shift), not recursion, to satisfy NFR-05.

**Acceptance Criteria**:
- Initialises queue = [{ r: startRow, c: startCol }]
- Loop: dequeue; skip if out-of-bounds, already revealed, flagged, or mine
- Marks cell.revealed = true; increments revealedCount; calls updateCellDOM
- If cell.adjacentMines === 0: enqueues all 8 neighbours
- Numbered border cells are revealed but their neighbours are NOT enqueued
- Loop terminates when queue is empty; zero recursive calls
- All T018 assertions pass including the Expert board no-overflow assertion

**Files to modify**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/src/game.js

**Dependencies**: T018

---

### T020 [RED] - Write test: toggleFlag on unrevealed cell

**Feature**: F004 - Flag placement and mine counter
**TDD Phase**: RED - write failing tests for Scenarios 4.1, 4.2, 4.4

**Description**: Create tests/test_F004_flag_placement.js with assertions for flag
toggling and mine counter update behaviour.

**Acceptance Criteria**:
- Calls toggleFlag(r, c) on an unrevealed unflagged cell
- Asserts cell.flagged === true and gameState.flaggedCount === 1
- Calls toggleFlag(r, c) again; asserts cell.flagged === false and flaggedCount === 0
- Asserts #mine-counter textContent equals zero-padded (totalMines - flaggedCount)
- Asserts toggleFlag on a revealed cell makes no state change
- Tests fail until toggleFlag is implemented

**Files to create**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/tests/test_F004_flag_placement.js

**Files to modify**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/tests/runner.html

**Dependencies**: T015

---

### T021 [GREEN] - Implement toggleFlag() and updateMineCounter()

**Feature**: F004 - Flag placement and mine counter
**TDD Phase**: GREEN - implement flag toggling and counter to make T020 pass

**Description**: Add toggleFlag(row, col) and updateMineCounter() to game.js.

**Acceptance Criteria**:
- toggleFlag returns early if gameState.gameOver or cell.revealed
- Toggles cell.flagged; adjusts gameState.flaggedCount by +1 or -1
- Calls updateCellDOM(row, col) to sync DOM class
- Calls updateMineCounter()
- updateMineCounter computes display = gameState.totalMines - gameState.flaggedCount
- Pads display to 3 digits; sets #mine-counter textContent
- Counter may go negative (FR-07); no clamping
- All T020 assertions pass

**Files to modify**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/src/game.js

**Dependencies**: T020

---

### T022 [RED] - Write test: flagged cell blocks reveal and context menu suppressed

**Feature**: F004 - Flag placement and mine counter
**TDD Phase**: RED - write failing tests for Scenarios 4.3 and 4.5

**Description**: Add assertions to test_F004_flag_placement.js verifying that a flagged
cell cannot be left-click revealed and the board contextmenu event is prevented.

**Acceptance Criteria**:
- Flags a cell, then calls revealCell(r, c); asserts cell.revealed === false
- Creates a synthetic contextmenu event on #board; asserts event.defaultPrevented === true
- Tests fail until the contextmenu listener with preventDefault is wired

**Files to modify**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/tests/test_F004_flag_placement.js

**Dependencies**: T021

---

### T023 [GREEN] - Wire contextmenu preventDefault and flag guards

**Feature**: F004 - Flag placement and mine counter
**TDD Phase**: GREEN - make T022 pass by attaching the contextmenu listener

**Description**: Inside renderBoard(), attach a contextmenu event listener on #board
that calls event.preventDefault() first, then delegates to handleCellRightClick.

**Acceptance Criteria**:
- #board contextmenu listener calls event.preventDefault() unconditionally
- handleCellRightClick uses event.target.closest with data-row selector for cell identification
- Right-clicking a revealed cell calls toggleFlag which returns early (no state change)
- Right-clicking outside any cell (null target) does nothing
- All T022 assertions pass

**Files to modify**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/src/game.js

**Dependencies**: T022

---

### T024 [RED] [P] - Write test: triggerLose exposes all mines

**Feature**: F005 - Win and lose condition detection
**TDD Phase**: RED - write failing tests for Scenarios 5.1 and 5.2

**Description**: Create tests/test_F005_win_lose.js with assertions covering both the
lose path (mine clicked) and win path (all safe cells revealed).

**Acceptance Criteria**:
- Constructs a board with known mine positions
- Calls revealCell on a mine cell; asserts gameState.gameOver === true
- Asserts all cell.mine === true cells have cell.revealed === true after lose
- Asserts the triggered mine DOM element className includes cell--exploded
- Asserts gameState.timerInterval === null (timer stopped on lose)
- Constructs a board where all non-mine cells are manually marked revealed
- Calls checkWin() and asserts gameState.gameOver === true
- Asserts all mine cells are cell.flagged === true after win (auto-flagged)
- Tests fail until triggerLose and triggerWin are implemented

**Files to create**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/tests/test_F005_win_lose.js

**Files to modify**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/tests/runner.html

**Dependencies**: T019, T023

---

### T025 [GREEN] [P] - Implement triggerLose(), triggerWin(), showEndMessage()

**Feature**: F005 - Win and lose condition detection
**TDD Phase**: GREEN - implement all end-game functions to make T024 pass

**Description**: Add checkWin(), triggerWin(), triggerLose(triggerRow, triggerCol), and
showEndMessage(type, seconds) to game.js.

**Acceptance Criteria**:
- checkWin(): computes safeCells = rows * cols - totalMines; if revealedCount === safeCells
  calls triggerWin()
- triggerLose: sets gameOver = true; calls stopTimer(); iterates all cells - sets
  cell.revealed = true for every mine, sets cell.exploded = true for the triggered cell;
  calls updateCellDOM for each; calls showEndMessage("lose", elapsedSeconds)
- triggerWin: sets gameOver = true; calls stopTimer(); iterates all cells - auto-flags
  unflagged mines; calls updateCellDOM for each; calls updateMineCounter();
  calls showEndMessage("win", elapsedSeconds)
- showEndMessage: creates div.end-overlay appended to #game-container with heading
  (You Win! or Game Over), elapsed seconds, and instruction text
- Further left-click and right-click blocked by gameOver guard in revealCell and toggleFlag
- All T024 assertions pass

**Files to modify**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/src/game.js
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/src/style.css

**Dependencies**: T024

---

### T026 [RED] - Write test: timer start/stop/reset/cap behaviour

**Feature**: F006 - Elapsed-time timer
**TDD Phase**: RED - write failing tests for all Scenarios 6.1-6.5

**Description**: Create tests/test_F006_timer.js with assertions for each timer
behaviour. Use direct tickTimer() calls to avoid waiting real seconds.

**Acceptance Criteria**:
- Asserts #timer textContent is "000" after initBoard() with no cell click
- Calls startTimer() then tickTimer() once; asserts #timer shows "001"
  and gameState.elapsedSeconds === 1
- Calls startTimer() a second time; asserts only one setInterval is active (idempotent)
- Calls stopTimer(); asserts gameState.timerInterval === null
- Calls tickTimer() 999 times from zero; asserts display shows "999" and timer stops
- Calls resetTimerDisplay(0); asserts #timer shows "000"
- Tests fail until timer functions are implemented

**Files to create**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/tests/test_F006_timer.js

**Files to modify**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/tests/runner.html

**Dependencies**: T025

---

### T027 [GREEN] - Implement startTimer(), tickTimer(), stopTimer(), resetTimerDisplay()

**Feature**: F006 - Elapsed-time timer
**TDD Phase**: GREEN - implement all four timer functions to make T026 pass

**Description**: Add the four timer functions to game.js. Wire startTimer() into
handleCellClick (first-click path) and stopTimer() into triggerLose / triggerWin.

**Acceptance Criteria**:
- startTimer() returns immediately if timerInterval is already set (idempotent guard)
- startTimer() sets timerInterval = setInterval(tickTimer, 1000)
- tickTimer() increments elapsedSeconds = Math.min(gameState.elapsedSeconds + 1, 999)
- tickTimer() updates #timer textContent with String(elapsedSeconds).padStart(3, "0")
- tickTimer() calls stopTimer() when elapsedSeconds >= 999
- stopTimer() calls clearInterval(gameState.timerInterval) then sets timerInterval = null
- resetTimerDisplay(value) pads value to 3 digits and sets #timer textContent
- initBoard() calls stopTimer() and then resetTimerDisplay(0) unconditionally
- handleCellClick calls startTimer() only when gameState.firstClick === true
- All T026 assertions pass

**Files to modify**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/src/game.js

**Dependencies**: T026

---

### T028 [RED] - Write test: difficulty presets and New Game reset

**Feature**: F007 - Difficulty presets and New Game reset
**TDD Phase**: RED - write failing tests for Scenarios 7.1-7.5

**Description**: Create tests/test_F007_difficulty_reset.js with assertions verifying
all three difficulty presets and that game reset is clean (no interval leaks, correct
board dimensions, timer resets).

**Acceptance Criteria**:
- setDifficulty("beginner"): asserts gameState.rows=9, cols=9, totalMines=10
- setDifficulty("intermediate"): asserts rows=16, cols=16, totalMines=40
- setDifficulty("expert"): asserts rows=16, cols=30, totalMines=99
- After each reset, asserts document.querySelectorAll(".cell").length === rows * cols
- Starts timer, then calls reset; asserts gameState.timerInterval === null afterwards
- Simulates New Game click with Intermediate selected; asserts 256 cells in DOM
- After three sequential resets, asserts timerInterval is null (no stale intervals)
- Tests fail until setDifficulty and newGame are fully implemented

**Files to create**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/tests/test_F007_difficulty_reset.js

**Files to modify**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/tests/runner.html

**Dependencies**: T027

---

### T029 [GREEN] - Implement setDifficulty(), newGame(), DOMContentLoaded wiring

**Feature**: F007 - Difficulty presets and New Game reset
**TDD Phase**: GREEN - implement difficulty and reset functions to make T028 pass

**Description**: Add setDifficulty(name), newGame(), and the complete DOMContentLoaded
event wiring to game.js. Finalise handleCellClick and handleCellRightClick.

**Acceptance Criteria**:
- DIFFICULTIES constant maps "beginner", "intermediate", "expert" to preset objects
- setDifficulty(name) throws Error if key is not in DIFFICULTIES; otherwise calls initBoard(name)
- newGame() reads the currently checked radio in #difficulty-controls and calls setDifficulty
- handleDifficultyChange(event) calls setDifficulty(event.target.value)
- DOMContentLoaded: calls initBoard("beginner"); binds #new-game click to handleNewGame;
  binds #difficulty-controls change to handleDifficultyChange
- handleCellClick: finds cell via event.target.closest with data-row selector; on firstClick
  calls placeMines, startTimer, sets firstClick = false; then calls revealCell
- handleCellRightClick: calls event.preventDefault() first, then toggleFlag
- All T028 assertions pass
- The game is fully playable end-to-end in the browser without a server

**Files to modify**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/src/game.js

**Dependencies**: T028

---

### T030 [REFACTOR] - Integration pass: no global leaks, no stale intervals

**Feature**: ALL
**TDD Phase**: REFACTOR - final cross-feature clean-up and integration validation

**Description**: After all GREEN tasks are complete, perform a full integration review
of game.js. Verify the single gameState singleton is the only mutable module-level
variable, event delegation is correct, no intervals leak across resets, and all NFR
requirements from the spec are satisfied.

**Acceptance Criteria**:
- game.js uses type="module" so no symbols leak to window
- Only gameState is a mutable module-level variable; all other values are const or local
- Manual test: open src/index.html; play to win and lose; click New Game 3 times;
  change difficulty twice; DevTools shows zero orphaned setInterval callbacks
- Manual test: right-click on board and confirm native context menu absent
- Manual test: Expert board (16x30) loads without horizontal scrolling at 1024px viewport
- src/index.html passes HTML validation (no unclosed tags, no duplicate IDs)
- src/game.js contains no eval() or innerHTML assignments (NFR-06)
- All seven test files report zero failures when tests/runner.html is opened
- NOTES.md updated with architectural decisions made during this refactor pass

**Files to modify**:
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/src/game.js
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/src/style.css
- specs/001-minesweeper-peli-selaimessa-pelattava-klassinen/NOTES.md

**Dependencies**: T029

---

## Task Summary by TDD Phase

| Phase    | Count | Task IDs                                                                       |
|----------|-------|--------------------------------------------------------------------------------|
| RED      | 13    | T001, T004, T006, T009, T011, T013, T016, T018, T020, T022, T024, T026, T028  |
| GREEN    | 14    | T002, T003, T005, T007, T010, T012, T014, T017, T019, T021, T023, T025, T027, T029 |
| REFACTOR | 3     | T008, T015, T030                                                               |

## Task Summary by Category

| Category | Count | Task IDs                                                                          |
|----------|-------|-----------------------------------------------------------------------------------|
| frontend | 22    | T002, T003, T005, T007, T008, T010, T012, T014, T017, T019, T021, T023, T025, T027, T029, T030 |
| tests    | 13    | T001, T004, T006, T009, T011, T013, T016, T018, T020, T022, T024, T026, T028     |
| database | 0     | n/a - greenfield vanilla JS project, no database                                  |
| backend  | 0     | n/a - client-side only, no server code                                            |

## Priority Tasks [P] - Critical Path

Tasks marked [P]: T001, T002, T003, T009, T010, T011, T012, T016, T017, T018, T019,
T024, T025 (13 tasks).

These form the critical path: board rendering (F001) -> mine placement (F002) ->
cell reveal with iterative BFS flood-fill (F003) -> win/lose detection (F005).
Completing these 13 tasks delivers a playable core game; F004, F006, F007 add
flag controls, timer, and difficulty switching.

---

*End of tasks.md*
