import type { Cell } from '../types/game';

export function getIndex(row: number, col: number, cols: number): number {
  return row * cols + col;
}

export function getNeighbours(
  row: number,
  col: number,
  rows: number,
  cols: number,
): { row: number; col: number }[] {
  const neighbours: { row: number; col: number }[] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const r = row + dr;
      const c = col + dc;
      if (r >= 0 && r < rows && c >= 0 && c < cols) {
        neighbours.push({ row: r, col: c });
      }
    }
  }
  return neighbours;
}

export function createEmptyBoard(rows: number, cols: number): Cell[] {
  const cells: Cell[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      cells.push({
        row: r,
        col: c,
        isMine: false,
        adjacentMines: 0,
        state: 'unrevealed',
        isDetonated: false,
        isWrongFlag: false,
      });
    }
  }
  return cells;
}

export function placeMines(
  cells: Cell[],
  rows: number,
  cols: number,
  mineCount: number,
  safeRow: number,
  safeCol: number,
): Cell[] {
  const result = cells.map((c) => ({ ...c }));

  // Build set of forbidden indices (safe cell + its neighbours)
  const forbidden = new Set<number>();
  forbidden.add(getIndex(safeRow, safeCol, cols));
  for (const n of getNeighbours(safeRow, safeCol, rows, cols)) {
    forbidden.add(getIndex(n.row, n.col, cols));
  }

  // Collect all candidate indices
  const candidates: number[] = [];
  for (let i = 0; i < rows * cols; i++) {
    if (!forbidden.has(i)) candidates.push(i);
  }

  // If not enough candidates (tiny board), allow forbidden cells except the safe cell itself
  if (candidates.length < mineCount) {
    candidates.length = 0;
    for (let i = 0; i < rows * cols; i++) {
      if (i !== getIndex(safeRow, safeCol, cols)) candidates.push(i);
    }
  }

  // Fisher-Yates partial shuffle to pick mineCount unique positions
  const actualCount = Math.min(mineCount, candidates.length);
  for (let i = 0; i < actualCount; i++) {
    const j = i + Math.floor(Math.random() * (candidates.length - i));
    const tmp = candidates[i];
    candidates[i] = candidates[j];
    candidates[j] = tmp;
    result[candidates[i]].isMine = true;
  }

  return result;
}

export function computeAdjacency(
  cells: Cell[],
  rows: number,
  cols: number,
): Cell[] {
  const result = cells.map((c) => ({ ...c }));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = getIndex(r, c, cols);
      if (result[idx].isMine) continue;
      let count = 0;
      for (const n of getNeighbours(r, c, rows, cols)) {
        if (result[getIndex(n.row, n.col, cols)].isMine) count++;
      }
      result[idx].adjacentMines = count;
    }
  }
  return result;
}
