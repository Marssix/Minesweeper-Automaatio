# Tasks: Minesweeper Browser Game

**Input**: Design documents from `/specs/001-minesweeper/`
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓, data-model.md ✓

**Organization**: Tasks grouped by user story — each story is an independently testable increment.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no cross-task dependencies)
- **[Story]**: User story label (US1–US5)
- Exact file paths included in all descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create the static file structure; no logic yet.

- [ ] T001 Create `src/` directory and empty `src/index.html`, `src/style.css`, `src/game.js`
- [ ] T002 Scaffold `src/index.html`: DOCTYPE, `<head>` with CSS link + meta charset/viewport, `<body>` with `<div id="app">` placeholder, `<script src="game.js">` at end of body
- [ ] T003 [P] Scaffold `src/style.css`: CSS custom properties (`--cell-size: 36px`, colour tokens for cell states), CSS reset for `box-sizing`
- [ ] T004 [P] Scaffold `src/game.js`: empty module-level comment block, `'use strict';` directive, placeholder section comments (`// Cell`, `// Board`, `// GameSession`, `// UI`)
- [ ] T005 Create empty `test.html` at repository root: basic HTML shell with `<script src="src/game.js">` and a `<div id="results">` container for test output

**Checkpoint**: `src/index.html` opens in browser without console errors (blank page is expected).

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core data classes that ALL user stories depend on. No DOM interaction yet.

- [ ] T006 Implement `CellState` enum object in `src/game.js` (`HIDDEN`, `REVEALED`, `FLAGGED`, `EXPLODED`) with `Object.freeze()`
- [ ] T007 Implement `Cell` class in `src/game.js`: constructor(`row`, `col`), fields `isMine`, `state`, `adjacentMineCount`; method `setState(newState)` enforcing valid transitions from data-model.md
- [ ] T008 Implement `GameStatus` enum object in `src/game.js` (`IDLE`, `IN_PROGRESS`, `WON`, `LOST`) with `Object.freeze()`
- [ ] T009 Implement `Board` class skeleton in `src/game.js`: constructor creates 9×9 `cells` array of `Cell` instances, `mineCount = 10`, `revealedCount = 0`, `flagCount = 0`; stub `placeMines()`, `reveal()`, `toggleFlag()`, `revealAllMines()` methods
- [ ] T010 Implement `GameSession` class skeleton in `src/game.js`: constructor creates a `Board`, sets `status = GameStatus.IDLE`, `elapsedSeconds = 0`; stub `start()`, `reveal()`, `toggleFlag()`, `reset()` methods; timer internals (`_timerId = null`)
- [ ] T011 Add foundational unit tests to `test.html`: verify `CellState` and `GameStatus` enums are frozen; verify `Cell` constructor initialises `state = CellState.HIDDEN`; verify `Board` creates 81 cells; verify `GameSession` initial status is `IDLE`

**Checkpoint**: Open `test.html` — all foundational tests pass (green).

---

## Phase 3: User Story 1 — Reveal a Cell (Priority: P1) 🎯 MVP

**Goal**: Left-clicking cells reveals them; numbers show adjacent mine counts; blank cells flood-fill; clicking a mine ends the game with a loss and shows all mines.

**Independent Test**: Open `src/index.html`, click any cell — numbered or blank cells appear; flood-fill works for blank areas; clicking a mine reveals all mines and shows a loss message.

### Implementation

- [ ] T012 [US1] Implement `Board.placeMines(excludeRow, excludeCol)` in `src/game.js`: randomly select 10 positions excluding `(excludeRow, excludeCol)` and its ≤8 neighbors; set `cell.isMine = true`; then compute `adjacentMineCount` for every non-mine cell by counting mine neighbors
- [ ] T013 [US1] Implement `Board.reveal(row, col)` in `src/game.js`: if cell is `FLAGGED` or not `HIDDEN`, return early; if `isMine`, set state to `EXPLODED`, call `revealAllMines()`, return `{ hit: true, won: false, cellsRevealed: [] }`; otherwise set state to `REVEALED`, increment `revealedCount`; if `adjacentMineCount === 0`, BFS flood-fill all connected zero-count cells and their numbered borders; return `{ hit: false, won: revealedCount === 71, cellsRevealed: [...] }`
- [ ] T014 [US1] Implement `Board.revealAllMines()` in `src/game.js`: iterate all cells; for each `isMine && state !== EXPLODED`, set state to `REVEALED`
- [ ] T015 [US1] Implement `GameSession.start(row, col)` in `src/game.js`: call `board.placeMines(row, col)`; set `status = GameStatus.IN_PROGRESS`; start interval timer incrementing `elapsedSeconds` every 1000 ms; call `board.reveal(row, col)` and handle win/loss via `_handleResult()`
- [ ] T016 [US1] Implement `GameSession.reveal(row, col)` in `src/game.js`: guard — return if `status !== IN_PROGRESS`; delegate to `board.reveal()`; call `_handleResult(result)`
- [ ] T017 [US1] Implement `GameSession._handleResult(result)` in `src/game.js`: if `result.hit` → `status = LOST`, clear timer, call `UI.showLoss()`; if `result.won` → `status = WON`, clear timer, call `UI.showWin()`
- [ ] T018 [US1] Build grid DOM in `src/index.html` and `src/game.js` (`UI.buildGrid()`): add `<div id="board">` to `index.html`; in `game.js` `UI.buildGrid()` creates 81 `<div class="cell">` elements with `data-row` and `data-col` attributes inside `#board`; call on page load
- [ ] T019 [US1] Implement `UI.renderCell(cell)` in `src/game.js`: update the cell's DOM element class (`hidden`, `revealed`, `flagged`, `exploded`, `mine`) and text content (number 1–8 or empty); called after every state change
- [ ] T020 [US1] Attach left-click handler in `src/game.js` (`UI.init()`): on `#board` click, read `data-row`/`data-col`; if `session.status === IDLE` call `session.start(r, c)`; else call `session.reveal(r, c)`; re-render affected cells
- [ ] T021 [US1] Add `src/style.css` rules for cell states: `.cell` base (size, border, cursor); `.cell.revealed` (inset border, background); `.cell.revealed.n1`–`.n8` (digit colours per classic Minesweeper palette); `.cell.exploded` (red background); `.cell.mine` (mine icon or ✱)
- [ ] T022 [US1] Add CSS Grid layout in `src/style.css` for `#board`: `display: grid; grid-template-columns: repeat(9, var(--cell-size)); gap: 2px;`
- [ ] T023 [US1] Add US1 unit + acceptance tests to `test.html`: `placeMines` never places mine on excluded cell or its neighbors; `reveal` of a mine returns `hit: true`; `reveal` of a blank cell flood-fills neighbors; `revealAllMines` marks all mines as revealed; `session.status` becomes `LOST` after mine click; `session.status` becomes `IN_PROGRESS` after first safe click

**Checkpoint**: US1 fully playable — click cells, see numbers, flood-fill works, mine click shows all mines + loss state.

---

## Phase 4: User Story 2 — Flag a Suspected Mine (Priority: P2)

**Goal**: Right-clicking an unrevealed cell places/removes a flag; flagged cells cannot be revealed by left-click; flag count enforces cap of 10.

**Independent Test**: Right-click cells — flag icons appear and disappear; flagged cells ignore left-clicks; cannot place more than 10 flags.

### Implementation

- [ ] T024 [US2] Implement `Board.toggleFlag(row, col)` in `src/game.js`: if cell is `REVEALED` or `EXPLODED`, return; if `HIDDEN` and `flagCount < mineCount`, set state to `FLAGGED`, increment `flagCount`; if `FLAGGED`, set state to `HIDDEN`, decrement `flagCount`; return updated `flagCount`
- [ ] T025 [US2] Implement `GameSession.toggleFlag(row, col)` in `src/game.js`: guard — return if `status !== IN_PROGRESS`; delegate to `board.toggleFlag()`; call `UI.updateMineCounter()`
- [ ] T026 [US2] Add `src/style.css` rules for flagged cell: `.cell.flagged` displays a flag emoji or `🚩` as content; cursor remains pointer
- [ ] T027 [US2] Attach right-click handler in `src/game.js` (`UI.init()`): on `#board` contextmenu event, call `preventDefault()` to suppress browser menu; read `data-row`/`data-col`; call `session.toggleFlag(r, c)`; re-render the cell
- [ ] T028 [US2] Add US2 acceptance tests to `test.html`: right-click HIDDEN cell → state becomes FLAGGED, flagCount increments; right-click FLAGGED cell → state returns to HIDDEN, flagCount decrements; left-click FLAGGED cell → state unchanged; flagCount cannot exceed 10

**Checkpoint**: Flagging works independently — US1 still passes, flagging does not break reveal flow.

---

## Phase 5: User Story 3 — Win the Game (Priority: P2)

**Goal**: Revealing the last safe cell triggers win state; win and loss messages are displayed; board is locked after either outcome.

**Independent Test**: Programmatically reveal all 71 safe cells → win message appears and board clicks do nothing; verify board is locked after loss too.

### Implementation

- [ ] T029 [US3] Add `<div id="message">` to `src/index.html` above `#board` for win/loss overlay messages
- [ ] T030 [US3] Implement `UI.showWin()` in `src/game.js`: display win message in `#message` (e.g., "You win! 🎉"); apply a `.won` class to `#board` for visual lock styling
- [ ] T031 [US3] Implement `UI.showLoss()` in `src/game.js`: display loss message in `#message` (e.g., "Boom! 💥 Game over"); apply a `.lost` class to `#board`
- [ ] T032 [US3] Add `src/style.css` rules: `#board.won` and `#board.lost` set `pointer-events: none` to lock the board; `#message` styling (centered, bold, visible above board)
- [ ] T033 [US3] Add US3 acceptance tests to `test.html`: after all safe cells revealed, `session.status === WON`; `UI.showWin` called; after mine click, `session.status === LOST`; `UI.showLoss` called; subsequent clicks on a locked board call neither `session.reveal` nor `session.toggleFlag`

**Checkpoint**: Full win/loss loop works — US1 and US2 still pass, board locks correctly on both outcomes.

---

## Phase 6: User Story 4 — Timer and Mine Counter (Priority: P3)

**Goal**: HUD displays elapsed seconds (starts on first click, stops on win/loss) and remaining mines (10 minus placed flags). Both reset on new game.

**Independent Test**: Load page — timer shows 0, counter shows 10; click first cell — timer starts ticking; place flag — counter decrements; win or lose — timer stops.

### Implementation

- [ ] T034 [US4] Add HUD markup to `src/index.html`: `<div id="hud">` containing `<span id="mine-counter">10</span>` and `<span id="timer">0</span>`
- [ ] T035 [US4] Implement `UI.updateTimer(seconds)` in `src/game.js`: set `#timer` text content to `seconds`; called from the `setInterval` callback in `GameSession`
- [ ] T036 [US4] Implement `UI.updateMineCounter(flagCount)` in `src/game.js`: set `#mine-counter` text content to `Math.max(0, 10 - flagCount)`; called from `GameSession.toggleFlag()` and `GameSession.reset()`
- [ ] T037 [US4] Wire timer display into `GameSession._startTimer()` in `src/game.js`: interval callback calls `UI.updateTimer(this.elapsedSeconds)` each tick
- [ ] T038 [US4] Add `src/style.css` HUD rules: `#hud` flexbox layout, `#mine-counter` and `#timer` styled with monospace font and fixed width for stable layout
- [ ] T039 [US4] Add US4 acceptance tests to `test.html`: initial counter value is 10; counter decrements on flag, increments on unflag; timer value increments after 1 s in IN_PROGRESS state; timer does not increment after game ends

**Checkpoint**: HUD is live — timer counts, counter tracks flags, both visible during gameplay.

---

## Phase 7: User Story 5 — Restart the Game (Priority: P3)

**Goal**: A restart button resets the entire game to `IDLE` state — fresh board, timer 0, counter 10, message cleared — without a page reload.

**Independent Test**: Click restart mid-game → fresh board appears, timer resets to 0, counter resets to 10, message clears; new game plays correctly from first click.

### Implementation

- [ ] T040 [US5] Add `<button id="restart-btn">New Game</button>` to `src/index.html` inside `#hud`
- [ ] T041 [US5] Implement `GameSession.reset()` in `src/game.js`: clear timer interval; create new `Board`; set `status = IDLE`, `elapsedSeconds = 0`; call `UI.reset()`
- [ ] T042 [US5] Implement `UI.reset()` in `src/game.js`: clear `#message`; remove `.won`/`.lost` classes from `#board`; call `UI.updateTimer(0)`; call `UI.updateMineCounter(0)`; call `UI.buildGrid()` to re-render the board
- [ ] T043 [US5] Attach click handler for `#restart-btn` in `src/game.js` (`UI.init()`): call `session.reset()`
- [ ] T044 [US5] Add US5 acceptance tests to `test.html`: after restart, `session.status === IDLE`; `session.elapsedSeconds === 0`; `session.board.flagCount === 0`; `session.board.revealedCount === 0`; mine counter display shows 10; timer display shows 0; `#message` is empty

**Checkpoint**: All 5 user stories independently functional. Full game loop: play → win/lose → restart → play again.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Visual polish, edge-case hardening, final validation.

- [ ] T045 [P] Add `src/style.css` visual polish: centre the game on page with flexbox on `body`; add hover state on unrevealed cells (`cursor: pointer`); add slight transition on reveal (`transition: background 0.1s`); style restart button
- [ ] T046 [P] Suppress context menu globally on `#board` in `src/game.js` (already done in T027 — verify scope is board only, not whole page)
- [ ] T047 Add page `<title>Minesweeper</title>` and a `<h1>` heading to `src/index.html`
- [ ] T048 [P] Final acceptance test pass in `test.html`: run all tests (T011, T023, T028, T033, T039, T044); confirm all pass; document any skipped tests with reason
- [ ] T049 Validate against `specs/001-minesweeper/quickstart.md`: open `src/index.html` directly from filesystem in Chrome and Firefox; verify all quickstart steps succeed

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 — BLOCKS all user stories
- **Phase 3 (US1)**: Depends on Phase 2 — MVP; no story dependencies
- **Phase 4 (US2)**: Depends on Phase 2 — may start after Phase 2; integrates with Phase 3 board
- **Phase 5 (US3)**: Depends on Phase 3 (needs reveal to test win)
- **Phase 6 (US4)**: Depends on Phase 3 (timer starts on first click); mine counter hooks into Phase 4
- **Phase 7 (US5)**: Depends on Phases 3–6 (reset must restore all HUD elements)
- **Phase 8 (Polish)**: Depends on all story phases

### User Story Dependencies

| Story | Depends On | Can Run In Parallel With |
|-------|-----------|--------------------------|
| US1 (P1) | Foundation (Phase 2) | US2 CSS work |
| US2 (P2) | Foundation (Phase 2) | US1 (different methods) |
| US3 (P2) | US1 (needs reveal to test win) | US4 HUD markup |
| US4 (P3) | US1 (timer starts on first click) | US5 button markup |
| US5 (P3) | US4 (reset must clear HUD) | — |

### Parallel Opportunities Within Stories

```
Phase 3 (US1): T012, T021, T022 can run in parallel (different areas of game.js / style.css)
Phase 4 (US2): T024 and T026 can run in parallel
Phase 5 (US3): T029 and T030/T031 can run in parallel (markup vs. logic)
Phase 6 (US4): T034 and T035/T036/T037 can run in parallel (markup vs. logic)
Phase 8 (Polish): T045, T046, T047, T048 can run in parallel
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Open `src/index.html` — click cells, see numbers, trigger mine explosion
5. All T023 tests in `test.html` pass → MVP is shippable

### Incremental Delivery

1. Setup + Foundational → skeletal project
2. + US1 → playable game (no flagging, no win detection, no HUD)
3. + US2 → flagging works, mine counter updates
4. + US3 → win/loss detection, board locks
5. + US4 → timer and HUD complete
6. + US5 → restart button; full game loop
7. + Polish → production-ready

---

## Notes

- `[P]` tasks touch different files or independent sections — safe to parallelize
- Each `[USN]` label maps directly to a spec user story for traceability
- No external dependencies — never run `npm install`; never add a `<script src="https://...">` without approval
- Commit after each completed phase checkpoint
- `test.html` tests must pass before marking a phase complete
