# Quickstart: Minesweeper Browser Game — Key Validation Scenarios

**Branch**: `001-minesweeper-game` | **Date**: 2026-03-29

---

## How to Run Locally

```bash
npm install
npm run dev      # Vite dev server at http://localhost:5173
npm test         # Vitest unit tests
npm run build    # Production build → dist/
```

---

## Scenario 1: Basic Game Loop (P1 — Core)

**Goal**: Verify a player can play and win/lose a game on the default grid.

1. Open the app; confirm the config screen is visible.
2. Click "Easy" difficulty (9×9, 10 mines).
3. Click "Start Game".
4. Confirm a 9×9 grid of covered cells appears.
5. Click any cell — confirm it reveals (shows a number or blank for 0-count).
6. Confirm the timer starts counting.
7. If a 0-count cell was clicked, confirm auto-reveal propagates to neighbours.
8. Continue clicking until a mine is hit:
   - Confirm all mine positions are revealed.
   - Confirm a "Game Over" message appears.
   - Confirm the timer stops.
9. Restart a fresh game and play to win (reveal all safe cells):
   - Confirm the "You Won!" message appears.
   - Confirm the timer stops.

**Pass criteria**: No browser console errors; all UI states render correctly; timer behaviour correct.

---

## Scenario 2: Safe First Click Guarantee

**Goal**: Verify the first click is never a mine.

1. Start an Easy game.
2. Click the same cell 20 times across 20 restarts (restart between each).
3. Confirm: the first click never triggers a game-over.

**Pass criteria**: 0 out of 20 first clicks hit a mine. (This can also be verified via unit test on `revealCell` with `status = 'notStarted'`.)

---

## Scenario 3: Flag Placement and Mine Counter

**Goal**: Verify flagging updates the mine counter correctly.

1. Start an Easy game (10 mines).
2. Confirm the mine counter shows "10".
3. Right-click 3 cells — confirm counter shows "7".
4. Right-click one of those 3 cells again — confirm counter shows "8" (flag removed).
5. Continue flagging until counter shows "0", then flag one more — confirm counter shows "−1".

**Pass criteria**: Counter tracks placed flags accurately throughout.

---

## Scenario 4: Difficulty Configuration (P2)

**Goal**: Verify all three presets and custom mode produce correct grids.

1. Select "Easy" → Start → confirm 9×9 grid renders.
2. Click "New Game" → select "Medium" → Start → confirm 16×16 grid renders.
3. Click "New Game" → select "Hard" → Start → confirm 30×16 grid renders.
4. Click "New Game" → select "Custom" → enter cols=10, rows=8, mines=15 → Start → confirm 10×8 grid with exactly 15 mines (after first click, count revealed mines by triggering a loss on all of them — or trust unit test).
5. Custom invalid: enter mines=80 on a 10×8 grid (80 ≥ 79 cells − 1) → confirm error message appears and game does not start.

**Pass criteria**: Correct grid sizes; invalid config blocked with a clear error message.

---

## Scenario 5: Restart and New Game Navigation (P4)

**Goal**: Verify game reset flows work correctly.

1. Start a game, make several moves.
2. Click "Restart" — confirm a fresh grid appears with the same dimensions; timer resets to 0 and does not start until first click.
3. Make a move in the restarted game; click "New Game" — confirm the config screen appears.
4. Select a different difficulty and start — confirm new game begins with new settings.

**Pass criteria**: No state leaks between game sessions; timer resets correctly.

---

## Unit Test Entry Points (for developers)

| Test file                         | Covers                                           |
|-----------------------------------|--------------------------------------------------|
| `tests/unit/engine.test.ts`       | `createGame`, `revealCell`, `toggleFlag`, `restartGame`, `validateConfig` |
| `tests/unit/flood-fill.test.ts`   | BFS flood-fill edge cases (grid borders, large zero regions) |
| `tests/unit/mine-placement.test.ts` | Mine placement exclusion of first-click cell; distribution randomness |
| `tests/unit/win-detection.test.ts`  | Win condition: all safe cells revealed           |
