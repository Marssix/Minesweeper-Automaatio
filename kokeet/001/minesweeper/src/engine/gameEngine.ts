import type { Cell, CellState } from '../types';

// ---------------------------------------------------------------------------
// Board creation
// ---------------------------------------------------------------------------

export function createEmptyBoard(rows: number, cols: number): Cell[][] {
  return Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c): Cell => ({
      row: r,
      col: c,
      isMine: false,
      adjacentMines: 0,
      state: 'hidden',
    }))
  );
}

// ---------------------------------------------------------------------------
// Mine placement (Fisher-Yates, safeIndex excluded)
// ---------------------------------------------------------------------------

export function placeMines(
  board: Cell[][],
  safeIndex: number,
  mineCount: number
): Cell[][] {
  const rows = board.length;
  const cols = board[0].length;
  const total = rows * cols;

  // Build candidate indices excluding the safe cell
  const candidates: number[] = [];
  for (let i = 0; i < total; i++) {
    if (i !== safeIndex) candidates.push(i);
  }

  // Fisher-Yates partial shuffle to pick mineCount indices
  const count = Math.min(mineCount, candidates.length);
  for (let i = 0; i < count; i++) {
    const j = i + Math.floor(Math.random() * (candidates.length - i));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  const mineIndices = new Set(candidates.slice(0, count));

  // Deep-clone board and mark mines
  const next = board.map(row => row.map(cell => ({ ...cell })));
  for (const idx of mineIndices) {
    const r = Math.floor(idx / cols);
    const c = idx % cols;
    next[r][c] = { ...next[r][c], isMine: true };
  }

  return computeAdjacentCounts(next);
}

// ---------------------------------------------------------------------------
// Adjacent mine counts
// ---------------------------------------------------------------------------

export function computeAdjacentCounts(board: Cell[][]): Cell[][] {
  const rows = board.length;
  const cols = board[0].length;
  return board.map(row =>
    row.map(cell => {
      if (cell.isMine) return { ...cell, adjacentMines: 0 };
      let count = 0;
      for (const [dr, dc] of NEIGHBOURS) {
        const nr = cell.row + dr;
        const nc = cell.col + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && board[nr][nc].isMine) {
          count++;
        }
      }
      return { ...cell, adjacentMines: count };
    })
  );
}

// ---------------------------------------------------------------------------
// Reveal (with BFS flood-fill for zero-adjacent cells)
// ---------------------------------------------------------------------------

export function revealCell(board: Cell[][], row: number, col: number): Cell[][] {
  const rows = board.length;
  const cols = board[0].length;
  if (!inBounds(row, col, rows, cols)) return board;

  const cell = board[row][col];
  // Already revealed or flagged — handle chord for revealed numbered cells elsewhere
  if (cell.state === 'revealed' || cell.state === 'flagged') return board;

  const next = board.map(r => r.map(c => ({ ...c })));

  // BFS flood-fill
  const queue: [number, number][] = [[row, col]];
  const visited = new Set<number>();
  visited.add(row * cols + col);

  while (queue.length > 0) {
    const [r, c] = queue.shift()!;
    const cur = next[r][c];
    if (cur.state === 'flagged' || cur.state === 'revealed') continue;

    next[r][c] = { ...cur, state: 'revealed' };

    if (!cur.isMine && cur.adjacentMines === 0) {
      for (const [dr, dc] of NEIGHBOURS) {
        const nr = r + dr;
        const nc = c + dc;
        const key = nr * cols + nc;
        if (inBounds(nr, nc, rows, cols) && !visited.has(key)) {
          visited.add(key);
          queue.push([nr, nc]);
        }
      }
    }
  }

  return next;
}

// ---------------------------------------------------------------------------
// Flag / question mark cycling
// ---------------------------------------------------------------------------

export function toggleFlag(board: Cell[][], row: number, col: number): Cell[][] {
  const rows = board.length;
  const cols = board[0].length;
  if (!inBounds(row, col, rows, cols)) return board;

  const cell = board[row][col];
  if (cell.state === 'revealed') return board;

  const CYCLE: Record<CellState, CellState> = {
    hidden: 'flagged',
    flagged: 'question',
    question: 'hidden',
    revealed: 'revealed',
  };

  const next = board.map(r => r.map(c => ({ ...c })));
  next[row][col] = { ...cell, state: CYCLE[cell.state] };
  return next;
}

// ---------------------------------------------------------------------------
// Chord reveal
// ---------------------------------------------------------------------------

export function chordReveal(board: Cell[][], row: number, col: number): Cell[][] {
  const rows = board.length;
  const cols = board[0].length;
  if (!inBounds(row, col, rows, cols)) return board;

  const cell = board[row][col];
  if (cell.state !== 'revealed' || cell.adjacentMines === 0) return board;

  // Count adjacent flags
  let flagCount = 0;
  for (const [dr, dc] of NEIGHBOURS) {
    const nr = row + dr;
    const nc = col + dc;
    if (inBounds(nr, nc, rows, cols) && board[nr][nc].state === 'flagged') {
      flagCount++;
    }
  }

  if (flagCount !== cell.adjacentMines) return board;

  // Reveal all non-flagged neighbours
  let next = board.map(r => r.map(c => ({ ...c })));
  for (const [dr, dc] of NEIGHBOURS) {
    const nr = row + dr;
    const nc = col + dc;
    if (inBounds(nr, nc, rows, cols) && next[nr][nc].state !== 'flagged') {
      next = revealCell(next, nr, nc);
    }
  }
  return next;
}

// ---------------------------------------------------------------------------
// Win / lose detection and board finalisation
// ---------------------------------------------------------------------------

export function checkWin(board: Cell[][]): boolean {
  for (const row of board) {
    for (const cell of row) {
      if (!cell.isMine && cell.state !== 'revealed') return false;
    }
  }
  return true;
}

export function flagAllMines(board: Cell[][]): Cell[][] {
  return board.map(row =>
    row.map(cell =>
      cell.isMine ? { ...cell, state: 'flagged' as CellState } : cell
    )
  );
}

export function revealAllMines(
  board: Cell[][],
  triggeredRow: number,
  triggeredCol: number
): Cell[][] {
  return board.map(row =>
    row.map(cell => {
      if (!cell.isMine) return cell;
      if (cell.row === triggeredRow && cell.col === triggeredCol) {
        return { ...cell, state: 'revealed' as CellState, triggeredMine: true };
      }
      return { ...cell, state: 'revealed' as CellState };
    })
  );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const NEIGHBOURS: [number, number][] = [
  [-1, -1], [-1, 0], [-1, 1],
  [ 0, -1],          [ 0, 1],
  [ 1, -1], [ 1, 0], [ 1, 1],
];

function inBounds(r: number, c: number, rows: number, cols: number): boolean {
  return r >= 0 && r < rows && c >= 0 && c < cols;
}
