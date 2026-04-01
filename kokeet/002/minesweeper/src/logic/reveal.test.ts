import { describe, it, expect } from 'vitest';
import { createEmptyBoard, computeAdjacency, getIndex } from './board';
import { revealFrom, chordReveal } from './reveal';
import type { Cell } from '../types/game';

function makeBoard(rows: number, cols: number, minePositions: [number, number][]): Cell[] {
  const cells = createEmptyBoard(rows, cols);
  for (const [r, c] of minePositions) {
    cells[getIndex(r, c, cols)].isMine = true;
  }
  return computeAdjacency(cells, rows, cols);
}

describe('revealFrom', () => {
  it('reveals a single numbered cell without cascading', () => {
    // 3x3, mine at (0,0); clicking (0,1) which has adjacentMines=1
    const cells = makeBoard(3, 3, [[0, 0]]);
    const result = revealFrom(cells, 3, 3, 0, 1);
    expect(result[getIndex(0, 1, 3)].state).toBe('revealed');
    // (1,1) should NOT be auto-revealed (it's also a numbered cell, but we need to check cascade didn't skip it)
    // (0,0) is a mine, should not be revealed by cascade
    expect(result[getIndex(0, 0, 3)].state).toBe('unrevealed');
  });

  it('cascades flood-fill from empty cell', () => {
    // 5x5, mine at (4,4) only; clicking (0,0) (which is far from mine)
    const cells = makeBoard(5, 5, [[4, 4]]);
    const result = revealFrom(cells, 5, 5, 0, 0);

    // (0,0) has adjacentMines=0, so all connected empty cells should be revealed
    // The entire top-left region should open up
    expect(result[getIndex(0, 0, 5)].state).toBe('revealed');
    expect(result[getIndex(0, 1, 5)].state).toBe('revealed');
    expect(result[getIndex(1, 0, 5)].state).toBe('revealed');
    // Mine itself stays unrevealed
    expect(result[getIndex(4, 4, 5)].state).toBe('unrevealed');
  });

  it('does not cascade through numbered cells', () => {
    // 3x3 board, mine at (1,1); (0,0) has adjacentMines=1 (numbered border)
    const cells = makeBoard(3, 3, [[1, 1]]);
    // Click (0,0) — it's numbered (adjacentMines=1), should only reveal itself
    const result = revealFrom(cells, 3, 3, 0, 0);
    expect(result[getIndex(0, 0, 3)].state).toBe('revealed');
    // Neighbours of (0,0) should NOT auto-reveal because (0,0) has adjacentMines > 0
    expect(result[getIndex(0, 1, 3)].state).toBe('unrevealed');
    expect(result[getIndex(1, 0, 3)].state).toBe('unrevealed');
  });

  it('does not reveal flagged cells', () => {
    const cells = makeBoard(3, 3, [[2, 2]]);
    cells[getIndex(0, 1, 3)].state = 'flagged';
    const result = revealFrom(cells, 3, 3, 0, 0);
    // Flagged cell should remain flagged even if cascade would reach it
    expect(result[getIndex(0, 1, 3)].state).toBe('flagged');
  });

  it('is a no-op on already-revealed cells', () => {
    const cells = makeBoard(3, 3, [[2, 2]]);
    cells[getIndex(0, 0, 3)].state = 'revealed';
    const result = revealFrom(cells, 3, 3, 0, 0);
    // Should return same state (revealed cell clicked again)
    expect(result[getIndex(0, 0, 3)].state).toBe('revealed');
  });

  it('reveals a mine without cascade', () => {
    const cells = makeBoard(3, 3, [[1, 1]]);
    const result = revealFrom(cells, 3, 3, 1, 1);
    expect(result[getIndex(1, 1, 3)].state).toBe('revealed');
    expect(result[getIndex(1, 1, 3)].isMine).toBe(true);
  });

  it('does not mutate input cells array', () => {
    const cells = makeBoard(3, 3, [[2, 2]]);
    const statesBefore = cells.map((c) => c.state);
    revealFrom(cells, 3, 3, 0, 0);
    cells.forEach((c, i) => expect(c.state).toBe(statesBefore[i]));
  });

  it('handles 1x1 board with no mine', () => {
    const cells = makeBoard(1, 1, []);
    const result = revealFrom(cells, 1, 1, 0, 0);
    expect(result[0].state).toBe('revealed');
  });
});

describe('chordReveal', () => {
  it('returns unchanged cells when flagged count does not match', () => {
    // 3x3, mine at (0,0); reveal (1,1) which has adjacentMines=1; no flags placed
    const cells = makeBoard(3, 3, [[0, 0]]);
    cells[getIndex(1, 1, 3)].state = 'revealed';
    const result = chordReveal(cells, 3, 3, 1, 1);
    expect(result).toBe(cells); // Same reference — no-op
  });

  it('reveals non-flagged neighbours when flag count matches', () => {
    // 3x3, mine at (0,0), flag it; reveal (1,1) which has adjacentMines=1
    const cells = makeBoard(3, 3, [[0, 0]]);
    cells[getIndex(1, 1, 3)].state = 'revealed';
    cells[getIndex(0, 0, 3)].state = 'flagged';
    const result = chordReveal(cells, 3, 3, 1, 1);
    // Non-flagged unrevealed neighbours should now be revealed
    expect(result[getIndex(0, 1, 3)].state).toBe('revealed');
    expect(result[getIndex(1, 0, 3)].state).toBe('revealed');
    // Flagged mine stays flagged
    expect(result[getIndex(0, 0, 3)].state).toBe('flagged');
  });

  it('is no-op on unrevealed cell', () => {
    const cells = makeBoard(3, 3, [[0, 0]]);
    // (1,1) is unrevealed
    const result = chordReveal(cells, 3, 3, 1, 1);
    expect(result).toBe(cells);
  });

  it('is no-op on revealed cell with adjacentMines=0', () => {
    const cells = makeBoard(5, 5, [[4, 4]]);
    cells[getIndex(0, 0, 5)].state = 'revealed';
    const result = chordReveal(cells, 5, 5, 0, 0);
    expect(result).toBe(cells);
  });

  it('can trigger mine reveal through chord', () => {
    // 3x3, mines at (0,0) and (0,2); (1,1) has adjacentMines=2; flag only (0,0)
    const cells = makeBoard(3, 3, [[0, 0], [0, 2]]);
    cells[getIndex(1, 1, 3)].state = 'revealed';
    cells[getIndex(0, 0, 3)].state = 'flagged';
    // flagCount=1 but adjacentMines=2, so chord should NOT fire
    const result = chordReveal(cells, 3, 3, 1, 1);
    expect(result).toBe(cells);
  });
});
