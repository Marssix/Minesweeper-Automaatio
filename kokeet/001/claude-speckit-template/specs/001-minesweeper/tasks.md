---
description: "Task list for Minesweeper Game implementation"
---

# Tasks: Minesweeper Game

**Input**: Design documents from `/specs/001-minesweeper/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/ ✅

**Tests**: TDD required by constitution — test tasks are included. Tests MUST be written
first and MUST fail before implementation begins.

**Organization**: Tasks are grouped by user story to enable independent
implementation and testing of each story.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1–US4)

---

## Phase 1: Setup

**Purpose**: Project initialization and shared build infrastructure

- [x] T001 Create directory structure: `public/`, `src/models/`, `src/services/`, `src/ui/`, `tests/unit/`, `tests/integration/`
- [x] T002 Create `package.json` with devDependencies: `typescript`, `vitest`, `@vitest/coverage-v8`, `jsdom`, `eslint`, `@typescript-eslint/parser`, `@typescript-eslint/eslint-plugin`; add scripts: `dev`, `build`, `test`, `test:watch`, `coverage`, `lint`
- [x] T003 [P] Create `tsconfig.json` targeting ES2022 modules, strict mode, `src/` include, `public/js/` outDir
- [x] T004 [P] Create `vitest.config.ts` with jsdom environment and coverage enabled
- [x] T005 [P] Create `.eslintrc.json` with `@typescript-eslint` recommended rules

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Domain models and static assets that ALL user stories depend on.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [x] T006 [P] Create `src/models/cell.ts` — `Cell` interface with fields: `col`, `row`, `isMine`, `isRevealed`, `isFlagged`, `adjacentMines`; export `CellState` derived type helper per data-model.md
- [x] T007 [P] Create `src/models/board.ts` — `Board` interface with fields: `width`, `height`, `mineCount`, `cells: Cell[][]`
- [x] T008 [P] Create `src/models/game.ts` — `Game` interface and `GameState` union type (`"idle" | "active" | "won" | "lost"`) per data-model.md; export `CustomGridConfig` interface
- [x] T009 [P] Create `src/models/preset.ts` — `DifficultyPreset` interface and `DIFFICULTY_PRESETS` constant array: Beginner (9×9, 10), Intermediate (16×16, 40), Expert (30×16, 99)
- [x] T010 [P] Create `src/models/best-time.ts` — `BestTime` interface with `presetName` and `elapsedMs`; export storage key helper `bestTimeKey(name)`
- [x] T011 Create `public/index.html` — semantic HTML shell: header section (mine counter, restart button, timer), game board container `<div id="board">`, difficulty selector section (3 preset buttons + custom form), best times panel `<div id="best-times">`; include `<script type="module" src="js/main.js">`
- [x] T012 [P] Create `public/style.css` — CSS grid layout for the board, base cell styles (unrevealed, flagged, revealed-0 through revealed-8, mine), header layout, custom form; no hover/focus states yet (added in final phase)

**Checkpoint**: Foundation ready — all models exist, HTML shell renders, user story implementation can begin

---

## Phase 3: User Story 1 — Play a Complete Game (Priority: P1) 🎯 MVP

**Goal**: A player can open the game, click cells, place flags, and reach a win or loss on a Beginner board.

**Independent Test**: Open `public/index.html`, play a Beginner game to win or loss. Verify timer starts on first click, mine counter updates with flags, win/loss overlay appears, restart resets the board.

### Tests for User Story 1 ⚠️ Write FIRST — must FAIL before implementation

- [x] T0XX [P] [US1] Write unit tests for `BoardService.createBoard` (dimensions, cell count, all unrevealed) in `tests/unit/board-service.test.ts`
- [x] T0XX [P] [US1] Write unit tests for `BoardService.placeMines` (correct count, first-cell safe, seeded reproducibility) in `tests/unit/board-service.test.ts`
- [x] T0XX [P] [US1] Write unit tests for `BoardService.calculateAdjacency` (correct counts for all neighbour configurations) in `tests/unit/board-service.test.ts`
- [x] T0XX [P] [US1] Write unit tests for `BoardService.revealCell` (single reveal, BFS flood-fill on zero-count cells, flagged-cell no-op) in `tests/unit/board-service.test.ts`
- [x] T0XX [P] [US1] Write unit tests for `BoardService.isWon` (true only when all non-mine cells revealed) in `tests/unit/board-service.test.ts`
- [x] T0XX [P] [US1] Write unit tests for `GameService.newGame`, `handleFirstClick` (first-click safety, idle→active transition), `handleReveal` (win/loss detection), `handleFlag` (flag count), `tick` in `tests/unit/game-service.test.ts`
- [x] T0XX [P] [US1] Write integration test: full Beginner game from first click to win using seeded board in `tests/integration/game-flow.test.ts`
- [x] T0XX [P] [US1] Write integration test: full Beginner game from first click to loss (click known mine) in `tests/integration/game-flow.test.ts`

### Implementation for User Story 1

- [x] T0XX [US1] Implement `src/services/board-service.ts`: `createBoard`, inline `mulberry32` PRNG, `placeMines` (Fisher-Yates shuffle excluding safe cells), `calculateAdjacency`, `revealCell` with iterative BFS flood-fill, `isWon` per contracts/interfaces.ts
- [x] T0XX [US1] Implement `src/services/game-service.ts`: `newGame` (idle state), `handleFirstClick` (calls `placeMines` + `calculateAdjacency`, transitions to active), `handleReveal` (loss on mine / win detection), `handleFlag` (toggles flag, updates `flagCount`), `tick` (updates `elapsedMs`) per contracts/interfaces.ts
- [x] T0XX [US1] Implement `src/ui/renderer.ts`: `renderBoard` (builds grid DOM from `Game`), `renderHeader` (mine counter + timer display), `renderWinOverlay` (elapsed time + restart), `renderLossOverlay` (reveal all mines + restart)
- [x] T0XX [US1] Implement `src/ui/events.ts`: left-click → `handleReveal` (or `handleFirstClick` when idle), right-click → `handleFlag`, restart-button click → re-render new game; call `renderer` after each action
- [x] T0XX [US1] Implement `src/main.ts`: instantiate services, call `gameService.newGame(DIFFICULTY_PRESETS[0])`, set up `setInterval` (100ms) for `tick` + timer re-render, mount event handlers, initial render

**Checkpoint**: US1 complete — Beginner game is fully playable end-to-end; all US1 tests pass

---

## Phase 4: User Story 2 — Choose Difficulty or Custom Grid (Priority: P2)

**Goal**: Player can switch between 3 presets and enter a custom grid, resetting the board each time.

**Independent Test**: Select each preset and verify board dimensions. Enter a 20×10 grid with 30 mines; verify board renders. Enter an invalid mine count; verify error shown, board not reset.

### Tests for User Story 2 ⚠️ Write FIRST — must FAIL before implementation

- [x] T0XX [P] [US2] Write unit tests for `GameService.newGame` with `CustomGridConfig` (valid config creates correct board, mine count ≥ width×height throws) in `tests/unit/game-service.test.ts`
- [x] T0XX [P] [US2] Write integration tests: switch Beginner→Expert→Intermediate, verify board dimensions after each switch in `tests/integration/game-flow.test.ts`
- [x] T0XX [P] [US2] Write integration test: valid custom 5×5 with 5 mines creates board; 5×5 with 25 mines throws validation error in `tests/integration/game-flow.test.ts`

### Implementation for User Story 2

- [x] T0XX [US2] Add `validateCustomConfig` to `src/services/game-service.ts`: enforce width 2–50, height 2–30, `mineCount >= 1`, `mineCount < width × height`; throw descriptive error on violation
- [x] T0XX [US2] Update `public/index.html` (already has selector shell from T011): ensure preset buttons have `data-preset` attributes and custom form has `id="custom-form"` with width/height/mineCount inputs and submit button
- [x] T0XX [US2] Add preset-select and custom-form submit handlers in `src/ui/events.ts`: on preset click call `gameService.newGame(preset)` and re-render; on custom submit validate then call `gameService.newGame(customConfig)` or render inline error
- [x] T0XX [US2] Update `src/ui/renderer.ts`: `renderDifficultySelector` highlights active preset button; `renderCustomError` shows/hides validation error message

**Checkpoint**: US2 complete — all 3 presets + custom grid functional; US1 still passes

---

## Phase 5: User Story 3 — Chord-Click (Priority: P3)

**Goal**: An experienced player can chord-click a numbered cell (when adjacent flag count equals the cell's number) to reveal all unflagged neighbours at once.

**Independent Test**: On a seeded board where a "2" cell has exactly 2 adjacent flags, middle-click that cell; verify all remaining adjacent unrevealed cells are revealed. Middle-click when flag count < cell number; verify no change.

### Tests for User Story 3 ⚠️ Write FIRST — must FAIL before implementation

- [x] T0XX [P] [US3] Write unit tests for `BoardService.chordReveal` (correct adjacentFlags == N reveals neighbours; < N returns empty; triggers loss when incorrectly flagged mine neighbour) in `tests/unit/board-service.test.ts`
- [x] T0XX [P] [US3] Write unit test for `GameService.handleChord` (delegates to chordReveal, detects loss if mine revealed) in `tests/unit/game-service.test.ts`

### Implementation for User Story 3

- [x] T0XX [US3] Implement `BoardService.chordReveal` in `src/services/board-service.ts`: count adjacent flags; if count == `cell.adjacentMines` call `revealCell` on each unflagged unrevealed neighbour; return newly revealed cells per contracts/interfaces.ts
- [x] T0XX [US3] Implement `GameService.handleChord` in `src/services/game-service.ts`: call `boardService.chordReveal`; check for mine in revealed set (→ loss); check `isWon` (→ win)
- [x] T0XX [US3] Add middle-click (`mousedown` button 1 or `auxclick`) event handler in `src/ui/events.ts` on revealed cells → `gameService.handleChord`, re-render

**Checkpoint**: US3 complete — chord-click works; US1 and US2 still pass

---

## Phase 6: User Story 4 — Persistent Best Times (Priority: P4)

**Goal**: The game records and restores the fastest win time per named preset across browser sessions.

**Independent Test**: Win a Beginner game, note time; reload page; best time shown in panel. Win again faster; verify update. Win slower; verify no change. Custom game win; verify no best time saved.

### Tests for User Story 4 ⚠️ Write FIRST — must FAIL before implementation

- [x] T0XX [P] [US4] Write unit tests for `StorageService` (getBestTime: returns null when empty, returns stored value; saveBestTimeIfBetter: saves on first win, updates on faster, ignores slower, no-ops on null presetName; getAllBestTimes: returns all three keys; localStorage failure handled gracefully) in `tests/unit/storage-service.test.ts`
- [x] T0XX [P] [US4] Write integration test: win Beginner game → verify best time saved; win again faster → verify updated; reload simulation → verify restored in `tests/integration/game-flow.test.ts`

### Implementation for User Story 4

- [x] T040 [US4] Implement `src/services/storage-service.ts`: `getBestTime`, `saveBestTimeIfBetter` (only updates if new time < existing), `getAllBestTimes`; wrap all `localStorage` calls in try/catch; use key format `minesweeper_best_<presetName>` per contracts/interfaces.ts
- [x] T041 [US4] Inject `StorageService` into `GameService` and call `storageService.saveBestTimeIfBetter(game.presetName, game.elapsedMs)` on win transition in `src/services/game-service.ts`
- [x] T042 [US4] Update `src/ui/renderer.ts`: add `renderBestTimes(times)` to populate the best-times panel; call on initial load and after each win
- [x] T043 [US4] Update `src/main.ts`: load all best times on startup via `storageService.getAllBestTimes()`, pass to renderer; update best-times display after win

**Checkpoint**: US4 complete — best times persist across reloads; all four user stories pass

---

## Final Phase: Polish & Cross-Cutting Concerns

**Purpose**: Visual polish and final quality gates across all stories

- [x] T044 [P] Add hover and focus CSS states for all interactive elements (cells, buttons, form inputs) in `public/style.css`
- [x] T045 [P] Style win/loss overlays (centred modal, semi-transparent backdrop) and best-times panel in `public/style.css`
- [x] T046 [P] Add number colour styles for adjacentMines 1–8 (standard Minesweeper colours) in `public/style.css`
- [x] T047 Run full test suite (`npm test`) and ensure all tests pass; fix any failures
- [x] T048 Run linter (`npm run lint`) and fix all reported issues
- [x] T049 Run quickstart.md manual validation checklist — verify every item passes

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Setup completion — **BLOCKS all user stories**
- **US1 (Phase 3)**: Depends on Foundational completion only
- **US2 (Phase 4)**: Depends on Foundational + US1 (reuses GameService and renderer)
- **US3 (Phase 5)**: Depends on Foundational + US1 (extends BoardService and GameService)
- **US4 (Phase 6)**: Depends on Foundational + US1 (injects StorageService into GameService)
- **Polish (Final)**: Depends on all desired user stories complete

### User Story Dependencies

- **US1 (P1)**: No dependencies on other stories — pure standalone MVP
- **US2 (P2)**: Integrates with US1's GameService and renderer; builds on top
- **US3 (P3)**: Adds to US1's BoardService and GameService; no dependency on US2
- **US4 (P4)**: Adds StorageService injected into US1's GameService; no dependency on US2/US3

### Within Each User Story

1. Tests MUST be written and FAIL before implementation starts
2. Models before services
3. Services before UI
4. Core implementation before integration
5. Story verified complete before starting next priority

### Parallel Opportunities

- All Setup tasks T003–T005 can run in parallel
- All Foundational model tasks T006–T010 can run in parallel
- All test tasks within a story phase can be written in parallel
- US3 and US4 can be implemented in parallel after US1 completes (different files)

---

## Parallel Execution Examples

### Phase 1 (all parallel after T001–T002)

```bash
Task: "Create tsconfig.json targeting ES2022 modules in tsconfig.json"        # T003
Task: "Create vitest.config.ts with jsdom environment in vitest.config.ts"    # T004
Task: "Create .eslintrc.json with typescript-eslint rules in .eslintrc.json"  # T005
```

### Phase 2 models (all parallel after T001–T002)

```bash
Task: "Create Cell interface in src/models/cell.ts"        # T006
Task: "Create Board interface in src/models/board.ts"      # T007
Task: "Create Game interface + GameState in src/models/game.ts"    # T008
Task: "Create DIFFICULTY_PRESETS in src/models/preset.ts"  # T009
Task: "Create BestTime interface in src/models/best-time.ts"       # T010
```

### Phase 3 tests (all parallel)

```bash
Task: "Write BoardService.createBoard tests in tests/unit/board-service.test.ts"   # T013
Task: "Write BoardService.placeMines tests in tests/unit/board-service.test.ts"    # T014
Task: "Write BoardService.calculateAdjacency tests in tests/unit/board-service.test.ts" # T015
Task: "Write BoardService.revealCell tests in tests/unit/board-service.test.ts"    # T016
Task: "Write BoardService.isWon tests in tests/unit/board-service.test.ts"         # T017
Task: "Write GameService tests in tests/unit/game-service.test.ts"                 # T018
Task: "Write integration test (win) in tests/integration/game-flow.test.ts"        # T019
Task: "Write integration test (loss) in tests/integration/game-flow.test.ts"       # T020
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational — **CRITICAL: blocks all stories**
3. Write US1 tests (T013–T020) → verify they FAIL
4. Complete Phase 3: US1 implementation (T021–T025)
5. **STOP and VALIDATE**: Run `npm test`, open `public/index.html`, play a game
6. All US1 tests pass and game is playable → MVP complete

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add US1 → test independently → **MVP: playable game**
3. Add US2 → test independently → difficulty selection works
4. Add US3 → test independently → chord-click works
5. Add US4 → test independently → best times persist

### Parallel Team Strategy

Once Foundational (Phase 2) is complete:

- **Developer A**: US1 (core game loop)
- After US1: **Developer B**: US3 (chord-click), **Developer C**: US4 (best times)
- US2 (difficulty selection) can be done in parallel with US3/US4 but depends on US1's renderer

---

## Notes

- `[P]` tasks = different files, no shared-state dependencies
- Each user story is independently completable and testable
- Tests MUST fail before implementing — do not skip this step
- Commit after each task group or checkpoint
- Stop at any checkpoint to validate independently
- US3 and US4 can be parallelised after US1 completes
