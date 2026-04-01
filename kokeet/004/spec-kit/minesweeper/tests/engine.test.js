import { describe, it, expect } from 'vitest';
import {
  createGame,
  revealCell,
  toggleFlag,
  restartGame,
  tickTimer,
} from '../src/engine.js';

// ─── createGame ────────────────────────────────────────────────────────────

describe('createGame', () => {
  it('creates a beginner grid (9x9, 10 mines)', () => {
    const game = createGame('beginner');
    expect(game.grid.rows).toBe(9);
    expect(game.grid.cols).toBe(9);
    expect(game.grid.mineCount).toBe(10);
  });

  it('creates an intermediate grid (16x16, 40 mines)', () => {
    const game = createGame('intermediate');
    expect(game.grid.rows).toBe(16);
    expect(game.grid.cols).toBe(16);
    expect(game.grid.mineCount).toBe(40);
  });

  it('creates an expert grid (16x30, 99 mines)', () => {
    const game = createGame('expert');
    expect(game.grid.rows).toBe(16);
    expect(game.grid.cols).toBe(30);
    expect(game.grid.mineCount).toBe(99);
  });

  it('starts in idle status', () => {
    const game = createGame('beginner');
    expect(game.status).toBe('idle');
  });

  it('starts with all cells covered', () => {
    const game = createGame('beginner');
    for (const row of game.grid.cells) {
      for (const cell of row) {
        expect(cell.state).toBe('covered');
      }
    }
  });

  it('starts with no mines placed (firstClickDone false)', () => {
    const game = createGame('beginner');
    expect(game.firstClickDone).toBe(false);
    const mineCount = game.grid.cells.flat().filter(c => c.isMine).length;
    expect(mineCount).toBe(0);
  });

  it('starts with timer at 0 and 0 flags', () => {
    const game = createGame('beginner');
    expect(game.elapsedSeconds).toBe(0);
    expect(game.flagsPlaced).toBe(0);
  });

  it('throws on unknown difficulty', () => {
    expect(() => createGame('impossible')).toThrow();
  });
});

// ─── revealCell – first click ───────────────────────────────────────────────

describe('revealCell – first click', () => {
  it('places exactly the correct number of mines after first click', () => {
    const game = createGame('beginner');
    const next = revealCell(game, 4, 4);
    const mineCount = next.grid.cells.flat().filter(c => c.isMine).length;
    expect(mineCount).toBe(10);
  });

  it('never places a mine on the first-clicked cell', () => {
    for (let i = 0; i < 20; i++) {
      const game = createGame('beginner');
      const next = revealCell(game, 0, 0);
      expect(next.grid.cells[0][0].isMine).toBe(false);
    }
  });

  it('transitions status to active', () => {
    const game = createGame('beginner');
    const next = revealCell(game, 4, 4);
    expect(next.status).toBe('active');
    expect(next.firstClickDone).toBe(true);
  });

  it('reveals the clicked cell', () => {
    const game = createGame('beginner');
    const next = revealCell(game, 4, 4);
    expect(next.grid.cells[4][4].state).toBe('revealed');
  });
});

// ─── revealCell – normal play ───────────────────────────────────────────────

describe('revealCell – normal play', () => {
  it('does nothing to a revealed cell', () => {
    let game = createGame('beginner');
    game = revealCell(game, 4, 4);
    const before = JSON.stringify(game.grid.cells);
    game = revealCell(game, 4, 4);
    expect(JSON.stringify(game.grid.cells)).toBe(before);
  });

  it('does nothing to a flagged cell', () => {
    let game = createGame('beginner');
    game = revealCell(game, 4, 4); // activate
    game = toggleFlag(game, 0, 1);
    const before = JSON.stringify(game.grid.cells[0][1]);
    game = revealCell(game, 0, 1);
    expect(JSON.stringify(game.grid.cells[0][1])).toBe(before);
  });

  it('does nothing when game is not active or idle', () => {
    let game = createGame('beginner');
    game = { ...game, status: 'won' };
    const before = JSON.stringify(game.grid.cells);
    game = revealCell(game, 3, 3);
    expect(JSON.stringify(game.grid.cells)).toBe(before);
  });

  it('throws RangeError on out-of-bounds coordinates', () => {
    const game = createGame('beginner');
    expect(() => revealCell(game, -1, 0)).toThrow(RangeError);
    expect(() => revealCell(game, 0, 100)).toThrow(RangeError);
  });

  it('correctly computes adjacent mine counts after placement', () => {
    // Reveal every cell from idle state; counts must match actual neighbours
    let game = createGame('beginner');
    game = revealCell(game, 4, 4); // triggers mine placement
    const { cells, rows, cols } = game.grid;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (!cells[r][c].isMine) {
          let expected = 0;
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              if (dr === 0 && dc === 0) continue;
              const nr = r + dr, nc = c + dc;
              if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
                if (cells[nr][nc].isMine) expected++;
              }
            }
          }
          expect(cells[r][c].adjacentMines).toBe(expected);
        }
      }
    }
  });
});

// ─── revealCell – game over ─────────────────────────────────────────────────

describe('revealCell – game over', () => {
  /** Helper: activate a game and find the first mine position */
  function findMine(game) {
    const { cells, rows, cols } = game.grid;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (cells[r][c].isMine) return [r, c];
      }
    }
    return null;
  }

  it('sets status to lost when a mine is revealed', () => {
    let game = createGame('beginner');
    game = revealCell(game, 4, 4); // place mines
    const [r, c] = findMine(game);
    game = revealCell(game, r, c);
    expect(game.status).toBe('lost');
  });

  it('reveals all mines on game over', () => {
    let game = createGame('beginner');
    game = revealCell(game, 4, 4);
    const [r, c] = findMine(game);
    game = revealCell(game, r, c);
    const hiddenMines = game.grid.cells.flat()
      .filter(cell => cell.isMine && cell.state !== 'revealed');
    expect(hiddenMines.length).toBe(0);
  });
});

// ─── revealCell – BFS flood-fill ───────────────────────────────────────────

describe('revealCell – BFS flood-fill', () => {
  it('reveals multiple cells when clicking a blank cell', () => {
    // Repeat until we get a blank cell on first click
    let revealed = 0;
    for (let attempt = 0; attempt < 50; attempt++) {
      let game = createGame('beginner');
      game = revealCell(game, 4, 4);
      if (game.grid.cells[4][4].adjacentMines === 0) {
        revealed = game.grid.cells.flat().filter(c => c.state === 'revealed').length;
        break;
      }
    }
    // If a blank cell was found, multiple cells should be revealed
    if (revealed > 0) {
      expect(revealed).toBeGreaterThan(1);
    }
  });
});

// ─── revealCell – win detection ─────────────────────────────────────────────

describe('revealCell – win detection', () => {
  it('sets status to won when all safe cells are revealed', () => {
    let game = createGame('beginner');
    game = revealCell(game, 4, 4);
    const { cells, rows, cols } = game.grid;

    // Reveal all non-mine, non-revealed cells
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (!cells[r][c].isMine && game.grid.cells[r][c].state !== 'revealed') {
          game = revealCell(game, r, c);
          // Stop if already won (cascade might have done it)
          if (game.status === 'won') break;
        }
      }
      if (game.status === 'won') break;
    }
    expect(game.status).toBe('won');
  });
});

// ─── toggleFlag ────────────────────────────────────────────────────────────

/** Find the first covered, non-mine cell after activation */
function firstCovered(game) {
  for (const row of game.grid.cells)
    for (const cell of row)
      if (!cell.isMine && cell.state === 'covered') return [cell.row, cell.col];
  return null;
}

describe('toggleFlag', () => {
  it('flags a covered cell and increments flagsPlaced', () => {
    let game = createGame('beginner');
    game = revealCell(game, 4, 4); // activate + BFS
    const [r, c] = firstCovered(game);
    game = toggleFlag(game, r, c);
    expect(game.grid.cells[r][c].state).toBe('flagged');
    expect(game.flagsPlaced).toBe(1);
  });

  it('unflags a flagged cell and decrements flagsPlaced', () => {
    let game = createGame('beginner');
    game = revealCell(game, 4, 4);
    const [r, c] = firstCovered(game);
    game = toggleFlag(game, r, c);
    game = toggleFlag(game, r, c);
    expect(game.grid.cells[r][c].state).toBe('covered');
    expect(game.flagsPlaced).toBe(0);
  });

  it('does nothing to a revealed cell', () => {
    let game = createGame('beginner');
    game = revealCell(game, 4, 4);
    const state = game.grid.cells[4][4].state;
    game = toggleFlag(game, 4, 4);
    expect(game.grid.cells[4][4].state).toBe(state);
  });

  it('does nothing when game is not active', () => {
    let game = createGame('beginner');
    // status is idle — toggleFlag should be ignored
    game = toggleFlag(game, 0, 0);
    expect(game.grid.cells[0][0].state).toBe('covered');
  });
});

// ─── restartGame ────────────────────────────────────────────────────────────

describe('restartGame', () => {
  it('resets to idle with same difficulty', () => {
    let game = createGame('intermediate');
    game = revealCell(game, 8, 8);
    game = restartGame(game);
    expect(game.status).toBe('idle');
    expect(game.difficulty).toBe('intermediate');
    expect(game.firstClickDone).toBe(false);
  });

  it('resets timer and flags to 0', () => {
    let game = createGame('beginner');
    game = revealCell(game, 4, 4);
    game = tickTimer(game);
    game = tickTimer(game);
    game = toggleFlag(game, 0, 0);
    game = restartGame(game);
    expect(game.elapsedSeconds).toBe(0);
    expect(game.flagsPlaced).toBe(0);
  });

  it('resets all cells to covered', () => {
    let game = createGame('beginner');
    game = revealCell(game, 4, 4);
    game = restartGame(game);
    for (const row of game.grid.cells) {
      for (const cell of row) {
        expect(cell.state).toBe('covered');
      }
    }
  });

  it('clears all mines', () => {
    let game = createGame('beginner');
    game = revealCell(game, 4, 4);
    game = restartGame(game);
    const mineCount = game.grid.cells.flat().filter(c => c.isMine).length;
    expect(mineCount).toBe(0);
  });
});

// ─── tickTimer ──────────────────────────────────────────────────────────────

describe('tickTimer', () => {
  it('increments elapsedSeconds when active', () => {
    let game = createGame('beginner');
    game = revealCell(game, 4, 4); // activate
    game = tickTimer(game);
    expect(game.elapsedSeconds).toBe(1);
  });

  it('does not increment when idle', () => {
    let game = createGame('beginner');
    game = tickTimer(game);
    expect(game.elapsedSeconds).toBe(0);
  });

  it('does not increment when lost', () => {
    let game = createGame('beginner');
    game = revealCell(game, 4, 4);
    game = { ...game, status: 'lost' };
    game = tickTimer(game);
    expect(game.elapsedSeconds).toBe(0);
  });

  it('caps at 999', () => {
    let game = createGame('beginner');
    game = revealCell(game, 4, 4);
    game = { ...game, elapsedSeconds: 999 };
    game = tickTimer(game);
    expect(game.elapsedSeconds).toBe(999);
  });
});
