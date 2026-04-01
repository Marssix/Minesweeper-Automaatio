import { describe, it, expect } from 'vitest';
import { floodReveal } from '../../src/game/flood-fill.ts';
import type { Cell } from '../../src/game/types.ts';

/** Build a minimal grid for testing */
function makeGrid(
  rows: number,
  cols: number,
  minePositions: Set<string> = new Set(),
  adjacency: Record<string, number> = {},
): Cell[][] {
  return Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c): Cell => ({
      row: r,
      col: c,
      isMine: minePositions.has(`${r},${c}`),
      adjacentMineCount: adjacency[`${r},${c}`] ?? 0,
      state: 'covered',
    })),
  );
}

describe('floodReveal', () => {
  it('reveals a single numbered cell without propagating', () => {
    // 3×3 grid; centre cell has count 1
    const grid = makeGrid(3, 3, new Set(['0,0']), { '1,1': 1 });
    const result = floodReveal(grid, 1, 1);
    expect(result[1]![1]!.state).toBe('revealed');
    // Neighbours should still be covered
    expect(result[0]![1]!.state).toBe('covered');
    expect(result[1]![0]!.state).toBe('covered');
  });

  it('flood-fills all connected zero-count cells', () => {
    // 3×3 grid with all zero counts and no mines
    const grid = makeGrid(3, 3);
    const result = floodReveal(grid, 0, 0);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        expect(result[r]![c]!.state).toBe('revealed');
      }
    }
  });

  it('stops propagation at numbered cells (border of zero region)', () => {
    // 5×1 column: cells 0–2 are zero-count, cell 3 has count 1, cell 4 is a mine
    const adjacency: Record<string, number> = { '3,0': 1 };
    const mines = new Set(['4,0']);
    const grid = makeGrid(5, 1, mines, adjacency);
    const result = floodReveal(grid, 0, 0);

    expect(result[0]![0]!.state).toBe('revealed');
    expect(result[1]![0]!.state).toBe('revealed');
    expect(result[2]![0]!.state).toBe('revealed');
    expect(result[3]![0]!.state).toBe('revealed'); // numbered neighbour revealed
    expect(result[4]![0]!.state).toBe('covered');  // mine is NOT revealed
  });

  it('does not reveal flagged cells', () => {
    const grid = makeGrid(3, 3);
    // Manually flag cell (1,1)
    const flagged = grid.map((row) => row.map((cell) => cell));
    flagged[1]![1] = { ...flagged[1]![1]!, state: 'flagged' };

    const result = floodReveal(flagged, 0, 0);
    expect(result[1]![1]!.state).toBe('flagged');
    // But the rest of the zero region is still revealed
    expect(result[0]![0]!.state).toBe('revealed');
  });

  it('handles a single-cell grid', () => {
    const grid = makeGrid(1, 1);
    const result = floodReveal(grid, 0, 0);
    expect(result[0]![0]!.state).toBe('revealed');
  });

  it('does not mutate the original grid', () => {
    const grid = makeGrid(3, 3);
    floodReveal(grid, 0, 0);
    // Original should still be covered
    expect(grid[0]![0]!.state).toBe('covered');
  });
});
