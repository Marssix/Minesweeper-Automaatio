# Quickstart & Key Validation Scenarios: Minesweeper Game

**Branch**: `001-minesweeper-game` | **Date**: 2026-03-29

## Running the Game

1. Open `index.html` in any modern browser — no build step, no server required.
2. Select a difficulty (defaults to Beginner).
3. Left-click cells to reveal; right-click to flag.

## Running Tests

```bash
npm install   # installs Vitest + jsdom
npm test      # runs all unit and integration tests
```

---

## Key Validation Scenarios

### V-01: First-click safety

1. Start a new Beginner game.
2. Click any cell.
3. **Expected**: The clicked cell is revealed (numbered or blank). It is never a mine. Game status transitions to `'active'`.

### V-02: Blank-area expansion

1. Start a new game.
2. Click a cell that has 0 adjacent mines (blank).
3. **Expected**: All contiguous blank cells and their numbered borders are revealed in one action. No individual click required for each.

### V-03: Flag placement and protection

1. Right-click a covered cell.
2. **Expected**: Flag appears; mine counter decreases by 1.
3. Left-click the same flagged cell.
4. **Expected**: Cell remains flagged and covered.
5. Right-click the flagged cell again.
6. **Expected**: Flag removed; mine counter increases by 1.

### V-04: Game Over on mine click

1. Start a game and reveal several cells.
2. Using knowledge of mine positions (cheat/test), click a mine cell.
3. **Expected**: All mines are revealed, timer stops, "Game Over" state is shown.

### V-05: Win detection

1. Start a Beginner game.
2. Reveal all 71 non-mine cells (without clicking any mine).
3. **Expected**: `status === 'won'`, timer stops, "You Win" indicator shown.

### V-06: Timer behaviour

1. Open a new game; verify timer shows 0 and is not running.
2. Click any cell.
3. **Expected**: Timer starts at 0 and increments each second.
4. Win or lose the game.
5. **Expected**: Timer stops at the final elapsed value.
6. Restart.
7. **Expected**: Timer resets to 0.

### V-07: Difficulty presets

| Difficulty   | Expected rows | Expected cols | Expected mines |
|--------------|---------------|---------------|----------------|
| Beginner     | 9             | 9             | 10             |
| Intermediate | 16            | 16            | 40             |
| Expert       | 16            | 30            | 99             |

### V-08: Restart mid-game

1. Start a game and click several cells.
2. Activate restart.
3. **Expected**: All cells are covered again, timer resets to 0, mine counter resets to initial value, status returns to `'idle'`.
