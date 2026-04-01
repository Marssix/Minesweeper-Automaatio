import type { Cell } from '../types/game';
import { getIndex, getNeighbours } from './board';

export function revealFrom(
  cells: Cell[],
  rows: number,
  cols: number,
  row: number,
  col: number,
): Cell[] {
  const result = cells.map((c) => ({ ...c }));
  const startIdx = getIndex(row, col, cols);

  // Don't reveal mines or already-revealed cells or flagged cells
  const startCell = result[startIdx];
  if (startCell.state === 'revealed' || startCell.state === 'flagged') {
    return result;
  }
  if (startCell.isMine) {
    // Reveal the mine (caller handles game-over logic)
    result[startIdx] = { ...startCell, state: 'revealed' };
    return result;
  }

  // BFS flood fill
  const queue: { row: number; col: number }[] = [{ row, col }];
  const visited = new Set<number>();
  visited.add(startIdx);

  while (queue.length > 0) {
    const current = queue.shift()!;
    const idx = getIndex(current.row, current.col, cols);
    result[idx] = { ...result[idx], state: 'revealed' };

    // Only recurse if this cell has no adjacent mines
    if (result[idx].adjacentMines === 0) {
      for (const n of getNeighbours(current.row, current.col, rows, cols)) {
        const nIdx = getIndex(n.row, n.col, cols);
        if (!visited.has(nIdx)) {
          const nCell = result[nIdx];
          if (nCell.state !== 'revealed' && nCell.state !== 'flagged' && !nCell.isMine) {
            visited.add(nIdx);
            queue.push(n);
          }
        }
      }
    }
  }

  return result;
}

export function chordReveal(
  cells: Cell[],
  rows: number,
  cols: number,
  row: number,
  col: number,
): Cell[] {
  const idx = getIndex(row, col, cols);
  const cell = cells[idx];

  // Only works on revealed numbered cells
  if (cell.state !== 'revealed' || cell.adjacentMines === 0) {
    return cells;
  }

  const neighbours = getNeighbours(row, col, rows, cols);
  const flaggedCount = neighbours.filter(
    (n) => cells[getIndex(n.row, n.col, cols)].state === 'flagged',
  ).length;

  // Only chord if flagged neighbours match the cell's mine count
  if (flaggedCount !== cell.adjacentMines) {
    return cells;
  }

  // Reveal all non-flagged, unrevealed neighbours
  let result = cells.map((c) => ({ ...c }));
  for (const n of neighbours) {
    const nIdx = getIndex(n.row, n.col, cols);
    const nCell = result[nIdx];
    if (nCell.state === 'unrevealed') {
      result = revealFrom(result, rows, cols, n.row, n.col);
    }
  }

  return result;
}
