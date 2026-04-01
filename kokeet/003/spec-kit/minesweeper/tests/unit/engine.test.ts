import { describe, it, expect } from 'vitest';
import {
  createGame,
  revealCell,
  toggleFlag,
  restartGame,
  remainingMines,
  elapsedSeconds,
  getCell,
} from '../../src/game/engine.ts';

const EASY = { cols: 9, rows: 9, mineCount: 10 };

// ── createGame ─────────────────────────────────────────────────────────────

describe('createGame', () => {
  it('creates a game in notStarted state', () => {
    const g = createGame(EASY);
    expect(g.status).toBe('notStarted');
  });

  it('creates a grid of the correct size', () => {
    const g = createGame(EASY);
    expect(g.grid.length).toBe(EASY.rows);
    expect(g.grid[0]!.length).toBe(EASY.cols);
  });

  it('starts with all cells covered', () => {
    const g = createGame(EASY);
    for (const row of g.grid) {
      for (const cell of row) {
        expect(cell.state).toBe('covered');
      }
    }
  });

  it('starts with no mines placed (all isMine = false)', () => {
    const g = createGame(EASY);
    for (const row of g.grid) {
      for (const cell of row) {
        expect(cell.isMine).toBe(false);
      }
    }
  });

  it('starts with flagCount = 0 and no start/end time', () => {
    const g = createGame(EASY);
    expect(g.flagCount).toBe(0);
    expect(g.startTime).toBeNull();
    expect(g.endTime).toBeNull();
  });

  it('throws on invalid config', () => {
    expect(() => createGame({ cols: 2, rows: 2, mineCount: 1 })).toThrow();
  });
});

// ── revealCell — first click ───────────────────────────────────────────────

describe('revealCell (first click)', () => {
  it('transitions status to inProgress', () => {
    const g = revealCell(createGame(EASY), 4, 4);
    expect(g.status === 'inProgress' || g.status === 'won').toBe(true);
  });

  it('sets startTime on first click', () => {
    const before = Date.now();
    const g = revealCell(createGame(EASY), 4, 4);
    expect(g.startTime).not.toBeNull();
    expect(g.startTime!).toBeGreaterThanOrEqual(before);
  });

  it('places exactly mineCount mines after first click', () => {
    const g = revealCell(createGame(EASY), 4, 4);
    let mineCount = 0;
    for (const row of g.grid) for (const cell of row) if (cell.isMine) mineCount++;
    expect(mineCount).toBe(EASY.mineCount);
  });

  it('guarantees first-clicked cell is never a mine', () => {
    for (let trial = 0; trial < 30; trial++) {
      const g = revealCell(createGame(EASY), 4, 4);
      expect(getCell(g, 4, 4).isMine).toBe(false);
    }
  });

  it('is a no-op when game is already won or lost', () => {
    const base = createGame(EASY);
    const won = { ...base, status: 'won' as const };
    expect(revealCell(won, 0, 0)).toBe(won);
  });
});

// ── revealCell — mine hit ──────────────────────────────────────────────────

describe('revealCell (mine hit)', () => {
  /**
   * Force a deterministic mine at (0,0) by clicking somewhere else first,
   * then inspecting the grid for a mine we can click.
   */
  function findMineInGame(g: ReturnType<typeof revealCell>): [number, number] | null {
    for (const row of g.grid) {
      for (const cell of row) {
        if (cell.isMine && cell.state === 'covered') return [cell.row, cell.col];
      }
    }
    return null;
  }

  it('transitions to lost when a mine is revealed', () => {
    let g = createGame(EASY);
    g = revealCell(g, 4, 4); // first click — safe
    const mine = findMineInGame(g);
    if (!mine) return; // no covered mine found (extremely rare edge case)
    g = revealCell(g, mine[0], mine[1]);
    expect(g.status).toBe('lost');
  });

  it('reveals all mines on loss', () => {
    let g = createGame(EASY);
    g = revealCell(g, 4, 4);
    const mine = findMineInGame(g);
    if (!mine) return;
    g = revealCell(g, mine[0], mine[1]);
    const revealedMines = g.grid
      .flat()
      .filter((c) => c.isMine && c.state === 'revealed').length;
    expect(revealedMines).toBe(EASY.mineCount);
  });

  it('sets endTime on loss', () => {
    let g = createGame(EASY);
    g = revealCell(g, 4, 4);
    const mine = findMineInGame(g);
    if (!mine) return;
    g = revealCell(g, mine[0], mine[1]);
    expect(g.endTime).not.toBeNull();
  });
});

// ── revealCell — no-ops ────────────────────────────────────────────────────

describe('revealCell no-ops', () => {
  it('returns same game when clicking a flagged cell', () => {
    let g = revealCell(createGame(EASY), 4, 4);
    g = toggleFlag(g, 0, 0);
    const before = g;
    const after = revealCell(g, 0, 0);
    expect(after).toBe(before);
  });

  it('returns same game when clicking an already-revealed cell', () => {
    let g = revealCell(createGame(EASY), 4, 4);
    // Reveal again — should be no-op
    const before = g;
    const after = revealCell(g, 4, 4);
    expect(after).toBe(before);
  });
});

// ── toggleFlag ─────────────────────────────────────────────────────────────

describe('toggleFlag', () => {
  function firstCoveredCell(g: ReturnType<typeof createGame>): [number, number] {
    for (const row of g.grid) {
      for (const cell of row) {
        if (cell.state === 'covered') return [cell.row, cell.col];
      }
    }
    throw new Error('No covered cell found');
  }

  it('flags a covered cell', () => {
    let g = revealCell(createGame(EASY), 4, 4);
    const [r, c] = firstCoveredCell(g);
    g = toggleFlag(g, r, c);
    expect(getCell(g, r, c).state).toBe('flagged');
    expect(g.flagCount).toBe(1);
  });

  it('unflags a flagged cell', () => {
    let g = revealCell(createGame(EASY), 4, 4);
    const [r, c] = firstCoveredCell(g);
    g = toggleFlag(g, r, c);
    g = toggleFlag(g, r, c);
    expect(getCell(g, r, c).state).toBe('covered');
    expect(g.flagCount).toBe(0);
  });

  it('does not flag a revealed cell', () => {
    const g = revealCell(createGame(EASY), 4, 4);
    const before = g;
    const after = toggleFlag(g, 4, 4); // already revealed
    expect(after).toBe(before);
  });

  it('is a no-op on ended game', () => {
    const base = createGame(EASY);
    const lost = { ...base, status: 'lost' as const };
    expect(toggleFlag(lost, 0, 0)).toBe(lost);
  });

  it('flagCount can go negative (more flags than mines)', () => {
    let g = revealCell(createGame(EASY), 4, 4);
    // Collect covered cells and flag up to 15 of them
    const coveredCells: [number, number][] = [];
    for (const row of g.grid) {
      for (const cell of row) {
        if (cell.state === 'covered') coveredCells.push([cell.row, cell.col]);
      }
    }
    const toFlag = coveredCells.slice(0, 15);
    for (const [r, c] of toFlag) {
      g = toggleFlag(g, r, c);
    }
    expect(remainingMines(g)).toBe(EASY.mineCount - toFlag.length);
  });
});

// ── restartGame ────────────────────────────────────────────────────────────

describe('restartGame', () => {
  it('resets status to notStarted', () => {
    let g = revealCell(createGame(EASY), 4, 4);
    g = restartGame(g);
    expect(g.status).toBe('notStarted');
  });

  it('preserves the original config', () => {
    let g = revealCell(createGame(EASY), 4, 4);
    g = restartGame(g);
    expect(g.config).toEqual(EASY);
  });

  it('clears startTime, endTime, flagCount', () => {
    let g = revealCell(createGame(EASY), 4, 4);
    g = toggleFlag(g, 0, 0);
    g = restartGame(g);
    expect(g.startTime).toBeNull();
    expect(g.endTime).toBeNull();
    expect(g.flagCount).toBe(0);
  });
});

// ── remainingMines / elapsedSeconds ───────────────────────────────────────

describe('derived helpers', () => {
  it('remainingMines returns mineCount before any flags', () => {
    const g = createGame(EASY);
    expect(remainingMines(g)).toBe(EASY.mineCount);
  });

  it('remainingMines decrements with each flag', () => {
    let g = revealCell(createGame(EASY), 4, 4);
    g = toggleFlag(g, 0, 0);
    g = toggleFlag(g, 0, 1);
    expect(remainingMines(g)).toBe(EASY.mineCount - 2);
  });

  it('elapsedSeconds returns 0 before first click', () => {
    const g = createGame(EASY);
    expect(elapsedSeconds(g)).toBe(0);
  });

  it('elapsedSeconds returns a non-negative value during play', () => {
    const g = revealCell(createGame(EASY), 4, 4);
    expect(elapsedSeconds(g)).toBeGreaterThanOrEqual(0);
  });
});

// ── Win detection ──────────────────────────────────────────────────────────

describe('win detection', () => {
  it('wins when all safe cells are revealed on a tiny grid', () => {
    // 5×5 grid with 1 mine. We'll click cells until won.
    let g = createGame({ cols: 5, rows: 5, mineCount: 1 });

    // First click at (2,2) — mine excluded from here
    g = revealCell(g, 2, 2);

    if (g.status === 'won') {
      // Lucky — zero-count flood fill revealed everything
      expect(g.status).toBe('won');
      return;
    }

    // Reveal all non-mine cells manually
    for (const row of g.grid) {
      for (const cell of row) {
        if (!cell.isMine && cell.state === 'covered') {
          g = revealCell(g, cell.row, cell.col);
          if (g.status === 'won') break;
        }
      }
      if (g.status === 'won') break;
    }

    expect(g.status).toBe('won');
    expect(g.endTime).not.toBeNull();
  });
});
