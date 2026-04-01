import { describe, it, expect } from 'vitest';
import { checkWin, revealAllMines } from './gameStatus';
import { createEmptyBoard, computeAdjacency, getIndex } from './board';
import type { Cell } from '../types/game';

function makeBoard(rows: number, cols: number, minePositions: [number, number][]): Cell[] {
  const cells = createEmptyBoard(rows, cols);
  for (const [r, c] of minePositions) {
    cells[getIndex(r, c, cols)].isMine = true;
  }
  return computeAdjacency(cells, rows, cols);
}

describe('checkWin', () => {
  it('returns false when no cells are revealed', () => {
    const cells = makeBoard(3, 3, [[0, 0]]);
    expect(checkWin(cells)).toBe(false);
  });

  it('returns false when some non-mine cells are unrevealed', () => {
    const cells = makeBoard(3, 3, [[0, 0]]);
    // Reveal only one non-mine cell
    cells[getIndex(0, 1, 3)].state = 'revealed';
    expect(checkWin(cells)).toBe(false);
  });

  it('returns true when all non-mine cells are revealed', () => {
    const cells = makeBoard(3, 3, [[0, 0]]);
    // Reveal all non-mine cells
    for (let i = 0; i < cells.length; i++) {
      if (!cells[i].isMine) cells[i].state = 'revealed';
    }
    expect(checkWin(cells)).toBe(true);
  });

  it('returns true even if mines are still unrevealed (not flagged)', () => {
    const cells = makeBoard(2, 2, [[0, 0]]);
    // Reveal all 3 non-mine cells
    for (let i = 0; i < cells.length; i++) {
      if (!cells[i].isMine) cells[i].state = 'revealed';
    }
    // Mine is still unrevealed
    expect(cells[0].state).toBe('unrevealed');
    expect(checkWin(cells)).toBe(true);
  });

  it('returns false when non-mine cell is flagged (not revealed)', () => {
    const cells = makeBoard(3, 3, [[0, 0]]);
    for (let i = 0; i < cells.length; i++) {
      if (!cells[i].isMine) cells[i].state = 'revealed';
    }
    // Un-reveal one cell to flagged state
    cells[getIndex(0, 1, 3)].state = 'flagged';
    expect(checkWin(cells)).toBe(false);
  });

  it('handles 1x1 board with one mine — always won (no non-mine cells)', () => {
    const cells = makeBoard(1, 1, [[0, 0]]);
    // No non-mine cells, so all (zero) non-mine cells are revealed
    expect(checkWin(cells)).toBe(true);
  });
});

describe('revealAllMines', () => {
  it('marks detonated cell correctly', () => {
    const cells = makeBoard(3, 3, [[1, 1]]);
    const detonatedIdx = getIndex(1, 1, 3);
    const result = revealAllMines(cells, detonatedIdx);
    expect(result[detonatedIdx].isDetonated).toBe(true);
    expect(result[detonatedIdx].state).toBe('revealed');
  });

  it('reveals all mines', () => {
    const cells = makeBoard(3, 3, [[0, 0], [2, 2]]);
    const detonatedIdx = getIndex(0, 0, 3);
    const result = revealAllMines(cells, detonatedIdx);
    expect(result[getIndex(0, 0, 3)].state).toBe('revealed');
    expect(result[getIndex(2, 2, 3)].state).toBe('revealed');
  });

  it('marks wrong flags (flagged non-mine cells)', () => {
    const cells = makeBoard(3, 3, [[0, 0]]);
    // Flag a non-mine cell
    cells[getIndex(0, 1, 3)].state = 'flagged';
    const result = revealAllMines(cells, getIndex(0, 0, 3));
    expect(result[getIndex(0, 1, 3)].isWrongFlag).toBe(true);
  });

  it('does not mark correctly flagged mine as wrong flag', () => {
    const cells = makeBoard(3, 3, [[0, 0], [2, 2]]);
    // Correctly flag the mine at (2,2)
    cells[getIndex(2, 2, 3)].state = 'flagged';
    const result = revealAllMines(cells, getIndex(0, 0, 3));
    expect(result[getIndex(2, 2, 3)].isWrongFlag).toBe(false);
  });

  it('does not mutate the input array', () => {
    const cells = makeBoard(3, 3, [[1, 1]]);
    const statesBefore = cells.map((c) => c.state);
    revealAllMines(cells, getIndex(1, 1, 3));
    cells.forEach((c, i) => expect(c.state).toBe(statesBefore[i]));
  });

  it('does not change already-revealed non-mine cells', () => {
    const cells = makeBoard(3, 3, [[0, 0]]);
    cells[getIndex(0, 1, 3)].state = 'revealed';
    const result = revealAllMines(cells, getIndex(0, 0, 3));
    expect(result[getIndex(0, 1, 3)].state).toBe('revealed');
    expect(result[getIndex(0, 1, 3)].isWrongFlag).toBe(false);
  });
});
