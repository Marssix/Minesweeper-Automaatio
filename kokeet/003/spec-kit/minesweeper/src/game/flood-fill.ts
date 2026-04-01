import type { Cell } from './types.ts';

/**
 * Iterative BFS flood-fill: reveals the clicked cell and recursively reveals
 * all connected zero-count cells and their numbered neighbours.
 * Returns a new grid (does not mutate).
 */
export function floodReveal(grid: Cell[][], startRow: number, startCol: number): Cell[][] {
  const rows = grid.length;
  const cols = grid[0]!.length;

  // Shallow-copy the grid so we can mutate cells safely
  const newGrid: Cell[][] = grid.map((row) => [...row]);

  const queue: [number, number][] = [[startRow, startCol]];
  const visited = new Set<string>([`${startRow},${startCol}`]);

  while (queue.length > 0) {
    const entry = queue.shift()!;
    const r = entry[0];
    const c = entry[1];
    const cell = newGrid[r]![c]!;

    // Skip mines and already-revealed cells (flagged cells stay flagged)
    if (cell.isMine || cell.state === 'revealed' || cell.state === 'flagged') continue;

    newGrid[r]![c] = { ...cell, state: 'revealed' };

    // Propagate only from zero-count cells
    if (cell.adjacentMineCount === 0) {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
            const key = `${nr},${nc}`;
            if (!visited.has(key)) {
              visited.add(key);
              queue.push([nr, nc]);
            }
          }
        }
      }
    }
  }

  return newGrid;
}
