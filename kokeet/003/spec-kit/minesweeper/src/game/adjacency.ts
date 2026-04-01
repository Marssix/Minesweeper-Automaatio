import type { Cell } from './types.ts';

/**
 * Computes adjacentMineCount for every non-mine cell in the grid.
 * Returns a new grid (does not mutate).
 */
export function computeAdjacency(grid: Cell[][], mineSet: Set<string>): Cell[][] {
  const rows = grid.length;
  const cols = grid[0]!.length;

  return grid.map((row) =>
    row.map((cell) => {
      if (cell.isMine) return cell;

      let count = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = cell.row + dr;
          const nc = cell.col + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
            if (mineSet.has(`${nr},${nc}`)) count++;
          }
        }
      }

      return { ...cell, adjacentMineCount: count };
    }),
  );
}
