import { describe, it, expect } from 'vitest';
import { createEmptyBoard, placeMines, computeAdjacency, getNeighbours, getIndex } from './board';

describe('createEmptyBoard', () => {
  it('creates the correct number of cells', () => {
    const cells = createEmptyBoard(9, 9);
    expect(cells).toHaveLength(81);
  });

  it('all cells are unrevealed and have no mines', () => {
    const cells = createEmptyBoard(3, 4);
    for (const cell of cells) {
      expect(cell.state).toBe('unrevealed');
      expect(cell.isMine).toBe(false);
      expect(cell.adjacentMines).toBe(0);
      expect(cell.isDetonated).toBe(false);
      expect(cell.isWrongFlag).toBe(false);
    }
  });

  it('assigns correct row and col to each cell', () => {
    const cells = createEmptyBoard(2, 3);
    expect(cells[0]).toMatchObject({ row: 0, col: 0 });
    expect(cells[1]).toMatchObject({ row: 0, col: 1 });
    expect(cells[2]).toMatchObject({ row: 0, col: 2 });
    expect(cells[3]).toMatchObject({ row: 1, col: 0 });
  });
});

describe('getNeighbours', () => {
  it('returns 8 neighbours for interior cell', () => {
    const ns = getNeighbours(1, 1, 3, 3);
    expect(ns).toHaveLength(8);
  });

  it('returns 3 neighbours for corner cell', () => {
    const ns = getNeighbours(0, 0, 3, 3);
    expect(ns).toHaveLength(3);
  });

  it('returns 5 neighbours for edge cell', () => {
    const ns = getNeighbours(0, 1, 3, 3);
    expect(ns).toHaveLength(5);
  });

  it('returns 3 neighbours for bottom-right corner', () => {
    const ns = getNeighbours(2, 2, 3, 3);
    expect(ns).toHaveLength(3);
  });
});

describe('placeMines', () => {
  it('places the correct number of mines', () => {
    const empty = createEmptyBoard(9, 9);
    const cells = placeMines(empty, 9, 9, 10, 4, 4);
    const mineCount = cells.filter((c) => c.isMine).length;
    expect(mineCount).toBe(10);
  });

  it('does not place a mine on the safe cell', () => {
    const empty = createEmptyBoard(9, 9);
    const cells = placeMines(empty, 9, 9, 10, 0, 0);
    expect(cells[getIndex(0, 0, 9)].isMine).toBe(false);
  });

  it('does not place mines on neighbours of the safe cell', () => {
    // Run multiple times to be statistically confident
    for (let trial = 0; trial < 20; trial++) {
      const empty = createEmptyBoard(9, 9);
      const cells = placeMines(empty, 9, 9, 10, 4, 4);
      const neighbours = getNeighbours(4, 4, 9, 9);
      for (const n of neighbours) {
        expect(cells[getIndex(n.row, n.col, 9)].isMine).toBe(false);
      }
    }
  });

  it('all mine positions are within bounds', () => {
    const empty = createEmptyBoard(9, 9);
    const cells = placeMines(empty, 9, 9, 10, 0, 0);
    cells.forEach((cell) => {
      expect(cell.row).toBeGreaterThanOrEqual(0);
      expect(cell.row).toBeLessThan(9);
      expect(cell.col).toBeGreaterThanOrEqual(0);
      expect(cell.col).toBeLessThan(9);
    });
  });

  it('does not mutate the input array', () => {
    const empty = createEmptyBoard(9, 9);
    const original = empty.map((c) => ({ ...c }));
    placeMines(empty, 9, 9, 10, 4, 4);
    empty.forEach((cell, i) => {
      expect(cell.isMine).toBe(original[i].isMine);
    });
  });

  it('works on a 1x1 board placing 0 mines', () => {
    const empty = createEmptyBoard(1, 1);
    // Safe cell is the only cell, mineCount 0
    const cells = placeMines(empty, 1, 1, 0, 0, 0);
    expect(cells[0].isMine).toBe(false);
  });

  it('handles small board gracefully (more mines than non-safe cells)', () => {
    // 2x2 = 4 cells, safe cell+neighbours cover all; fallback allows safe neighbors to be mines
    const empty = createEmptyBoard(2, 2);
    const cells = placeMines(empty, 2, 2, 2, 0, 0);
    const mineCount = cells.filter((c) => c.isMine).length;
    // At most 3 mines can be placed (excluding safe cell itself)
    expect(mineCount).toBeLessThanOrEqual(2);
  });
});

describe('computeAdjacency', () => {
  it('returns 0 for a board with no mines', () => {
    const cells = createEmptyBoard(3, 3);
    const result = computeAdjacency(cells, 3, 3);
    result.forEach((c) => expect(c.adjacentMines).toBe(0));
  });

  it('computes correct adjacency for corner mine', () => {
    // Place mine at (0,0) manually
    const cells = createEmptyBoard(3, 3);
    cells[0].isMine = true;
    const result = computeAdjacency(cells, 3, 3);
    // Cells adjacent to (0,0): (0,1), (1,0), (1,1)
    expect(result[getIndex(0, 1, 3)].adjacentMines).toBe(1);
    expect(result[getIndex(1, 0, 3)].adjacentMines).toBe(1);
    expect(result[getIndex(1, 1, 3)].adjacentMines).toBe(1);
    // Others: 0
    expect(result[getIndex(0, 2, 3)].adjacentMines).toBe(0);
    expect(result[getIndex(2, 0, 3)].adjacentMines).toBe(0);
  });

  it('computes correct adjacency for centre mine on 3x3', () => {
    const cells = createEmptyBoard(3, 3);
    cells[getIndex(1, 1, 3)].isMine = true;
    const result = computeAdjacency(cells, 3, 3);
    // All 8 surrounding cells should have adjacentMines = 1
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        if (r === 1 && c === 1) continue;
        expect(result[getIndex(r, c, 3)].adjacentMines).toBe(1);
      }
    }
  });

  it('does not mutate the input', () => {
    const cells = createEmptyBoard(3, 3);
    cells[0].isMine = true;
    const snapshot = cells.map((c) => c.adjacentMines);
    computeAdjacency(cells, 3, 3);
    cells.forEach((c, i) => expect(c.adjacentMines).toBe(snapshot[i]));
  });
});
