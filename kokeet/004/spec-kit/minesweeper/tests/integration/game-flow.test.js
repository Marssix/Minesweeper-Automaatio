import { describe, it, expect } from 'vitest';
import {
  createGame,
  revealCell,
  toggleFlag,
  restartGame,
  tickTimer,
} from '../../src/engine.js';

// ─── Full game loop ─────────────────────────────────────────────────────────

describe('integration: full game lifecycle', () => {
  it('completes a win scenario on all difficulties', () => {
    for (const diff of ['beginner', 'intermediate', 'expert']) {
      let game = createGame(diff);
      const { rows, cols } = game.grid;

      // First click activates and places mines
      game = revealCell(game, Math.floor(rows / 2), Math.floor(cols / 2));
      expect(game.status).toBe('active');

      // Reveal all safe cells
      let { cells } = game.grid;
      let continueLoop = true;
      while (continueLoop) {
        continueLoop = false;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            if (!game.grid.cells[r][c].isMine && game.grid.cells[r][c].state !== 'revealed') {
              game = revealCell(game, r, c);
              continueLoop = true;
              if (game.status === 'won') { continueLoop = false; break; }
            }
          }
          if (!continueLoop) break;
        }
      }
      expect(game.status).toBe('won');
    }
  });

  it('mine counter reflects flags placed and removed', () => {
    let game = createGame('beginner');
    game = revealCell(game, 4, 4);
    const initial = game.grid.mineCount - game.flagsPlaced; // 10
    expect(initial).toBe(10);

    game = toggleFlag(game, 0, 0);
    expect(game.grid.mineCount - game.flagsPlaced).toBe(9);

    game = toggleFlag(game, 0, 1);
    expect(game.grid.mineCount - game.flagsPlaced).toBe(8);

    game = toggleFlag(game, 0, 0); // remove first flag
    expect(game.grid.mineCount - game.flagsPlaced).toBe(9);
  });

  it('timer starts on first click, stops on win', () => {
    let game = createGame('beginner');
    expect(game.elapsedSeconds).toBe(0);

    // Tick before first click — should not increment
    game = tickTimer(game);
    expect(game.elapsedSeconds).toBe(0);

    // First click
    game = revealCell(game, 4, 4);

    // Tick a few times
    game = tickTimer(game);
    game = tickTimer(game);
    expect(game.elapsedSeconds).toBe(2);

    // Win the game
    const { rows, cols } = game.grid;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (!game.grid.cells[r][c].isMine && game.grid.cells[r][c].state !== 'revealed') {
          game = revealCell(game, r, c);
          if (game.status === 'won') break;
        }
      }
      if (game.status === 'won') break;
    }
    expect(game.status).toBe('won');

    const finalTime = game.elapsedSeconds;
    game = tickTimer(game); // should not increment after win
    expect(game.elapsedSeconds).toBe(finalTime);
  });

  it('restart after loss resets everything', () => {
    let game = createGame('beginner');
    game = revealCell(game, 4, 4);

    // Find and click a mine
    const mine = game.grid.cells.flat().find(c => c.isMine);
    game = revealCell(game, mine.row, mine.col);
    expect(game.status).toBe('lost');

    game = restartGame(game);
    expect(game.status).toBe('idle');
    expect(game.elapsedSeconds).toBe(0);
    expect(game.flagsPlaced).toBe(0);
    expect(game.firstClickDone).toBe(false);
    expect(game.grid.cells.flat().every(c => c.state === 'covered')).toBe(true);
    expect(game.grid.cells.flat().filter(c => c.isMine).length).toBe(0);
  });

  it('first click is never a mine across many games', () => {
    for (let i = 0; i < 50; i++) {
      const r = Math.floor(Math.random() * 9);
      const c = Math.floor(Math.random() * 9);
      let game = createGame('beginner');
      game = revealCell(game, r, c);
      expect(game.grid.cells[r][c].isMine).toBe(false);
      expect(game.grid.cells[r][c].state).toBe('revealed');
    }
  });
});
